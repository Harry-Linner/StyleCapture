const { createHttpError } = require('../lib/http');

function joinUrl(baseUrl, pathname) {
  return `${String(baseUrl || '').replace(/\/+$/, '')}${pathname}`;
}

function extractImageUrl(data) {
  const item = Array.isArray(data?.data) ? data.data[0] : null;
  if (item?.url) {
    return item.url;
  }

  if (item?.b64_json) {
    return `data:image/png;base64,${item.b64_json}`;
  }

  return data?.output?.[0] || data?.output || data?.image_url || '';
}

function shouldRequestUrl(model) {
  return !String(model || '').startsWith('gpt-image-');
}

async function generateOpenAIImage(prompt, config, overrides = {}, logger) {
  const apiKey = overrides.openaiApiKey || overrides.apiKey || config.openaiImageApiKey;
  if (!apiKey) {
    logger?.warn('openai_image', 'missing_api_key');
    throw createHttpError(501, 'Missing OPENAI_IMAGE_API_KEY');
  }

  const model = overrides.openaiModel || overrides.model || config.openaiImageModel || 'dall-e-2';
  const baseUrl = overrides.openaiBaseUrl || overrides.baseUrl || config.openaiImageBaseUrl || 'https://api.openai-next.com';
  const size = overrides.openaiSize || overrides.size || config.openaiImageSize || '256x256';
  const apiUrl = overrides.openaiApiUrl || joinUrl(baseUrl, '/v1/images/generations');
  const startedAt = Date.now();
  const body = {
    model,
    prompt,
    n: 1,
    size
  };

  if (shouldRequestUrl(model)) {
    body.response_format = 'url';
  }

  logger?.info('openai_image', 'request_started', {
    apiUrl,
    model,
    size,
    promptLength: String(prompt || '').length
  });

  let response;
  try {
    response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(body)
    });
  } catch (error) {
    logger?.error('openai_image', 'request_network_error', error, {
      apiUrl,
      durationMs: Date.now() - startedAt
    });
    throw error;
  }

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    logger?.warn('openai_image', 'request_failed', {
      apiUrl,
      model,
      statusCode: response.status,
      durationMs: Date.now() - startedAt,
      responsePreview: text.slice(0, 800)
    });
    throw createHttpError(response.status, `OpenAI image request failed${text ? `: ${text}` : ''}`);
  }

  const data = await response.json();
  const imageUrl = extractImageUrl(data);
  if (!imageUrl) {
    logger?.warn('openai_image', 'missing_image_url', {
      apiUrl,
      model,
      durationMs: Date.now() - startedAt
    });
    throw createHttpError(502, 'OpenAI image API returned no image URL');
  }

  logger?.info('openai_image', 'request_succeeded', {
    apiUrl,
    model,
    durationMs: Date.now() - startedAt,
    imageUrlPreview: String(imageUrl).slice(0, 160)
  });

  return {
    imageUrl,
    provider: 'openai-image',
    model
  };
}

module.exports = {
  generateOpenAIImage,
  extractImageUrl
};
