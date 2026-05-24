const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

const { getConfig } = require('./backend/config');
const { enrichOutfit } = require('./backend/services/outfit-enrichment');
const { generatePixelAvatar } = require('./backend/services/pixel-avatar');
const { proxyDeepSeekChat } = require('./backend/services/chat-proxy');
const { persistOutfit, readWardrobeItems } = require('./backend/services/wardrobe-store');
const { appendLog, readLogs, clearLogs, createScopedLogger, createTraceId } = require('./backend/lib/logger');

const ROOT_DIR = __dirname;
const config = getConfig({ cwd: ROOT_DIR, reload: true });
const HOST = config.host || '127.0.0.1';
const PORT = Number(config.port || 8787);
const processLogger = createScopedLogger({
  traceId: createTraceId('process'),
  category: 'process'
});

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jsx': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

function loadEnvFile() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) {
    return;
  }

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      return;
    }

    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex === -1) {
      return;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !process.env[key]) {
      process.env[key] = value;
    }
  });
}

loadEnvFile();

function setCorsHeaders(response) {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function sendJson(response, statusCode, payload) {
  setCorsHeaders(response);
  response.statusCode = statusCode;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (payload && payload.traceId && !response.getHeader('X-Trace-Id')) {
    response.setHeader('X-Trace-Id', payload.traceId);
  }
  response.end(JSON.stringify(payload));
}

function sendText(response, statusCode, text) {
  response.statusCode = statusCode;
  response.setHeader('Content-Type', 'text/plain; charset=utf-8');
  response.end(text);
}

function getSafeFilePath(requestPathname) {
  const pathname = requestPathname === '/' ? '/数字衣橱.html' : requestPathname;
  const decoded = decodeURIComponent(pathname);
  const candidate = path.normalize(path.join(ROOT_DIR, decoded));

  if (!candidate.startsWith(ROOT_DIR)) {
    return null;
  }

  return candidate;
}

async function readRequestBody(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) {
    return {};
  }

  try {
    return JSON.parse(raw);
  } catch {
    throw new Error('invalid json body');
  }
}

async function handleChatProxy(request, response) {
  let payload;
  const logger = request.log;

  try {
    payload = await readRequestBody(request);
  } catch (error) {
    logger.error('http', 'request_body_invalid', error, { route: '/api/chat' });
    sendJson(response, 400, { error: error.message, traceId: request.traceId });
    return;
  }

  logger.info('http', 'chat_request_received', {
    route: '/api/chat',
    messageCount: Array.isArray(payload?.body?.messages) ? payload.body.messages.length : 0
  });

  try {
    const data = await proxyDeepSeekChat(payload, config, logger.child({ route: '/api/chat' }));
    sendJson(response, 200, data);
  } catch (error) {
    logger.error('http', 'chat_request_failed', error, { route: '/api/chat' });
    sendJson(response, error.statusCode || 502, { error: error.message || 'proxy request failed', traceId: request.traceId });
  }
}

async function handleOutfitEnrich(request, response) {
  let payload;
  const logger = request.log;

  try {
    payload = await readRequestBody(request);
  } catch (error) {
    logger.error('http', 'request_body_invalid', error, { route: '/api/outfits/enrich' });
    sendJson(response, 400, { error: error.message, traceId: request.traceId });
    return;
  }

  try {
    logger.info('http', 'outfit_enrich_received', {
      route: '/api/outfits/enrich',
      hasImageBase64: Boolean(payload?.imageBase64),
      hasImageUrl: Boolean(payload?.imageUrl || payload?.screenshotUrl),
      imageBase64Length: typeof payload?.imageBase64 === 'string' ? payload.imageBase64.length : 0
    });
    const data = await enrichOutfit(payload, config, { logger: logger.child({ route: '/api/outfits/enrich' }) });
    sendJson(response, 200, {
      success: true,
      data,
      traceId: request.traceId
    });
  } catch (error) {
    logger.error('http', 'outfit_enrich_failed', error, { route: '/api/outfits/enrich' });
    sendJson(response, error.statusCode || 500, {
      success: false,
      error: error.message || 'outfit enrich failed',
      traceId: request.traceId
    });
  }
}

