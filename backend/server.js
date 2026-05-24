const http = require('node:http');
const { URL } = require('node:url');

const { getConfig } = require('./config');
const { createHttpError, readJsonBody, sendJson, sendNoContent, setCorsHeaders } = require('./lib/http');
const { generatePixelAvatar } = require('./services/pixel-avatar');
const { proxyDeepSeekChat } = require('./services/chat-proxy');
const { enrichOutfit } = require('./services/outfit-enrichment');
const { persistOutfit, readWardrobeItems } = require('./services/wardrobe-store');

function createAppServer(options = {}) {
  const config = options.config || getConfig();
  const services = {
    enrichOutfit: options.enrichOutfit || ((payload) => enrichOutfit(payload, config)),
    proxyDeepSeekChat: options.proxyDeepSeekChat || ((payload) => proxyDeepSeekChat(payload, config)),
    generatePixelAvatar: options.generatePixelAvatar || ((payload) => generatePixelAvatar(payload, config)),
    persistOutfit: options.persistOutfit || ((payload) => persistOutfit(payload)),
    readWardrobeItems: options.readWardrobeItems || (() => readWardrobeItems())
  };

  return http.createServer(async (req, res) => {
    setCorsHeaders(req, res, config);

    if (req.method === 'OPTIONS') {
      sendNoContent(res);
      return;
    }

    const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);

    try {
      if (req.method === 'GET' && url.pathname === '/healthz') {
        sendJson(res, 200, {
          ok: true,
          service: 'stylecapture-backend',
          needsConfig: {
            dashscopeApiKey: !config.dashscopeApiKey,
            llmApiKey: !config.llmApiKey,
            imageApiKey: !(config.openaiImageApiKey || config.replicateApiToken),
            openaiImageApiKey: !config.openaiImageApiKey,
            replicateApiToken: !config.replicateApiToken
          }
        });
        return;
      }

      if (req.method === 'POST' && url.pathname === '/api/outfits/enrich') {
        const payload = await readJsonBody(req);
        const data = await services.enrichOutfit(payload);
        sendJson(res, 200, {
          success: true,
          data
        });
        return;
      }

      if (req.method === 'POST' && url.pathname === '/api/chat') {
        const payload = await readJsonBody(req);
        const data = await services.proxyDeepSeekChat(payload);
        sendJson(res, 200, data);
        return;
      }

      if (req.method === 'POST' && url.pathname === '/api/pixel-avatar') {
        const payload = await readJsonBody(req);
        if (!payload.prompt) {
          throw createHttpError(400, 'Missing prompt');
        }

        const data = await services.generatePixelAvatar(payload);
        sendJson(res, 200, {
          success: true,
          data
        });
        return;
      }

      if (url.pathname === '/api/wardrobe/items') {
        if (req.method === 'GET') {
          sendJson(res, 200, {
            success: true,
            data: {
              outfits: services.readWardrobeItems()
            }
          });
          return;
        }

        if (req.method === 'POST') {
          const payload = await readJsonBody(req);
          const data = await services.persistOutfit(payload?.outfit || payload);
          sendJson(res, 200, {
            success: true,
            data
          });
          return;
        }
      }

      throw createHttpError(404, 'Not found');
    } catch (error) {
      sendJson(res, error.statusCode || 500, {
        success: false,
        error: error.message || 'Internal server error'
      });
    }
  });
}

function startServer(options = {}) {
  const config = options.config || getConfig();
  const server = createAppServer({ ...options, config });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(config.port, config.host, () => resolve(server));
  });
}

if (require.main === module) {
  startServer()
    .then((server) => {
      const address = server.address();
      console.log(`StyleCapture backend listening on http://${address.address}:${address.port}`);
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}

module.exports = {
  createAppServer,
  startServer
};
