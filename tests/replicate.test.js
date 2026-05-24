const assert = require('node:assert/strict');
const test = require('node:test');

const { generatePixelAvatar } = require('../backend/providers/replicate');

test('generatePixelAvatar polls prediction URL until image output is available', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];

  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), method: options.method || 'GET' });

    if (String(url) === 'https://replicate.test/v1/predictions') {
      return {
        ok: true,
        async json() {
          return {
            status: 'starting',
            urls: {
              get: 'https://replicate.test/v1/predictions/abc'
            }
          };
        }
      };
    }

    if (String(url) === 'https://replicate.test/v1/predictions/abc') {
      return {
        ok: true,
        async json() {
          return {
            status: 'succeeded',
            output: ['https://cdn.test/pixel-avatar.png']
          };
        }
      };
    }

    throw new Error(`Unexpected fetch: ${url}`);
  };

  try {
    const result = await generatePixelAvatar(
      '角色原始相关配置：发型：黑色短发。',
      'https://example.com/pose.png',
      {
        replicateApiToken: 'token',
        replicateApiUrl: 'https://replicate.test/v1/predictions',
        replicateVersion: 'version',
        requestTimeoutMs: 5000
      },
      {
        pollIntervalMs: 1,
        timeoutMs: 5000
      }
    );

    assert.equal(result.imageUrl, 'https://cdn.test/pixel-avatar.png');
    assert.deepEqual(calls.map((call) => call.method), ['POST', 'GET']);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
