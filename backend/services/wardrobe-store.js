const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const UPLOAD_DIR = path.join(ROOT_DIR, 'uploads');
const STORE_FILE = path.join(DATA_DIR, 'wardrobe-items.json');

const MIME_EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif'
};

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function safeClone(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function parseDataUrl(value) {
  const match = String(value || '').match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    return null;
  }

  return {
    mimeType: match[1].toLowerCase(),
    buffer: Buffer.from(match[2], 'base64')
  };
}

function detectExtensionFromUrl(value) {
  try {
    const pathname = new URL(value).pathname;
    const ext = path.extname(pathname).toLowerCase();
    return ext && ext.length <= 6 ? ext : '';
  } catch {
    return '';
  }
}

function extensionFromMime(mimeType, fallback = '.png') {
  return MIME_EXTENSIONS[String(mimeType || '').split(';')[0].toLowerCase()] || fallback;
}

function detectImageExtension(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) {
    return '';
  }

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }

  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return '.png';
  }

  const header = buffer.toString('ascii', 0, Math.min(buffer.length, 12));
  if (header.startsWith('GIF87a') || header.startsWith('GIF89a')) {
    return '.gif';
  }

  if (buffer.length >= 12 && header.startsWith('RIFF') && header.slice(8, 12) === 'WEBP') {
    return '.webp';
  }

  return '';
}

function createAssetName(prefix, ext) {
  const safePrefix = String(prefix || 'asset').replace(/[^a-z0-9_-]+/gi, '_').slice(0, 40) || 'asset';
  return `${safePrefix}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${ext}`;
}

function toPublicUploadPath(fileName) {
  return `uploads/${fileName}`;
}

function normalizeLocalUploadPath(value) {
  const raw = String(value || '').replace(/^\/+/, '');
  return raw.startsWith('uploads/') ? raw : '';
}

function resolveWorkspacePath(value) {
  const candidate = path.resolve(ROOT_DIR, String(value || ''));
  return candidate.startsWith(ROOT_DIR) ? candidate : '';
}

async function saveImageAsset(value, prefix, options = {}) {
  const raw = String(value || '').trim();
  if (!raw) {
    return '';
  }

  const existingUploadPath = normalizeLocalUploadPath(raw);
  if (existingUploadPath) {
    return existingUploadPath;
  }

  ensureDir(UPLOAD_DIR);

  const parsed = parseDataUrl(raw);
  if (parsed) {
    const ext = detectImageExtension(parsed.buffer) || extensionFromMime(parsed.mimeType, options.fallbackExtension || '.png');
    const fileName = createAssetName(prefix, ext);
    fs.writeFileSync(path.join(UPLOAD_DIR, fileName), parsed.buffer);
    return toPublicUploadPath(fileName);
  }

  if (/^https?:\/\//i.test(raw)) {
    const response = await fetch(raw);
    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`Failed to download image asset: HTTP ${response.status}${text ? ` ${text.slice(0, 200)}` : ''}`);
    }

    const contentType = response.headers.get('content-type') || '';
    const buffer = Buffer.from(await response.arrayBuffer());
    const ext =
      detectImageExtension(buffer) ||
      extensionFromMime(contentType, detectExtensionFromUrl(raw) || options.fallbackExtension || '.png');
    const fileName = createAssetName(prefix, ext);
    fs.writeFileSync(path.join(UPLOAD_DIR, fileName), buffer);
    return toPublicUploadPath(fileName);
  }

  const localPath = resolveWorkspacePath(raw);
  if (localPath && fs.existsSync(localPath) && fs.statSync(localPath).isFile()) {
    const ext = path.extname(localPath) || options.fallbackExtension || '.png';
    const fileName = createAssetName(prefix, ext);
    fs.copyFileSync(localPath, path.join(UPLOAD_DIR, fileName));
    return toPublicUploadPath(fileName);
  }

  return raw;
}

function readWardrobeItems() {
  try {
    if (!fs.existsSync(STORE_FILE)) {
      return [];
    }

    const parsed = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8'));
    return Array.isArray(parsed?.outfits) ? parsed.outfits.map(safeClone) : [];
  } catch {
    return [];
  }
}

function writeWardrobeItems(items) {
  ensureDir(DATA_DIR);
  fs.writeFileSync(
    STORE_FILE,
    JSON.stringify(
      {
        updatedAt: new Date().toISOString(),
        outfits: Array.isArray(items) ? items : []
      },
      null,
      2
    ),
    'utf8'
  );
}

async function persistOutfit(rawOutfit, options = {}) {
  const source = rawOutfit || {};
  const id = String(source.id || `outfit_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`);
  const originalImageUrl = await saveImageAsset(source.originalImageUrl, `${id}_original`, {
    fallbackExtension: '.jpg'
  });
  const pixelAvatarUrl = await saveImageAsset(source.pixelAvatarUrl, `${id}_pixel`, {
    fallbackExtension: '.webp'
  });

  const outfit = {
    ...safeClone(source),
    id,
    originalImageUrl,
    pixelAvatarUrl: pixelAvatarUrl || source.pixelAvatarUrl || null,
    buyLink: source.buyLink || source.productLinks?.[0]?.url || '#',
    isGenerated: Boolean(pixelAvatarUrl || source.pixelAvatarUrl),
    savedAt: source.savedAt || new Date().toISOString(),
    sourceLabel: source.sourceLabel || '本地持久化'
  };

  const items = readWardrobeItems();
  const existingIndex = items.findIndex((item) => String(item.id) === id);
  if (existingIndex === -1 || options.appendDuplicate) {
    items.push(outfit);
  } else {
    items[existingIndex] = {
      ...items[existingIndex],
      ...outfit
    };
  }

  writeWardrobeItems(items);
  return safeClone(outfit);
}

module.exports = {
  STORE_FILE,
  detectImageExtension,
  persistOutfit,
  readWardrobeItems,
  saveImageAsset
};
