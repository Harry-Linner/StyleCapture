const crypto = require('node:crypto');
const { createHttpError } = require('../lib/http');
const { analyzeOutfitImage } = require('../providers/dashscope');
const { searchProductLinks, buildSearchLinks } = require('../providers/product-search');

const PART_LABELS = {
  top: '上装',
  outer: '外套',
  bottom: '下装',
  dress: '连衣裙',
  shoes: '鞋子',
  bag: '包袋',
  hat: '帽子',
  outfit: '整套'
};

const enrichCache = new Map();

function safeClone(value) {
  if (value == null) {
    return value;
  }

  return JSON.parse(JSON.stringify(value));
}

function parseDataUrl(value) {
  const match = String(value || '').match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    return null;
  }

  return {
    mimeType: match[1] || 'image/png',
    buffer: Buffer.from(match[2], 'base64')
  };
}

function detectMimeType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return 'image/png';
  }

  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
    return 'image/jpeg';
  }
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'image/png';
  }
  if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') {
    return 'image/webp';
  }

  return 'image/png';
}

function toDataUrl(buffer, mimeType) {
  return `data:${mimeType};base64,${buffer.toString('base64')}`;
}

function createMockFeatureJson() {
  return {
    summary: '一套偏休闲的日常穿搭',
    garments: [
      {
        part: 'top',
        visible: true,
        category: 'T恤',
        color: '黑色',
        pattern: '纯色',
        material: '',
        fit: '宽松',
        details: ['圆领', '短袖'],
        searchQuery: '黑色 圆领 短袖 宽松 T恤',
        bbox: null
      },
      {
        part: 'bottom',
        visible: true,
        category: '牛仔裤',
        color: '浅蓝色',
        pattern: '纯色',
        material: '牛仔',
        fit: '直筒',
        details: [],
        searchQuery: '浅蓝色 直筒 牛仔裤',
        bbox: null
      }
    ]
  };
}

function buildFeatureText(featureJson) {
  const garments = Array.isArray(featureJson?.garments) ? featureJson.garments.filter((item) => item.visible !== false) : [];
  const summary = String(featureJson?.summary || '').trim();
  const seenDetails = new Set();
  const details = garments.map((garment) => {
    const descriptor = [
      garment.color,
      garment.pattern,
      garment.material,
      garment.fit,
      ...(Array.isArray(garment.details) ? garment.details : []),
      garment.category || PART_LABELS[garment.part] || '单品'
    ]
      .map((item) => String(item || '').trim())
      .filter(Boolean)
      .join(' ');

    return `${PART_LABELS[garment.part] || garment.part}：${descriptor || '信息不足'}`;
  }).filter((item) => {
    if (seenDetails.has(item)) {
      return false;
    }
    seenDetails.add(item);
    return true;
  });

  if (summary && details.length > 0) {
    return `${summary.replace(/[。.!！]+$/g, '')}。${details.join('；')}。`;
  }

  if (summary) {
    return `${summary.replace(/[。.!！]+$/g, '')}。`;
  }

  if (details.length > 0) {
    return `${details.join('；')}。`;
  }

  return '未识别出稳定的服饰特征。';
}

function buildOutfitName(featureJson) {
  const garments = Array.isArray(featureJson?.garments) ? featureJson.garments : [];
  const categories = garments
    .map((item) => String(item?.category || '').trim())
    .filter(Boolean)
    .slice(0, 2);

  if (categories.length > 0) {
    return categories.join(' + ');
  }

  return String(featureJson?.summary || '截图穿搭').trim() || '截图穿搭';
}

function deriveTags(featureJson) {
  const tags = new Set();
  for (const garment of Array.isArray(featureJson?.garments) ? featureJson.garments : []) {
    for (const value of [garment.color, garment.pattern, garment.material, garment.fit, garment.category]) {
      const normalized = String(value || '').trim();
      if (normalized) {
        tags.add(normalized);
      }
    }
    for (const detail of Array.isArray(garment.details) ? garment.details : []) {
      const normalized = String(detail || '').trim();
      if (normalized) {
        tags.add(normalized);
      }
    }
  }

  return Array.from(tags);
}

