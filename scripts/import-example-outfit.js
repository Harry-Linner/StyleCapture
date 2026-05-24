const fs = require('node:fs');
const path = require('node:path');

const { getConfig } = require('../backend/config');
const { createScopedLogger, createTraceId } = require('../backend/lib/logger');
const { enrichOutfit } = require('../backend/services/outfit-enrichment');
const { generatePixelAvatar } = require('../backend/services/pixel-avatar');
const { persistOutfit } = require('../backend/services/wardrobe-store');

const ROOT_DIR = path.resolve(__dirname, '..');
const EXAMPLE_FILE = path.join(ROOT_DIR, 'example', '穿搭测试.jpg');
const PIXEL_STYLE_LIMIT = '全身Q版角色，正面站立，16-bit pixel art，清晰像素边缘，简单干净背景，保留服装颜色和版型，不要写实照片，不要文字水印';

function toDataUrl(filePath) {
  const buffer = fs.readFileSync(filePath);
  return `data:image/jpeg;base64,${buffer.toString('base64')}`;
}

function sentence(text) {
  const value = String(text || '').trim().replace(/[。.!！]+$/g, '');
  return value ? `${value}。` : '';
}

function buildPixelPrompt(enriched) {
  const avatarConfig = '发型：黑色短发；肤色：瓷白肤色；眼镜：不戴眼镜';
  const outfitDescription = enriched.featureText || enriched.featureJson?.summary || enriched.name || '本地示例穿搭';

  return [
    `角色原始相关配置：${sentence(avatarConfig)}`,
    `服装相关描述：${sentence(outfitDescription)}`,
    `像素风格限制：${sentence(PIXEL_STYLE_LIMIT)}`
  ].join('\n');
}

async function main() {
  if (!fs.existsSync(EXAMPLE_FILE)) {
    throw new Error(`Example jpg not found: ${EXAMPLE_FILE}`);
  }

  const config = getConfig({ cwd: ROOT_DIR, reload: true });
  const logger = createScopedLogger({
    traceId: createTraceId('example_import'),
    category: 'example_import'
  });
  const imageBase64 = toDataUrl(EXAMPLE_FILE);
  const enriched = await enrichOutfit({ imageBase64 }, config, {
    logger: logger.child({ route: 'import-example' })
  });
  const prompt = buildPixelPrompt(enriched);
  const generated = await generatePixelAvatar({ prompt }, config, logger.child({ route: 'import-example' }));
  const savedAt = new Date().toISOString();
  const savedDate = new Date(savedAt);
  const outfit = await persistOutfit({
    id: 'example-outfit',
    name: enriched.name || '本地示例穿搭',
    clothingTags: Array.isArray(enriched.tags) ? enriched.tags : [],
    originalImageUrl: imageBase64,
    pixelAvatarUrl: generated.imageUrl,
    buyLink: enriched.productLinks?.[0]?.url || '#',
    isGenerated: true,
    featureText: enriched.featureText || '',
    featureJson: enriched.featureJson || null,
    productLinks: Array.isArray(enriched.productLinks) ? enriched.productLinks : [],
    providerMeta: {
      ...(enriched.providerMeta || {}),
      pixelProvider: generated.provider || '',
      pixelModel: generated.model || '',
      importedFrom: 'example/穿搭测试.jpg'
    },
    sourceLabel: '本地示例图',
    source: 'example',
    creator: 'example/穿搭测试.jpg',
    likes: '本地',
    liked: true,
    outfit: 0,
    hair: 0,
    skin: 0,
    savedAt,
    date: `${String(savedDate.getMonth() + 1).padStart(2, '0')}-${String(savedDate.getDate()).padStart(2, '0')}`
  });

  console.log(JSON.stringify({
    id: outfit.id,
    name: outfit.name,
    originalImageUrl: outfit.originalImageUrl,
    pixelAvatarUrl: outfit.pixelAvatarUrl,
    productLinkCount: outfit.productLinks.length,
    featureText: outfit.featureText,
    pixelProvider: outfit.providerMeta?.pixelProvider || '',
    pixelModel: outfit.providerMeta?.pixelModel || ''
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