async function handlePixelAvatar(request, response) {
  let payload;
  const logger = request.log;

  try {
    payload = await readRequestBody(request);
  } catch (error) {
    logger.error('http', 'request_body_invalid', error, { route: '/api/pixel-avatar' });
    sendJson(response, 400, { error: error.message, traceId: request.traceId });
    return;
  }

  if (!payload.prompt) {
    logger.warn('http', 'pixel_avatar_missing_prompt', { route: '/api/pixel-avatar' });
    sendJson(response, 400, { error: 'missing prompt', traceId: request.traceId });
    return;
  }

  try {
    logger.info('http', 'pixel_avatar_received', {
      route: '/api/pixel-avatar',
      promptLength: String(payload.prompt || '').length
    });
    const data = await generatePixelAvatar(payload, config, logger.child({ route: '/api/pixel-avatar' }));
    sendJson(response, 200, {
      success: true,
      data,
      traceId: request.traceId
    });
  } catch (error) {
    logger.error('http', 'pixel_avatar_failed', error, { route: '/api/pixel-avatar' });
    sendJson(response, error.statusCode || 500, {
      success: false,
      error: error.message || 'pixel avatar generation failed',
      traceId: request.traceId
    });
  }
}

async function handleWardrobeItemsWrite(request, response) {
  let payload;
  const logger = request.log;

  try {
    payload = await readRequestBody(request);
  } catch (error) {
    logger.error('http', 'request_body_invalid', error, { route: '/api/wardrobe/items' });
    sendJson(response, 400, { error: error.message, traceId: request.traceId });
    return;
  }

  try {
    const outfit = await persistOutfit(payload?.outfit || payload, {
      appendDuplicate: Boolean(payload?.appendDuplicate)
    });
    logger.info('http', 'wardrobe_item_persisted', {
      route: '/api/wardrobe/items',
      outfitId: outfit.id,
      hasOriginalImageUrl: Boolean(outfit.originalImageUrl),
      hasPixelAvatarUrl: Boolean(outfit.pixelAvatarUrl)
    });
    sendJson(response, 200, {
      success: true,
      data: outfit,
      traceId: request.traceId
    });
  } catch (error) {
    logger.error('http', 'wardrobe_item_persist_failed', error, { route: '/api/wardrobe/items' });
    sendJson(response, error.statusCode || 500, {
      success: false,
      error: error.message || 'wardrobe item persist failed',
      traceId: request.traceId
    });
  }
}

function handleWardrobeItemsRead(response) {
  sendJson(response, 200, {
    success: true,
    data: {
      outfits: readWardrobeItems()
    }
  });
}

async function handleDebugLogWrite(request, response) {
  let payload;
  const logger = request.log;

  try {
    payload = await readRequestBody(request);
  } catch (error) {
    logger.error('http', 'request_body_invalid', error, { route: '/api/debug/log' });
    sendJson(response, 400, { error: error.message, traceId: request.traceId });
    return;
  }

  appendLog({
    level: payload?.level || 'info',
    category: payload?.category || 'frontend',
    event: payload?.event || payload?.stage || 'browser_log',
    traceId: payload?.traceId || request.traceId,
    sessionId: payload?.sessionId || '',
    page: payload?.page || '',
    message: payload?.message || '',
    details: payload?.details || null,
    error: payload?.error || null,
    source: 'browser'
  });

  sendJson(response, 200, { success: true, traceId: request.traceId });
}

function handleDebugLogsRead(requestUrl, response) {
  const limit = Number.parseInt(requestUrl.searchParams.get('limit') || '200', 10);
  sendJson(response, 200, {
    success: true,
    logs: readLogs(Number.isFinite(limit) ? limit : 200)
  });
}

function handleDebugLogsClear(response) {
  clearLogs();
  sendJson(response, 200, { success: true });
}

function handleStaticFile(requestPathname, response) {
  const safePath = getSafeFilePath(requestPathname);
  if (!safePath) {
    sendText(response, 403, 'Forbidden');
    return;
  }

  fs.stat(safePath, (statError, stats) => {
    if (statError || !stats.isFile()) {
      sendText(response, 404, 'Not Found');
      return;
    }

    const ext = path.extname(safePath).toLowerCase();
    response.statusCode = 200;
    response.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    fs.createReadStream(safePath).pipe(response);
  });
}

