/**
 * api.js - 第三方 API 调用封装（含超时降级到 mock）
 * 开发B (Lion) 负责
 * 依赖: mockData.js, state.js (需先加载)
 */

(function () {
  if (!window.app) {
    window.app = {};
  }

  var API_BASE = 'https://api.openai-next.com/v1';
  var API_KEY = 'sk-Oh4cyePo4Pln1p8337316bD40fA046C68283476aDdC70430';
  var MODEL = 'claude-sonnet-4-6';
  var TIMEOUT_MS = 15000;

  function fetchWithTimeout(url, options, timeout) {
    return new Promise(function (resolve, reject) {
      var controller = new AbortController();
      options.signal = controller.signal;
      var timer = setTimeout(function () {
        controller.abort();
        reject(new Error('Request timeout after ' + timeout + 'ms'));
      }, timeout);

      fetch(url, options)
        .then(function (res) {
          clearTimeout(timer);
          resolve(res);
        })
        .catch(function (err) {
          clearTimeout(timer);
          reject(err);
        });
    });
  }

  function chatCompletion(messages, options) {
    options = options || {};
    var body = {
      model: options.model || MODEL,
      messages: messages,
      temperature: options.temperature !== undefined ? options.temperature : 0.7
    };
    if (options.max_tokens) {
      body.max_tokens = options.max_tokens;
    }

    return fetchWithTimeout(
      API_BASE + '/chat/completions',
      {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      },
      options.timeout || TIMEOUT_MS
    ).then(function (res) {
      if (!res.ok) throw new Error('API error: ' + res.status);
      return res.json();
    }).then(function (data) {
      return data.choices[0].message.content;
    });
  }

  // ---------- recognizeClothing ----------
  async function recognizeClothing(imageBase64) {
    console.log('[api] recognizeClothing: calling AI...');
    try {
      var messages = [
        {
          role: 'system',
          content: '你是一个穿搭识别助手。用户会给你一张穿搭图片，请识别图中的服装搭配，返回 JSON 格式：{"name":"简短描述,如白色衬衫+牛仔裤","tags":["标签1","标签2",...]}。标签包括：具体单品名称、颜色、风格（休闲/正式/运动/优雅等）。只返回 JSON，不要其他文字。'
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: imageBase64.startsWith('data:') ? imageBase64 : 'data:image/jpeg;base64,' + imageBase64
              }
            },
            {
              type: 'text',
              text: '请识别这张图片中的穿搭，返回 JSON。'
            }
          ]
        }
      ];

      var content = await chatCompletion(messages, { max_tokens: 300, timeout: 8000 });
      var jsonStr = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      var result = JSON.parse(jsonStr);

      console.log('[api] recognizeClothing success:', result);
      return {
        name: result.name || '识别套装',
        tags: result.tags || ['上衣', '下装'],
        originalImageUrl: imageBase64
      };
    } catch (err) {
      console.warn('[api] recognizeClothing fallback to mock:', err.message);
      return {
        name: '识别套装',
        tags: ['上衣', '下装'],
        originalImageUrl: imageBase64
      };
    }
  }

  // ---------- imgToPixel ----------
  async function imgToPixel(imageUrl) {
    console.log('[api] imgToPixel: generating pixel art...');
    try {
      var messages = [
        {
          role: 'system',
          content: '你是一个像素画描述生成器。根据用户提供的衣服图片，生成一段简短的像素风格描述（颜色和形状），返回 JSON：{"colors":["#hex1","#hex2",...],"pattern":"striped|solid|plaid|floral"}。只返回 JSON。'
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: imageUrl.startsWith('data:') ? imageUrl : 'data:image/jpeg;base64,' + imageUrl
              }
            },
            {
              type: 'text',
              text: '请分析这件衣服的主要颜色和图案。'
            }
          ]
        }
      ];

      var content = await chatCompletion(messages, { max_tokens: 200 });
      var jsonStr = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      var info = JSON.parse(jsonStr);

      var pixelUrl = generatePixelFromColors(info.colors || ['#FF6B6B', '#4ECDC4'], info.pattern || 'striped');
      console.log('[api] imgToPixel success with AI colors');
      return pixelUrl;
    } catch (err) {
      console.warn('[api] imgToPixel fallback to mock:', err.message);
      return window.mockData.generateMockPixelImage(200, 200);
    }
  }

  function generatePixelFromColors(colors, pattern) {
    var canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 200;
    var ctx = canvas.getContext('2d');
    var px = 8;

    for (var y = 0; y < 200; y += px) {
      for (var x = 0; x < 200; x += px) {
        var ci;
        if (pattern === 'plaid') {
          ci = ((x / px) + (y / px)) % colors.length;
        } else if (pattern === 'solid') {
          ci = 0;
        } else if (pattern === 'floral') {
          ci = ((x / px) * 3 + (y / px) * 7) % colors.length;
        } else {
          ci = (y / px) % colors.length;
        }
        ctx.fillStyle = colors[ci];
        ctx.fillRect(x, y, px, px);
      }
    }

    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    for (var gy = 0; gy < 200; gy += px) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(200, gy); ctx.stroke();
    }
    for (var gx = 0; gx < 200; gx += px) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 200); ctx.stroke();
    }

    return canvas.toDataURL('image/png');
  }

  // ---------- faceToPixel ----------
  async function faceToPixel(imageBase64) {
    console.log('[api] faceToPixel: generating pixel face...');
    try {
      var messages = [
        {
          role: 'system',
          content: '你是一个像素头像生成描述助手。根据用户照片，返回像素头像的配色方案 JSON：{"skinColor":"#hex","hairColor":"#hex","eyeColor":"#hex"}。只返回 JSON。'
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: imageBase64.startsWith('data:') ? imageBase64 : 'data:image/jpeg;base64,' + imageBase64
              }
            },
            {
              type: 'text',
              text: '请分析这张人脸照片的肤色、发色和眼睛颜色。'
            }
          ]
        }
      ];

      var content = await chatCompletion(messages, { max_tokens: 150 });
      var jsonStr = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      var info = JSON.parse(jsonStr);

      var pixelFace = generatePixelFaceFromColors(info.skinColor || '#FFD93D', info.hairColor || '#4A3728', info.eyeColor || '#333');
      console.log('[api] faceToPixel success with AI colors');
      return pixelFace;
    } catch (err) {
      console.warn('[api] faceToPixel fallback to mock:', err.message);
      return window.mockData.mockPixelFaceBase64;
    }
  }

  function generatePixelFaceFromColors(skinColor, hairColor, eyeColor) {
    var canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    var ctx = canvas.getContext('2d');
    var px = 4;

    // skin
    ctx.fillStyle = skinColor;
    for (var y = 3; y < 13; y++) {
      for (var x = 4; x < 12; x++) {
        ctx.fillRect(x * px, y * px, px, px);
      }
    }
    // hair
    ctx.fillStyle = hairColor;
    for (var hx = 3; hx < 13; hx++) {
      ctx.fillRect(hx * px, 2 * px, px, px);
      ctx.fillRect(hx * px, 3 * px, px, px);
    }
    ctx.fillRect(3 * px, 4 * px, px, px * 3);
    ctx.fillRect(12 * px, 4 * px, px, px * 3);
    // eyes
    ctx.fillStyle = eyeColor;
    ctx.fillRect(6 * px, 6 * px, px, px);
    ctx.fillRect(9 * px, 6 * px, px, px);
    // blush
    ctx.fillStyle = 'rgba(255,150,150,0.5)';
    ctx.fillRect(5 * px, 8 * px, px, px);
    ctx.fillRect(10 * px, 8 * px, px, px);
    // mouth
    ctx.fillStyle = '#E74C3C';
    ctx.fillRect(7 * px, 9 * px, px * 2, px);

    return canvas.toDataURL('image/png');
  }

  // ---------- getCompliment ----------
  async function getCompliment(tags) {
    console.log('[api] getCompliment: tags =', tags);
    try {
      var tagStr = (tags && tags.length > 0) ? tags.join('、') : '时尚穿搭';
      var messages = [
        {
          role: 'system',
          content: '你是"穿搭小镇"里的电子闺蜜，说话风格是活泼可爱的闺蜜语气，善用语气词和emoji。根据用户穿搭的标签，给出一句真诚又有趣的夸夸（30字以内）。只返回夸夸语句本身，不要多余解释。'
        },
        {
          role: 'user',
          content: '我今天穿了这套：' + tagStr + '，快夸夸我！'
        }
      ];

      var content = await chatCompletion(messages, { max_tokens: 100, temperature: 0.9 });
      console.log('[api] getCompliment success:', content.trim());
      return content.trim();
    } catch (err) {
      console.warn('[api] getCompliment fallback to mock:', err.message);
      var compliments = window.mockData.mockCompliments;
      return compliments[Math.floor(Math.random() * compliments.length)];
    }
  }

  window.app.api = {
    recognizeClothing: recognizeClothing,
    imgToPixel: imgToPixel,
    faceToPixel: faceToPixel,
    getCompliment: getCompliment
  };

  console.log('[api] initialized | model:', MODEL);
})();
