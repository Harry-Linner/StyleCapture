const { createHttpError } = require('../lib/http');

const PARTS = new Set(['top', 'outer', 'bottom', 'dress', 'shoes', 'bag', 'hat']);

function buildSearchQuery(garment) {
  const pieces = [
    garment.color,
    garment.pattern,
    garment.material,
    garment.fit,
    ...(Array.isArray(garment.details) ? garment.details : []),
    garment.category
  ]
    .map((item) => String(item || '').trim())
    .filter(Boolean);

  return pieces.join(' ');
}

function normalizeBBox(value) {
  if (!Array.isArray(value) || value.length !== 4) {
    return null;
  }

  const numbers = value.map((item) => Number(item));
  if (!numbers.every(Number.isFinite)) {
    return null;
  }

  const [x1, y1, x2, y2] = numbers;
  if (x2 <= x1 || y2 <= y1) {
    return null;
  }

  return numbers.map((item) => Math.round(item));
}

function normalizeGarment(raw) {
  const part = PARTS.has(String(raw?.part || '').trim()) ? String(raw.part).trim() : 'top';
  const details = Array.isArray(raw?.details)
    ? raw.details.map((item) => String(item || '').trim()).filter(Boolean)
    : [];

  const garment = {
    part,
    visible: raw?.visible !== false,
    category: String(raw?.category || '').trim(),
    color: String(raw?.color || '').trim(),
    pattern: String(raw?.pattern || '').trim(),
    material: String(raw?.material || '').trim(),
    fit: String(raw?.fit || '').trim(),
    details,
    searchQuery: String(raw?.searchQuery || '').trim(),
    bbox: normalizeBBox(raw?.bbox)
  };

  if (!garment.searchQuery) {
    garment.searchQuery = buildSearchQuery(garment);
  }

  return garment;
}

function normalizeFeatureJson(raw) {
  const garments = Array.isArray(raw?.garments) ? raw.garments.map(normalizeGarment).filter(Boolean) : [];

  return {
    summary: String(raw?.summary || '').trim(),
    garments
  };
}

function extractMessageContent(data) {
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content === 'string') {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === 'string') {
          return item;
        }
        return item?.text || '';
      })
      .join('');
  }

  return '';
}

async function analyzeOutfitImage(imageInput, config, logger) {
  if (!config.dashscopeApiKey) {
    logger?.warn('dashscope', 'missing_api_key');
    throw createHttpError(501, 'Missing DASHSCOPE_API_KEY');
  }

  const imageUrl = imageInput.dataUrl || imageInput.imageUrl;
  if (!imageUrl) {
    logger?.warn('dashscope', 'missing_image_input');
    throw createHttpError(400, 'Missing image input');
  }

  const startedAt = Date.now();
  logger?.info('dashscope', 'request_started', {
    model: config.dashscopeVlModel,
    imageSource: imageInput.imageUrl ? 'url' : 'data_url',
    imageDataLength: String(imageUrl).length
  });

  let response;
  try {
    response = await fetch(`${config.dashscopeBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.dashscopeApiKey}`
      },
      body: JSON.stringify({
        model: config.dashscopeVlModel,
        messages: [
          {
            role: 'system',
            content:
              '你是穿搭截图分析助手。你必须只返回合法 JSON。所有描述类字段都必须使用简体中文，不要输出英文，不要猜测品牌或价格，只描述图中真实可见的服饰信息。'
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text:
                  '请分析这张穿搭截图，并只输出合法 JSON，结构必须是：{"summary":"","garments":[{"part":"top|outer|bottom|dress|shoes|bag|hat","visible":true,"category":"","color":"","pattern":"","material":"","fit":"","details":[],"searchQuery":"","bbox":[0,0,0,0]}]}。其中 summary、category、color、pattern、material、fit、details、searchQuery 全部必须是简体中文；part 只能保留约定英文枚举值。searchQuery 要写成适合中文电商搜索的关键词组合。'
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageUrl
                },
                min_pixels: 65536,
                max_pixels: 1048576
              }
            ]
          }
        ],
        temperature: 0.2,
        max_tokens: 900,
        response_format: {
          type: 'json_object'
        }
      })
    });
  } catch (error) {
    logger?.error('dashscope', 'request_network_error', error, {
      model: config.dashscopeVlModel,
      durationMs: Date.now() - startedAt
    });
    throw error;
  }

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    logger?.warn('dashscope', 'request_failed', {
      model: config.dashscopeVlModel,
      statusCode: response.status,
      durationMs: Date.now() - startedAt,
      responsePreview: text.slice(0, 800)
    });
    throw createHttpError(response.status, `DashScope request failed${text ? `: ${text}` : ''}`);
  }

  const data = await response.json();
  const content = extractMessageContent(data);
  if (!content) {
    logger?.warn('dashscope', 'empty_content', {
      model: config.dashscopeVlModel,
      durationMs: Date.now() - startedAt
    });
    throw createHttpError(502, 'DashScope returned empty content');
  }

  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch (error) {
    logger?.error('dashscope', 'invalid_json', error, {
      model: config.dashscopeVlModel,
      durationMs: Date.now() - startedAt,
      contentPreview: String(content).slice(0, 800)
    });
    throw createHttpError(502, 'DashScope returned invalid JSON');
  }

  const normalized = normalizeFeatureJson(parsed);
  logger?.info('dashscope', 'request_succeeded', {
    model: config.dashscopeVlModel,
    durationMs: Date.now() - startedAt,
    garmentCount: normalized.garments.length,
    summaryPreview: normalized.summary.slice(0, 120)
  });
  return normalized;
}

module.exports = {
  analyzeOutfitImage,
  normalizeFeatureJson
};
