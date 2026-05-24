const fs = require('node:fs');
const path = require('node:path');

let cachedConfig = null;

function parseEnvFile(content) {
  const result = {};
  const lines = String(content || '').split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const index = trimmed.indexOf('=');
    if (index === -1) {
      continue;
    }

    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    result[key] = value;
  }

  return result;
}

function loadEnvFiles(cwd) {
  const fileNames = ['.env', '.env.local'];

  for (const fileName of fileNames) {
    const filePath = path.join(cwd, fileName);
    if (!fs.existsSync(filePath)) {
      continue;
    }

    const values = parseEnvFile(fs.readFileSync(filePath, 'utf8'));
    for (const [key, value] of Object.entries(values)) {
      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
  }
}

function readFirst(names, fallback = '') {
  for (const name of names) {
    if (typeof process.env[name] === 'string' && process.env[name] !== '') {
      return process.env[name];
    }
  }

  return fallback;
}

function readInt(names, fallback) {
  const raw = readFirst(names, '');
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) ? value : fallback;
}

function getConfig(options = {}) {
  if (cachedConfig && !options.reload) {
    return cachedConfig;
  }

  const cwd = options.cwd || process.cwd();
  loadEnvFiles(cwd);

  cachedConfig = {
    cwd,
    port: readInt(['PORT'], 8787),
    host: readFirst(['HOST'], '127.0.0.1'),
    allowOrigin: readFirst(['ALLOW_ORIGIN'], '*'),
    requestTimeoutMs: readInt(['REQUEST_TIMEOUT_MS'], 20000),
    dashscopeApiKey: readFirst(['DASHSCOPE_API_KEY'], ''),
    dashscopeBaseUrl: readFirst(['DASHSCOPE_BASE_URL'], 'https://dashscope.aliyuncs.com/compatible-mode/v1'),
    dashscopeVlModel: readFirst(['DASHSCOPE_VL_MODEL'], 'qwen3-vl-plus'),
    llmApiKey: readFirst(['LLM_API_KEY', 'OPENAI_NEXT_API_KEY', 'DEEPSEEK_API_KEY'], ''),
    llmApiUrl: readFirst(
      ['LLM_API_URL', 'OPENAI_NEXT_API_URL', 'DEEPSEEK_API_URL'],
      'https://api.deepseek.com/chat/completions'
    ),
    llmModel: readFirst(['LLM_MODEL', 'OPENAI_NEXT_MODEL', 'DEEPSEEK_MODEL'], 'deepseek-v4-pro'),
    imageProvider: readFirst(['IMAGE_PROVIDER'], ''),
    openaiImageApiKey: readFirst(['OPENAI_IMAGE_API_KEY', 'OPENAI_NEXT_API_KEY'], ''),
    openaiImageBaseUrl: readFirst(['OPENAI_IMAGE_BASE_URL', 'OPENAI_NEXT_API_URL'], 'https://api.openai-next.com'),
    openaiImageModel: readFirst(['OPENAI_IMAGE_MODEL', 'OPENAI_NEXT_IMAGE_MODEL'], 'dall-e-2'),
    openaiImageSize: readFirst(['OPENAI_IMAGE_SIZE', 'OPENAI_NEXT_IMAGE_SIZE'], '256x256'),
    replicateApiToken: readFirst(['REPLICATE_API_TOKEN'], ''),
    replicateApiUrl: readFirst(['REPLICATE_API_URL'], 'https://api.replicate.com/v1/predictions'),
    replicateVersion: readFirst(['REPLICATE_VERSION'], 'pixel-avatar-placeholder')
  };

  return cachedConfig;
}

module.exports = {
  getConfig
};
