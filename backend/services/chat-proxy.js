const { createHttpError } = require('../lib/http');

async function proxyDeepSeekChat(payload, config, logger) {
  const apiKey = payload?.apiKey || config.llmApiKey;
  if (!apiKey) {
    logger?.warn('chat', 'missing_api_key');
    throw createHttpError(501, 'Missing LLM_API_KEY');
  }

  const apiUrl = payload?.apiUrl || config.llmApiUrl;
  const body = payload?.body || {};
  if (!body || typeof body !== 'object') {
    logger?.warn('chat', 'missing_body');
    throw createHttpError(400, 'Missing request body for chat proxy');
  }

  const startedAt = Date.now();
  logger?.info('chat', 'upstream_request_started', {
    apiUrl,
    model: body.model || config.llmModel,
    messageCount: Array.isArray(body.messages) ? body.messages.length : 0,
    lastUserMessage:
      Array.isArray(body.messages)
        ? (body.messages.filter((item) => item && item.role === 'user').slice(-1)[0]?.content || '').slice(0, 160)
        : ''
  });

  let response;
  try {
    response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        ...body,
        model: body.model || config.llmModel
      })
    });
  } catch (error) {
    logger?.error('chat', 'upstream_request_network_error', error, {
      apiUrl,
      durationMs: Date.now() - startedAt
    });
    throw error;
  }

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    logger?.warn('chat', 'upstream_request_failed', {
      statusCode: response.status,
      apiUrl,
      durationMs: Date.now() - startedAt,
      responsePreview: text.slice(0, 500)
    });
    throw createHttpError(response.status, `LLM request failed${text ? `: ${text}` : ''}`);
  }

  const data = await response.json();
  logger?.info('chat', 'upstream_request_succeeded', {
    statusCode: response.status,
    apiUrl,
    durationMs: Date.now() - startedAt,
    model: data?.model || body.model || config.llmModel,
    contentPreview: String(data?.choices?.[0]?.message?.content || '').slice(0, 200)
  });
  return data;
}

module.exports = {
  proxyDeepSeekChat
};