const server = http.createServer(async (request, response) => {
  const requestUrl = new URL(request.url, `http://${request.headers.host || `${HOST}:${PORT}`}`);
  const requestStart = Date.now();
  const traceId = request.headers['x-trace-id'] || createTraceId('req');
  const logger = createScopedLogger({
    traceId,
    method: request.method,
    route: requestUrl.pathname
  });

  request.traceId = traceId;
  request.log = logger;
  response.setHeader('X-Trace-Id', traceId);

  let finishLogged = false;
  function logRequestFinished(extra = {}) {
    if (finishLogged) {
      return;
    }
    finishLogged = true;
    logger.info('http', 'request_finished', {
      statusCode: response.statusCode || extra.statusCode || 0,
      durationMs: Date.now() - requestStart,
      ...extra
    });
  }

  response.once('finish', () => {
    logRequestFinished();
  });

  logger.info('http', 'request_started', {
    query: Object.fromEntries(requestUrl.searchParams.entries())
  });

  if (request.method === 'OPTIONS') {
    setCorsHeaders(response);
    response.statusCode = 204;
    response.end();
    logRequestFinished({ statusCode: 204 });
    return;
  }

  if (requestUrl.pathname === '/healthz') {
    sendJson(response, 200, {
      ok: true,
      service: 'stylecapture-server',
      traceId,
      needsConfig: {
        dashscopeApiKey: !config.dashscopeApiKey,
        llmApiKey: !config.llmApiKey,
        imageApiKey: !(config.openaiImageApiKey || config.replicateApiToken),
        openaiImageApiKey: !config.openaiImageApiKey,
        replicateApiToken: !config.replicateApiToken
      }
    });
    logRequestFinished({ statusCode: 200 });
    return;
  }

  if (requestUrl.pathname === '/api/chat') {
    if (request.method !== 'POST') {
      sendJson(response, 405, { error: 'method not allowed' });
      return;
    }

    await handleChatProxy(request, response);
    return;
  }

  if (requestUrl.pathname === '/api/debug/log') {
    if (request.method !== 'POST') {
      sendJson(response, 405, { error: 'method not allowed' });
      return;
    }

    await handleDebugLogWrite(request, response);
    return;
  }

  if (requestUrl.pathname === '/api/wardrobe/items') {
    if (request.method === 'GET') {
      handleWardrobeItemsRead(response);
      return;
    }

    if (request.method === 'POST') {
      await handleWardrobeItemsWrite(request, response);
      return;
    }

    sendJson(response, 405, { error: 'method not allowed' });
    return;
  }

  if (requestUrl.pathname === '/api/debug/logs') {
    if (request.method === 'GET') {
      handleDebugLogsRead(requestUrl, response);
      return;
    }

    if (request.method === 'DELETE') {
      handleDebugLogsClear(response);
      return;
    }

    sendJson(response, 405, { error: 'method not allowed' });
    return;
  }

  if (requestUrl.pathname === '/api/outfits/enrich') {
    if (request.method !== 'POST') {
      sendJson(response, 405, { error: 'method not allowed' });
      return;
    }

    await handleOutfitEnrich(request, response);
    return;
  }

  if (requestUrl.pathname === '/api/pixel-avatar') {
    if (request.method !== 'POST') {
      sendJson(response, 405, { error: 'method not allowed' });
      return;
    }

    await handlePixelAvatar(request, response);
    return;
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    sendText(response, 405, 'Method Not Allowed');
    logger.warn('http', 'method_not_allowed', {
      statusCode: 405,
      durationMs: Date.now() - requestStart
    });
    return;
  }

  handleStaticFile(requestUrl.pathname, response);
});

server.listen(PORT, HOST, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running at http://${HOST}:${PORT}`);
});

process.on('uncaughtException', (error) => {
  processLogger.error('process', 'uncaught_exception', error);
});

process.on('unhandledRejection', (reason) => {
  const error = reason instanceof Error ? reason : new Error(typeof reason === 'string' ? reason : JSON.stringify(reason || {}));
  processLogger.error('process', 'unhandled_rejection', error);
});
