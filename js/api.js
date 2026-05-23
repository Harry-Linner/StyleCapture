(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;
  root.app = root.app || {};

  // Fill these in for real API calls.
  const BAIDU_CLOTHING_API_URL = '';
  const BAIDU_CLOTHING_API_KEY = '';
  const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';
  const DEEPSEEK_API_KEY = '';
  const REPLICATE_API_URL = 'https://api.replicate.com/v1/predictions';
  const REPLICATE_API_TOKEN = '';
  const DEFAULT_TIMEOUT_MS = 8000;

  function getMockData() {
    return root.mockData || {};
  }

  function pickRandom(items) {
    if (!Array.isArray(items) || items.length === 0) {
      return '';
    }

    return items[Math.floor(Math.random() * items.length)];
  }

  function fallbackRecognize(imageBase64) {
    const mock = getMockData().mockRecognizeResult || {
      name: '休闲套装',
      tags: ['T恤', '牛仔裤'],
      originalImageUrl: ''
    };

    return Promise.resolve({
      name: mock.name,
      tags: Array.isArray(mock.tags) ? mock.tags.slice() : [],
      originalImageUrl: imageBase64 || mock.originalImageUrl || ''
    });
  }

  function fallbackAvatar() {
    return Promise.resolve(getMockData().defaultPixelAvatarUrl || '');
  }

  function fallbackCompliment() {
    const compliments = getMockData().fallbackCompliments || [];
    return Promise.resolve(pickRandom(compliments) || '这套穿搭很适合你。');
  }

  async function recognizeClothing(imageBase64) {
    try {
      if (!BAIDU_CLOTHING_API_URL || !BAIDU_CLOTHING_API_KEY || typeof fetch !== 'function') {
        throw new Error('fallback');
      }

      const response = await fetch(BAIDU_CLOTHING_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${BAIDU_CLOTHING_API_KEY}`
        },
        body: JSON.stringify({
          imageBase64
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      return {
        name: data.name || '服装识别结果',
        tags: Array.isArray(data.tags) ? data.tags.slice() : [],
        originalImageUrl: imageBase64 || data.originalImageUrl || ''
      };
    } catch {
      return fallbackRecognize(imageBase64);
    }
  }

  async function textToPixelAvatar(prompt, poseReferenceUrl) {
    try {
      if (!REPLICATE_API_TOKEN || typeof fetch !== 'function') {
        throw new Error('fallback');
      }

      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timeoutId = controller
        ? setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS)
        : null;

      try {
        const response = await fetch(REPLICATE_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${REPLICATE_API_TOKEN}`
          },
          body: JSON.stringify({
            version: 'pixel-avatar-placeholder',
            input: {
              prompt,
              pose_reference_url: poseReferenceUrl
            }
          }),
          signal: controller ? controller.signal : undefined
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const imageUrl =
          data?.output?.[0] ||
          data?.output ||
          data?.image_url ||
          data?.urls?.get ||
          '';

        if (!imageUrl) {
          throw new Error('No image url');
        }

        return imageUrl;
      } finally {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
      }
    } catch {
      return fallbackAvatar();
    }
  }

  async function getCompliment(tags) {
    try {
      if (!DEEPSEEK_API_KEY || typeof fetch !== 'function') {
        throw new Error('fallback');
      }

      const response = await fetch(DEEPSEEK_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${DEEPSEEK_API_KEY}`
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            {
              role: 'system',
              content: '只夸不贬，输出一句简短夸赞。'
            },
            {
              role: 'user',
              content: `根据这些穿搭标签夸奖一下：${Array.isArray(tags) ? tags.join(', ') : ''}`
            }
          ],
          temperature: 0.7
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content?.trim();
      if (!content) {
        throw new Error('Empty content');
      }

      return content;
    } catch {
      return fallbackCompliment();
    }
  }

  root.app.api = {
    recognizeClothing,
    textToPixelAvatar,
    getCompliment
  };
})();
