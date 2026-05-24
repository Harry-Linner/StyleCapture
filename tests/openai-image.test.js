const assert = require('node:assert/strict');
const test = require('node:test');

const { generateOpenAIImage } = require('../backend/providers/openai-image');
const { chooseProvider } = require('../backend/services/pixel-avatar');

test('generateOpenAIImage calls OpenAI-compatible image generation API and returns image URL', async () => {
  const originalFetch = globalThis.fetch;
  let requestBody = null;

  globalThis.fetch = async (url, options = {}) => {
    assert.equal(String(url), 'https://api.openai-next.com/v1/images/generations');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.Authorization, 'Bearer test-key');
    requestBody = JSON.parse(options.body);

    return {
      ok: true,
      async json() {
        return {
          data: [
            {
              url: 'https://filesystem.site/cdn/test.webp'
            }
          ]
        };
      }
    };
  };

  try {
    const result = await generateOpenAIImage(
      'pixel avatar',
      {
        openaiImageApiKey: 'test-key',
        openaiImageBaseUrl: 'https://api.openai-next.com',
        openaiImageModel: 'dall-e-2',
        openaiImageSize: '256x256'
      },
      {}
    );

    assert.equal(requestBody.model, 'dall-e-2');
    assert.equal(requestBody.prompt, 'pixel avatar');
    assert.equal(requestBody.size, '256x256');
    assert.equal(requestBody.response_format, 'url');
    assert.equal(result.imageUrl, 'https://filesystem.site/cdn/test.webp');
    assert.equal(result.provider, 'openai-image');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('pixel avatar service chooses OpenAI-compatible provider when image key is configured', () => {
  assert.equal(
    chooseProvider(
      {
        openaiImageApiKey: 'test-key',
        replicateApiToken: ''
      },
      {}
    ),
    'openai-image'
  );
});
