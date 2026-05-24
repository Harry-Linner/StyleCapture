(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;
  root.app = root.app || {};

  const DEFAULT_TIMEOUT_MS = 12000;
  const DEFAULT_OUTFIT_TIMEOUT_MS = 45000;
  const DEFAULT_PIXEL_TIMEOUT_MS = 120000;
  const DEFAULT_PROXY_BASE_URL = 'http://127.0.0.1:8787';
  const DEFAULT_LLM_API_URL = 'https://api.deepseek.com/chat/completions';
  const REPLICATE_API_URL = 'https://api.replicate.com/v1/predictions';
  const DEBUG_PAGE = '数字衣橱';

  function getMockData() {
    return root.mockData || {};
  }

  function getRuntimeConfig() {
    return root.appConfig || {};
  }

  function getSessionId() {
    if (!root.__stylecaptureSessionId) {
      root.__stylecaptureSessionId = `sess_${Date.now()}_${Math.random().toString(16).slice(2, 10)}`;
    }
    return root.__stylecaptureSessionId;
  }

  function createTraceId(prefix) {
    return `${prefix || 'trace'}_${Date.now()}_${Math.random().toString(16).slice(2, 10)}`;
  }

  function debugLog(scope, details) {
    if (typeof console === 'undefined' || typeof console.info !== 'function') {
      return;
    }

    try {
      console.info(`[stylecapture:${scope}]`, details);
    } catch {
      // ignore console failures
    }
  }

  async function postDebugLog(payload) {
    const baseUrl = getBackendBaseUrl();
    try {
      if (typeof fetch !== 'function') {
        return;
      }
      await fetch(`${baseUrl}/api/debug/log`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          sessionId: getSessionId(),
          page: DEBUG_PAGE,
          ...payload
        })
      });
    } catch {
      // logging must not break product flow
    }
  }

  function recordFrontendEvent(level, category, event, details, error) {
    const traceId = details?.traceId || createTraceId('fe');
    debugLog(event, {
      traceId,
      ...(details || {})
    });
    void postDebugLog({
      level,
      category,
      event,
      traceId,
      details: details || null,
      error: error
        ? {
            name: error.name || 'Error',
            message: error.message || String(error),
            stack: error.stack || ''
          }
        : null
    });
    return traceId;
  }

  function pickRandom(items) {
    if (!Array.isArray(items) || items.length === 0) {
      return '';
    }

    return items[Math.floor(Math.random() * items.length)];
  }

  function createAbortPair(timeoutMs) {
    if (typeof AbortController !== 'function') {
      return {
        signal: undefined,
        cleanup() {}
      };
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs || DEFAULT_TIMEOUT_MS);

    return {
      signal: controller.signal,
      cleanup() {
        clearTimeout(timeoutId);
      }
    };
  }

  function getProxyBaseUrl() {
    const config = getRuntimeConfig();
    return config.proxyBaseUrl || DEFAULT_PROXY_BASE_URL;
  }

  function getBackendBaseUrl() {
    const config = getRuntimeConfig();
    return config.backendBaseUrl || config.proxyBaseUrl || DEFAULT_PROXY_BASE_URL;
  }

  async function fetchJson(url, options) {
    if (typeof fetch !== 'function') {
      throw new Error('fetch unavailable');
    }

    const abortPair = createAbortPair(options?.timeoutMs);
    const traceId = options?.traceId || createTraceId('http');
    const startedAt = Date.now();

    recordFrontendEvent('info', 'frontend_http', 'request_started', {
      traceId,
      url,
      method: options?.method || 'GET'
    });

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...(options?.headers || {}),
          'X-Trace-Id': traceId
        },
        signal: options?.signal || abortPair.signal
      });

      if (!response.ok) {
        const text = await response.text().catch(() => '');
        recordFrontendEvent('warn', 'frontend_http', 'request_failed', {
          traceId,
          url,
          method: options?.method || 'GET',
          statusCode: response.status,
          durationMs: Date.now() - startedAt,
          responsePreview: text.slice(0, 500)
        });
        throw new Error(`HTTP ${response.status}${text ? `: ${text}` : ''}`);
      }

      const data = await response.json();
      recordFrontendEvent('info', 'frontend_http', 'request_succeeded', {
        traceId,
        url,
        method: options?.method || 'GET',
        statusCode: response.status,
        durationMs: Date.now() - startedAt
      });
      return data;
    } catch (error) {
      recordFrontendEvent('error', 'frontend_http', 'request_exception', {
        traceId,
        url,
        method: options?.method || 'GET',
        durationMs: Date.now() - startedAt
      }, error);
      throw error;
    } finally {
      abortPair.cleanup();
    }
  }

  function fallbackRecognize(imageBase64) {
    const mock = getMockData().mockRecognizeResult || {
      name: '休闲套装',
      tags: ['T恤', '牛仔裤'],
      originalImageUrl: ''
    };
    const tags = Array.isArray(mock.tags) ? mock.tags.slice() : [];
    const query = (tags.join(' ') || mock.name || '穿搭').trim();

    return Promise.resolve({
      name: mock.name,
      tags,
      originalImageUrl: imageBase64 || mock.originalImageUrl || '',
      featureText: mock.featureText || (query ? `已返回降级识别结果：${query}` : ''),
      featureJson: mock.featureJson || null,
      productLinks: Array.isArray(mock.productLinks) && mock.productLinks.length > 0
        ? mock.productLinks.slice()
        : [
            {
              part: 'outfit',
              title: `${query} 搜索结果`,
              url: `https://s.taobao.com/search?q=${encodeURIComponent(query)}`,
              picUrl: '',
              price: '',
              shopTitle: '淘宝搜索',
              itemId: '',
              score: null,
              source: 'fallback_query'
            },
            {
              part: 'outfit',
              title: `${query} 搜索结果`,
              url: `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodeURIComponent(query)}`,
              picUrl: '',
              price: '',
              shopTitle: '1688搜索',
              itemId: '',
              score: null,
              source: 'fallback_query'
            },
            {
              part: 'outfit',
              title: `${query} 搜索结果`,
              url: `https://search.jd.com/Search?keyword=${encodeURIComponent(query)}`,
              picUrl: '',
              price: '',
              shopTitle: '京东搜索',
              itemId: '',
              score: null,
              source: 'fallback_query'
            }
          ]
    });
  }

  function fallbackAvatar() {
    return Promise.resolve(getMockData().defaultPixelAvatarUrl || '');
  }

  function fallbackCompliment() {
    const compliments = getMockData().fallbackCompliments || [];
    return Promise.resolve(pickRandom(compliments) || '这套穿搭很适合你。');
  }

  async function enrichOutfitScreenshot(payload) {
    const baseUrl = getBackendBaseUrl();
    const traceId = createTraceId('outfit');
    return fetchJson(`${baseUrl}/api/outfits/enrich`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload || {}),
      traceId,
      timeoutMs: Number.isFinite(Number(getRuntimeConfig().outfitRequestTimeoutMs))
        ? Number(getRuntimeConfig().outfitRequestTimeoutMs)
        : DEFAULT_OUTFIT_TIMEOUT_MS
    }).then((response) => response?.data || {});
  }

  async function readDebugLogs(limit) {
    const baseUrl = getBackendBaseUrl();
    const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.floor(limit)) : 200;
    const traceId = createTraceId('logs');
    const data = await fetchJson(`${baseUrl}/api/debug/logs?limit=${safeLimit}`, {
      method: 'GET',
      traceId
    });
    return Array.isArray(data?.logs) ? data.logs : [];
  }

  async function clearDebugLogs() {
    const baseUrl = getBackendBaseUrl();
    const traceId = createTraceId('logs');
    await fetchJson(`${baseUrl}/api/debug/logs`, {
      method: 'DELETE',
      traceId
    });
    return true;
  }

  async function readPersistedWardrobeItems() {
    const baseUrl = getBackendBaseUrl();
    const traceId = createTraceId('wardrobe');
    const data = await fetchJson(`${baseUrl}/api/wardrobe/items`, {
      method: 'GET',
      traceId,
      timeoutMs: DEFAULT_TIMEOUT_MS
    });
    return Array.isArray(data?.data?.outfits) ? data.data.outfits : [];
  }

  async function persistOutfit(outfit) {
    const baseUrl = getBackendBaseUrl();
    const traceId = createTraceId('wardrobe');
    const data = await fetchJson(`${baseUrl}/api/wardrobe/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        outfit
      }),
      traceId,
      timeoutMs: DEFAULT_PIXEL_TIMEOUT_MS
    });
    return data?.data || outfit;
  }

  function extractAssistantParts(data) {
    const choice = data?.choices?.[0] || null;
    const message = choice?.message || {};

    return {
      answer: typeof message.content === 'string' ? message.content.trim() : '',
      reasoning: typeof message.reasoning_content === 'string' ? message.reasoning_content.trim() : ''
    };
  }

  function extractAssistantText(data) {
    return extractAssistantParts(data).answer || '';
  }

  function extractReasoningText(data) {
    return extractAssistantParts(data).reasoning || '';
  }

  function normalizeBestieReply(text, maxChars) {
    const raw = String(text || '')
      .replace(/\*\*/g, '')
      .replace(/[`#>-]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!raw) {
      return '';
    }

    const limit = Number.isFinite(maxChars) ? Math.max(20, Math.floor(maxChars)) : 72;
    if (raw.length <= limit) {
      return raw;
    }

    const punctuationMatches = [...raw.matchAll(/[。！？!?]/g)];
    for (const match of punctuationMatches) {
      if (typeof match.index === 'number' && match.index + 1 >= Math.floor(limit * 0.6) && match.index + 1 <= limit) {
        return raw.slice(0, match.index + 1).trim();
      }
    }

    const commaCut = raw.lastIndexOf('，', limit);
    if (commaCut >= Math.floor(limit * 0.6)) {
      return `${raw.slice(0, commaCut).trim()}。`;
    }

    return `${raw.slice(0, limit).trim()}…`;
  }

  function fallbackBestieReply(payload) {
    const prompt = String(payload?.message || '').trim();
    const outfits = Array.isArray(payload?.outfits) ? payload.outfits : [];
    const currentOutfit = payload?.currentOutfit || null;

    if (!prompt) {
      return Promise.resolve('先跟我说说你想去什么场合，或者你在纠结哪套穿搭。');
    }

    if (currentOutfit && Array.isArray(currentOutfit.clothingTags) && currentOutfit.clothingTags.length > 0) {
      return Promise.resolve(
        `我先站你这套。${currentOutfit.clothingTags.join('、')}这个方向已经很适合你了，如果你告诉我是通勤、约会还是面试，我可以再帮你细化。`
      );
    }

    if (outfits.length > 0) {
      const names = outfits.slice(0, 3).map((item) => item.name).filter(Boolean);
      if (names.length > 0) {
        return Promise.resolve(`我看了你的衣橱，${names.join('、')}都可以聊。你先告诉我场景，我帮你挑一套最稳的。`);
      }
    }

    return Promise.resolve('可以呀。你把场景、天气或者你纠结的点告诉我，我按闺蜜口吻直接给你建议。');
  }

  async function recognizeClothing(imageBase64) {
    try {
      const config = getRuntimeConfig();
      if (config.useBackendForOutfit !== false) {
        const enriched = await enrichOutfitScreenshot({
          imageBase64
        });

        return {
          name: enriched.name || '截图穿搭',
          tags: Array.isArray(enriched.tags) ? enriched.tags.slice() : [],
          originalImageUrl: enriched.originalImageUrl || imageBase64 || '',
          featureText: enriched.featureText || '',
          featureJson: enriched.featureJson || null,
          productLinks: Array.isArray(enriched.productLinks) ? enriched.productLinks.slice() : [],
          providerMeta: enriched.providerMeta || null
        };
      }

      if (!config.baiduClothingApiUrl || !config.baiduClothingApiKey) {
        throw new Error('fallback');
      }

      const data = await fetchJson(config.baiduClothingApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.baiduClothingApiKey}`
        },
        body: JSON.stringify({
          imageBase64
        })
      });

      return {
        name: data.name || '服装识别结果',
        tags: Array.isArray(data.tags) ? data.tags.slice() : [],
        originalImageUrl: imageBase64 || data.originalImageUrl || '',
        featureText: data.featureText || '',
        featureJson: data.featureJson || null,
        productLinks: Array.isArray(data.productLinks) ? data.productLinks.slice() : []
      };
    } catch (error) {
      recordFrontendEvent('warn', 'frontend_outfit', 'recognize_fallback_used', {
        message: error?.message || 'unknown error'
      }, error);
      return fallbackRecognize(imageBase64);
    }
  }

  async function textToPixelAvatar(prompt, poseReferenceUrl) {
    try {
      const config = getRuntimeConfig();
      if (config.useBackendForPixelAvatar !== false) {
        const data = await fetchJson(`${getBackendBaseUrl()}/api/pixel-avatar`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            prompt,
            poseReferenceUrl,
            provider: config.imageProvider || '',
            openaiApiKey: config.openaiImageApiKey || config.openaiNextApiKey || '',
            openaiBaseUrl: config.openaiImageBaseUrl || config.openaiNextApiUrl || '',
            openaiModel: config.openaiImageModel || config.openaiNextImageModel || '',
            openaiSize: config.openaiImageSize || config.openaiNextImageSize || '',
            apiToken: config.replicateApiToken || '',
            version: config.replicateVersion || '',
            timeoutMs: Number.isFinite(Number(config.pixelAvatarRequestTimeoutMs))
              ? Number(config.pixelAvatarRequestTimeoutMs)
              : DEFAULT_PIXEL_TIMEOUT_MS
          }),
          timeoutMs: Number.isFinite(Number(config.pixelAvatarRequestTimeoutMs))
            ? Number(config.pixelAvatarRequestTimeoutMs)
            : DEFAULT_PIXEL_TIMEOUT_MS
        });

        const imageUrl = data?.data?.imageUrl || '';
        if (!imageUrl) {
          throw new Error('No image url');
        }

        return imageUrl;
      }

      if (!config.replicateApiToken) {
        throw new Error('fallback');
      }

      const data = await fetchJson(REPLICATE_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${config.replicateApiToken}`
        },
        body: JSON.stringify({
          version: config.replicateVersion || 'pixel-avatar-placeholder',
          input: {
            prompt,
            pose_reference_url: poseReferenceUrl
          }
        }),
        timeoutMs: DEFAULT_PIXEL_TIMEOUT_MS
      });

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
    } catch {
      return fallbackAvatar();
    }
  }

  async function createLlmChat(messages, options) {
    const config = getRuntimeConfig();
    const traceId = options?.traceId || createTraceId('llm');
    const useProxy = config.useProxy !== false;

    const body = {
      model: options?.model || config.llmModel || 'deepseek-v4-pro',
      messages,
      temperature: typeof options?.temperature === 'number' ? options.temperature : 0.7,
      thinking: {
        type: options?.thinkingType || 'disabled'
      }
    };

    if (typeof options?.maxTokens === 'number') {
      body.max_tokens = options.maxTokens;
    }

    recordFrontendEvent('info', 'ai_bestie', 'llm_request_started', {
      traceId,
      model: body.model,
      messageCount: Array.isArray(messages) ? messages.length : 0,
      useProxy
    });

    if (useProxy) {
      try {
        const data = await fetchJson(`${getProxyBaseUrl()}/api/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            provider: 'openai-compatible',
            apiKey: config.llmApiKey || undefined,
            apiUrl: config.llmApiUrl || DEFAULT_LLM_API_URL,
            body
          }),
          traceId
        });

        const answerText = extractAssistantText(data);
        const reasoningText = extractReasoningText(data);

        recordFrontendEvent('info', 'ai_bestie', 'llm_request_succeeded', {
          traceId,
          model: data?.model || body.model,
          answerPreview: answerText.slice(0, 120),
          reasoningPreview: reasoningText.slice(0, 120)
        });
        return answerText;
      } catch (error) {
        recordFrontendEvent('error', 'ai_bestie', 'llm_request_failed', {
          traceId,
          model: body.model,
          apiUrl: config.llmApiUrl || DEFAULT_LLM_API_URL
        }, error);
        throw error;
      }
    }

    if (!config.llmApiKey) {
      recordFrontendEvent('warn', 'ai_bestie', 'llm_api_key_missing', {
        traceId,
        useProxy
      });
      throw new Error('missing llm api key');
    }

    try {
      const data = await fetchJson(config.llmApiUrl || DEFAULT_LLM_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.llmApiKey}`
        },
        body: JSON.stringify(body),
        traceId
      });

      const answerText = extractAssistantText(data);
      const reasoningText = extractReasoningText(data);

      recordFrontendEvent('info', 'ai_bestie', 'llm_request_succeeded', {
        traceId,
        model: data?.model || body.model,
        answerPreview: answerText.slice(0, 120),
        reasoningPreview: reasoningText.slice(0, 120)
      });
      return answerText;
    } catch (error) {
      recordFrontendEvent('error', 'ai_bestie', 'llm_request_failed', {
        traceId,
        model: body.model,
        apiUrl: config.llmApiUrl || DEFAULT_LLM_API_URL
      }, error);
      throw error;
    }
  }

  async function getCompliment(tags) {
    try {
      const content = await createLlmChat(
        [
          {
            role: 'system',
            content: '你是会夸人的穿搭闺蜜。只输出一句简短自然的中文夸夸，不要分点，不要解释。'
          },
          {
            role: 'user',
            content: `根据这些穿搭标签夸一句：${Array.isArray(tags) ? tags.join('、') : ''}`
          }
        ],
        {
          temperature: 0.8,
          maxTokens: 80,
          thinkingType: 'disabled'
        }
      );

      if (!content) {
        throw new Error('Empty content');
      }

      return content;
    } catch {
      return fallbackCompliment();
    }
  }

  async function chatWithBestie(payload) {
    const traceId = payload?.traceId || createTraceId('bestie');
    try {
      const outfits = Array.isArray(payload?.outfits) ? payload.outfits : [];
      const currentOutfit = payload?.currentOutfit || null;
      const profile = payload?.profile || {};
      const history = Array.isArray(payload?.history) ? payload.history : [];
      const message = String(payload?.message || '').trim();

      if (!message) {
        recordFrontendEvent('info', 'ai_bestie', 'bestie_request_ignored', {
          traceId,
          reason: 'empty_message'
        });
        return fallbackBestieReply(payload);
      }

      recordFrontendEvent('info', 'ai_bestie', 'bestie_request_started', {
        traceId,
        messageLength: message.length,
        historyCount: history.length,
        outfitCount: outfits.length,
        hasCurrentOutfit: Boolean(currentOutfit)
      });

      const wardrobeSummary = outfits.length
        ? outfits
            .slice(0, 8)
            .map((outfit, index) => {
              const tags = Array.isArray(outfit.clothingTags) ? outfit.clothingTags.join('、') : '';
              return `${index + 1}. ${outfit.name || '未命名穿搭'}${tags ? `（${tags}）` : ''}`;
            })
            .join('\n')
        : '暂无衣橱数据';

      const currentOutfitSummary = currentOutfit
        ? `${currentOutfit.name || '未命名穿搭'}${Array.isArray(currentOutfit.clothingTags) && currentOutfit.clothingTags.length ? `（${currentOutfit.clothingTags.join('、')}）` : ''}`
        : '当前没有选中的穿搭';

      const profileSummary = [
        profile.hairStyle ? `发型：${profile.hairStyle}` : '',
        profile.skinTone ? `肤色：${profile.skinTone}` : '',
        typeof profile.hasGlasses === 'boolean' ? `眼镜：${profile.hasGlasses ? '有' : '无'}` : ''
      ]
        .filter(Boolean)
        .join('；');

      const normalizedHistory = history
        .slice(-6)
        .map((item) => ({
          role: item?.from === 'user' ? 'user' : 'assistant',
          content: String(item?.text || '').trim()
        }))
        .filter((item) => item.content);

      const messages = [
        {
          role: 'system',
          content:
            '你是用户的中文穿搭闺蜜。语气自然、亲近、有判断，不要油腻。优先结合用户已有衣橱给建议。回答尽量短，通常 2 到 4 句；需要比较时可以明确推荐一套并说明原因。不要编造没给出的具体品牌、价格或天气。'
        },
        {
          role: 'system',
          content: `用户形象信息：${profileSummary || '未提供'}\n当前穿搭：${currentOutfitSummary}\n衣橱列表：\n${wardrobeSummary}`
        },
        ...normalizedHistory,
        {
          role: 'user',
          content: message
        }
      ];

      const content = await createLlmChat(messages, {
        temperature: 0.75,
        maxTokens: 220,
        traceId,
        thinkingType: 'disabled'
      });

      if (!content) {
        throw new Error('Empty content');
      }

      const normalizedContent = normalizeBestieReply(content, 72);
      recordFrontendEvent('info', 'ai_bestie', 'bestie_request_succeeded', {
        traceId,
        replyPreview: String(normalizedContent).slice(0, 160)
      });
      debugLog('chat-success', {
        traceId,
        model: getRuntimeConfig().llmModel || 'deepseek-v4-pro',
        replyPreview: String(normalizedContent).slice(0, 120)
      });

      return normalizedContent;
    } catch (error) {
      recordFrontendEvent('error', 'ai_bestie', 'bestie_request_failed', {
        traceId,
        apiUrl: getRuntimeConfig().llmApiUrl || DEFAULT_LLM_API_URL,
        model: getRuntimeConfig().llmModel || 'deepseek-v4-pro'
      }, error);
      debugLog('chat-failed', {
        traceId,
        message: error?.message || 'unknown error',
        apiUrl: getRuntimeConfig().llmApiUrl || DEFAULT_LLM_API_URL,
        model: getRuntimeConfig().llmModel || 'deepseek-v4-pro'
      });
      throw error;
    }
  }

  root.app.api = {
    recognizeClothing,
    enrichOutfitScreenshot,
    textToPixelAvatar,
    getCompliment,
    chatWithBestie,
    postDebugLog,
    recordFrontendEvent,
    createTraceId,
    getSessionId,
    readDebugLogs,
    clearDebugLogs,
    readPersistedWardrobeItems,
    persistOutfit
  };

  if (typeof root.addEventListener === 'function') {
    root.addEventListener('error', (event) => {
      const error = event?.error || new Error(event?.message || 'Unknown browser error');
      recordFrontendEvent('error', 'browser', 'window_error', {
        fileName: event?.filename || '',
        line: event?.lineno || 0,
        column: event?.colno || 0,
        message: event?.message || ''
      }, error);
    });

    root.addEventListener('unhandledrejection', (event) => {
      const reason = event?.reason;
      const error = reason instanceof Error ? reason : new Error(typeof reason === 'string' ? reason : JSON.stringify(reason || {}));
      recordFrontendEvent('error', 'browser', 'unhandled_rejection', {
        message: error.message
      }, error);
    });
  }
})();
