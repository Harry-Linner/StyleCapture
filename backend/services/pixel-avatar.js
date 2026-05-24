const { generateOpenAIImage } = require('../providers/openai-image');
const { generatePixelAvatar: generateReplicatePixelAvatar } = require('../providers/replicate');

function chooseProvider(config, payload) {
  const explicit = String(payload?.provider || config.imageProvider || '').trim();
  if (explicit) {
    return explicit;
  }

  if (config.openaiImageApiKey || payload?.openaiApiKey) {
    return 'openai-image';
  }

  return 'replicate';
}

async function generatePixelAvatar(payload, config, logger) {
  const provider = chooseProvider(config, payload);

  if (provider === 'openai-image' || provider === 'openai-next') {
    return generateOpenAIImage(payload.prompt, config, payload, logger?.child({ provider: 'openai-image' }) || logger);
  }

  return generateReplicatePixelAvatar(
    payload.prompt,
    payload.poseReferenceUrl,
    config,
    payload,
    logger?.child({ provider: 'replicate' }) || logger
  );
}

module.exports = {
  generatePixelAvatar,
  chooseProvider
};