async function normalizeImageInput(payload) {
  const imageBase64 = String(payload?.imageBase64 || '').trim();
  const imageUrl = String(payload?.imageUrl || payload?.screenshotUrl || '').trim();

  if (!imageBase64 && !imageUrl) {
    throw createHttpError(400, 'Expected imageBase64 or imageUrl');
  }

  if (imageBase64) {
    const parsed = parseDataUrl(imageBase64);
    if (parsed) {
      return {
        originalImageUrl: imageBase64,
        dataUrl: imageBase64,
        imageBuffer: parsed.buffer,
        imageUrl: '',
        mimeType: parsed.mimeType,
        forcePicSearch: true
      };
    }

    const buffer = Buffer.from(imageBase64, 'base64');
    const mimeType = detectMimeType(buffer);
    return {
      originalImageUrl: imageBase64,
      dataUrl: toDataUrl(buffer, mimeType),
      imageBuffer: buffer,
      imageUrl: '',
      mimeType,
      forcePicSearch: true
    };
  }

  const response = await fetch(imageUrl);
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw createHttpError(response.status, `Failed to fetch screenshot URL${text ? `: ${text}` : ''}`);
  }

  const mimeType = response.headers.get('content-type') || 'image/png';
  const buffer = Buffer.from(await response.arrayBuffer());

  return {
    originalImageUrl: imageUrl,
    imageUrl,
    dataUrl: toDataUrl(buffer, mimeType),
    imageBuffer: buffer,
    mimeType,
    forcePicSearch: false
  };
}

function getCacheKey(imageInput) {
  return crypto.createHash('sha1').update(imageInput.dataUrl || imageInput.originalImageUrl || '').digest('hex');
}

async function enrichOutfit(payload, config, overrides = {}) {
  const logger = overrides.logger;
  const startedAt = Date.now();
  const imageInput = await normalizeImageInput(payload);
  const cacheKey = getCacheKey(imageInput);

  logger?.info('outfit_enrich', 'input_normalized', {
    sourceType: imageInput.imageUrl ? 'url' : 'base64',
    originalImageLength: String(imageInput.originalImageUrl || '').length,
    mimeType: imageInput.mimeType
  });

  if (enrichCache.has(cacheKey)) {
    logger?.info('outfit_enrich', 'cache_hit', {
      cacheKey
    });
    return safeClone(enrichCache.get(cacheKey));
  }

  const visionProvider = overrides.analyzeOutfitImage || analyzeOutfitImage;
  const productProvider = overrides.searchProductLinks || searchProductLinks;

  let featureJson;
  let analysisSource = 'mock';
  try {
    featureJson = await visionProvider(imageInput, config, logger?.child({ provider: 'dashscope' }));
    analysisSource = 'dashscope';
  } catch (error) {
    if (overrides.disableFallback) {
      logger?.error('outfit_enrich', 'vision_failed_without_fallback', error);
      throw error;
    }
    logger?.error('outfit_enrich', 'vision_failed_fallback_to_mock', error);
    featureJson = createMockFeatureJson();
  }

  const featureText = buildFeatureText(featureJson);
  const name = buildOutfitName(featureJson);
  const tags = deriveTags(featureJson);

  let productLinks;
  let productSource = 'keyword_search';
  try {
    productLinks = await productProvider(imageInput, featureJson, config);
  } catch (error) {
    if (overrides.disableFallback) {
      logger?.error('outfit_enrich', 'product_link_generation_failed_without_fallback', error);
      throw error;
    }
    logger?.error('outfit_enrich', 'product_link_generation_failed_fallback', error);
    productLinks = buildSearchLinks(featureJson);
  }

  const result = {
    name,
    tags,
    originalImageUrl: imageInput.originalImageUrl || imageInput.dataUrl,
    featureText,
    featureJson,
    productLinks: Array.isArray(productLinks) ? productLinks : [],
    providerMeta: {
      analysisSource,
      productSource
    }
  };

  enrichCache.set(cacheKey, safeClone(result));
  logger?.info('outfit_enrich', 'completed', {
    durationMs: Date.now() - startedAt,
    analysisSource,
    productSource,
    garmentCount: Array.isArray(featureJson?.garments) ? featureJson.garments.length : 0,
    productLinkCount: Array.isArray(productLinks) ? productLinks.length : 0,
    cacheKey
  });
  return result;
}

module.exports = {
  buildFeatureText,
  buildOutfitName,
  deriveTags,
  enrichOutfit
};
