const { createHttpError } = require('../lib/http');

function extractImageUrl(data) {
  return data?.output?.[0] || data?.output || data?.image_url || '';
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pollPrediction(predictionUrl, apiToken, timeoutMs, logger, pollIntervalMs = 1200) {
  const startedAt = Date.now();
  const safeTimeoutMs = Number.isFinite(Number(timeoutMs)) ? Number(timeoutMs) : 60000;

  while (Date.now() - startedAt < safeTimeoutMs) {
    await sleep(pollIntervalMs);

    const response = await fetch(predictionUrl, {
      method: 'GET',
      headers: {
        Authorization: `Token ${apiToken}`
      }
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      logger?.warn('replicate', 'poll_failed', {
        statusCode: response.status,
        responsePreview: text.slice(0, 800)
      });
      throw createHttpError(response.status, `Replicate polling failed${text ? `: ${text}` : ''}`);
    }

    const data = await response.json();
    logger?.info('replicate', 'poll_tick', {
      status: data?.status || '',
      durationMs: Date.now() - startedAt
    });

    if (data?.status === 'succeeded') {
      const imageUrl = extractImageUrl(data);
      if (!imageUrl) {
        throw createHttpError(502, 'Replicate succeeded but returned no image URL');
      }
      return {
        data,
        imageUrl
      };
    }

    if (['failed', 'canceled'].includes(data?.status)) {
      throw createHttpError(502, `Replicate prediction ${data.status}${data?.error ? `: ${data.error}` : ''}`);
    }
  }

  throw createHttpError(504, 'Replicate prediction timed out');
}

async function generatePixelAvatar(prompt, poseReferenceUrl, config, overrides = {}, logger) {
  const apiToken = overrides.apiToken || config.replicateApiToken;
  if (!apiToken) {
    logger?.warn('replicate', 'missing_api_token');
    throw createHttpError(501, 'Missing REPLICATE_API_TOKEN');
  }

  const startedAt = Date.now();
  const apiUrl = overrides.apiUrl || config.replicateApiUrl;
  logger?.info('replicate', 'request_started', {
    apiUrl,
    version: overrides.version || config.replicateVersion,
    promptLength: String(prompt || '').length
  });

  let response;
  try {
    response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${apiToken}`
      },
      body: JSON.stringify({
        version: overrides.version || config.replicateVersion,
        input: {
          prompt,
          pose_reference_url: poseReferenceUrl
        }
      })
    });
  } catch (error) {
    logger?.error('replicate', 'request_network_error', error, {
      apiUrl,
      durationMs: Date.now() - startedAt
    });
    throw error;
  }

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    logger?.warn('replicate', 'request_failed', {
      apiUrl,
      statusCode: response.status,
      durationMs: Date.now() - startedAt,
      responsePreview: text.slice(0, 800)
    });
    throw createHttpError(response.status, `Replicate request failed${text ? `: ${text}` : ''}`);
  }

  const data = await response.json();
  let imageUrl = extractImageUrl(data);
  if (!imageUrl && data?.urls?.get) {
    const polled = await pollPrediction(
      data.urls.get,
      apiToken,
      overrides.timeoutMs || config.requestTimeoutMs,
      logger,
      overrides.pollIntervalMs
    );
    imageUrl = polled.imageUrl;
  }

  if (!imageUrl) {
    logger?.warn('replicate', 'missing_image_url', {
      apiUrl,
      durationMs: Date.now() - startedAt
    });
    throw createHttpError(502, 'Replicate returned no image URL');
  }

  logger?.info('replicate', 'request_succeeded', {
    apiUrl,
    durationMs: Date.now() - startedAt,
    imageUrlPreview: String(imageUrl).slice(0, 160)
  });
  return {
    imageUrl
  };
}

module.exports = {
  generatePixelAvatar
};
