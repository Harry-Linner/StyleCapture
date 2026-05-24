const assert = require('node:assert/strict');
const test = require('node:test');

const MODULES = ['../js/mockData.js', '../js/state.js', '../js/api.js', '../js/main.js'];

function resetGlobals() {
  delete globalThis.window;
  delete globalThis.app;
  delete globalThis.mockData;
  delete globalThis.CustomEvent;
  delete globalThis.dispatchEvent;
  delete globalThis.addEventListener;
  delete globalThis.removeEventListener;
  delete globalThis.fetch;
  delete globalThis.appConfig;
}

function installEventSystem() {
  const listeners = new Map();

  class CustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  }

  globalThis.window = globalThis;
  globalThis.CustomEvent = CustomEvent;
  globalThis.addEventListener = (type, handler) => {
    const bucket = listeners.get(type) || [];
    bucket.push(handler);
    listeners.set(type, bucket);
  };
  globalThis.removeEventListener = (type, handler) => {
    const bucket = listeners.get(type) || [];
    listeners.set(
      type,
      bucket.filter((fn) => fn !== handler)
    );
  };
  globalThis.dispatchEvent = (event) => {
    const bucket = listeners.get(event.type) || [];
    bucket.forEach((handler) => handler(event));
    return true;
  };

  return listeners;
}

function loadApp() {
  resetGlobals();
  const listeners = installEventSystem();

  for (const modulePath of MODULES) {
    delete require.cache[require.resolve(modulePath)];
    require(modulePath);
  }

  return {
    app: globalThis.app,
    mockData: globalThis.mockData,
    listeners
  };
}

test('initial state and mock data are wired correctly', () => {
  const { app, mockData } = loadApp();

  assert.equal(app.state.outfits.length, 8);
  assert.deepEqual(app.state.avatarAttributes, {
    hairStyle: 'short',
    skinTone: 'porcelain',
    hasGlasses: false
  });
  assert.equal(app.state.collections.length, 5);
  assert.equal(app.state.currentOutfitId, '1');
  assert.equal(mockData.defaultOutfits.length, 8);
  assert.equal(mockData.defaultPixelAvatarUrl, 'assets/characters/char_default.png');
  assert.equal(typeof app.state.outfits[0].featureText, 'string');
  assert.equal(Array.isArray(app.state.outfits[0].productLinks), true);
  assert.equal(app.state.outfits.every((item) => item.productLinks.length > 0), true);

  const outfitSnapshot = app.state.outfits;
  outfitSnapshot[0].name = 'mutated';
  assert.equal(app.state.outfits[0].name, mockData.defaultOutfits[0].name);

  const collectionsSnapshot = app.state.collections;
  collectionsSnapshot[0].name = 'changed';
  assert.equal(app.state.collections[0].name, mockData.defaultCollections[0].name);
});

test('state mutations emit app-state-change events', () => {
  const { app } = loadApp();
  const events = [];
  addEventListener('app-state-change', (event) => events.push(event.detail));

  app.addOutfit({
    id: 'test-3',
    name: 'Test Outfit',
    clothingTags: ['test'],
    originalImageUrl: '',
    pixelAvatarUrl: null,
    buyLink: '#',
    isGenerated: false
  });
  app.updateOutfit('test-3', { name: 'Updated Outfit' });
  app.updateAvatarAttributes({ hairStyle: 'long', hasGlasses: true });
  app.removeOutfit('test-3');

  assert.equal(events.length, 4);
  assert.equal(events[0].outfits.length, 9);
  assert.equal(events[1].outfits[8].name, 'Updated Outfit');
  assert.deepEqual(events[2].avatarAttributes, {
    hairStyle: 'long',
    skinTone: 'porcelain',
    hasGlasses: true
  });
  assert.equal(events[3].outfits.length, 8);
});

test('collection mutations keep outfit membership in sync', () => {
  const { app } = loadApp();

  const created = app.createCollection('旅行');
  assert.equal(created.name, '旅行');

  app.addOutfitToCollection(created.id, '1');
  assert.equal(app.state.collections.find((item) => item.id === created.id).outfitIds.includes('1'), true);

  app.removeOutfitFromCollection(created.id, '1');
  assert.equal(app.state.collections.find((item) => item.id === created.id).outfitIds.includes('1'), false);

  app.removeOutfit('1');
  assert.equal(app.state.collections.every((collection) => !collection.outfitIds.includes('1')), true);
});

test('getAvatarPrompt follows avatar attributes', () => {
  const { app } = loadApp();

  app.updateAvatarAttributes({
    hairStyle: 'long',
    skinTone: 'dark',
    hasGlasses: true
  });

  assert.equal(app.getAvatarPrompt(), '棕色长发, 深色肤色，戴眼镜');
});

test('buildPixelAvatarPrompt combines avatar config, outfit description and pixel constraints', () => {
  const { app } = loadApp();

  app.updateAvatarAttributes({
    hairStyle: 'ponytail',
    skinTone: 'tan',
    hasGlasses: true
  });

  const prompt = app.buildPixelAvatarPrompt({
    name: 'Date Outfit',
    featureText: '粉色针织开衫搭配白色阔腿裤。',
    tags: ['粉色', '针织开衫']
  });

  assert.equal(prompt.includes('角色原始相关配置：发型：马尾发型；肤色：小麦肤色；眼镜：戴眼镜。'), true);
  assert.equal(prompt.includes('服装相关描述：粉色针织开衫搭配白色阔腿裤。'), true);
  assert.equal(prompt.includes('像素风格限制：全身Q版角色，正面站立，16-bit pixel art'), true);
});

test('recognizeAndAddOutfit falls back to mock recognition and triggers generation', async () => {
  const { app, mockData } = loadApp();
  let generationCalled = false;
  app.generatePixelAvatarForOutfit = async (id) => {
    generationCalled = true;
    return id;
  };

  const outfit = await app.recognizeAndAddOutfit('data:image/png;base64,abc');

  assert.equal(outfit.name, mockData.mockRecognizeResult.name);
  assert.deepEqual(outfit.clothingTags, mockData.mockRecognizeResult.tags);
  assert.equal(outfit.originalImageUrl, 'data:image/png;base64,abc');
  assert.equal(typeof outfit.featureText, 'string');
  assert.equal(Array.isArray(outfit.productLinks), true);
  assert.equal(generationCalled, true);
  assert.equal(app.state.outfits.some((item) => item.id === outfit.id), true);
  assert.equal(app.state.currentOutfitId, outfit.id);
});

test('saveRecognizedOutfitWithPixelAvatar generates and stores complete wardrobe fields', async () => {
  const { app } = loadApp();
  let capturedPrompt = '';

  app.api.textToPixelAvatar = async (prompt, poseReferenceUrl) => {
    capturedPrompt = prompt;
    assert.equal(poseReferenceUrl, 'https://example.com/pose_ref.png');
    return 'https://example.com/generated-pixel.png';
  };

  const outfit = await app.saveRecognizedOutfitWithPixelAvatar(
    {
      name: 'Generated Outfit',
      tags: ['白色衬衫', '黑色短裤'],
      originalImageUrl: 'data:image/png;base64,source',
      featureText: '白色衬衫搭配黑色短裤。',
      featureJson: {
        summary: '简洁休闲穿搭',
        garments: []
      },
      productLinks: [
        {
          part: 'top',
          title: '白色衬衫',
          url: 'https://example.com/shirt'
        }
      ]
    },
    'data:image/png;base64,source'
  );

  const stored = app.state.outfits.find((item) => item.id === outfit.id);
  assert.equal(capturedPrompt.includes('角色原始相关配置：'), true);
  assert.equal(capturedPrompt.includes('服装相关描述：白色衬衫搭配黑色短裤。'), true);
  assert.equal(outfit.pixelAvatarUrl, 'https://example.com/generated-pixel.png');
  assert.equal(stored.originalImageUrl, 'data:image/png;base64,source');
  assert.equal(stored.featureText, '白色衬衫搭配黑色短裤。');
  assert.equal(stored.productLinks[0].url, 'https://example.com/shirt');
  assert.equal(stored.isGenerated, true);
  assert.equal(app.state.currentOutfitId, outfit.id);
});

test('recognizeClothing prefers backend enrichment result when available', async () => {
  const { app } = loadApp();
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async (url) => {
    if (String(url).includes('/api/outfits/enrich')) {
      return {
        ok: true,
        async json() {
          return {
            data: {
              name: 'Black Tee + Jeans',
              tags: ['black', 'tee', 'jeans'],
              originalImageUrl: 'data:image/png;base64,abc',
              featureText: 'A black crew-neck tee with jeans.',
              featureJson: {
                summary: 'Casual everyday look',
                garments: [
                  {
                    part: 'top',
                    visible: true,
                    category: 'tee',
                    color: 'black',
                    pattern: 'solid',
                    material: '',
                    fit: 'relaxed',
                    details: ['crew neck', 'short sleeve'],
                    searchQuery: 'black crew neck short sleeve tee',
                    bbox: null
                  }
                ]
              },
              productLinks: [
                {
                  part: 'top',
                  title: 'Black Tee',
                  url: 'https://example.com/product',
                  picUrl: '',
                  price: '59.9',
                  shopTitle: 'Test Shop',
                  itemId: '1',
                  score: 0.9,
                  source: 'image_search'
                }
              ]
            }
          };
        }
      };
    }

    throw new Error(`Unexpected fetch: ${url}`);
  };

  try {
    const result = await app.api.recognizeClothing('data:image/png;base64,abc');
    assert.equal(result.name, 'Black Tee + Jeans');
    assert.equal(result.featureText.includes('black crew-neck tee'), true);
    assert.equal(result.productLinks[0].url, 'https://example.com/product');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('recognizeAndAddOutfit stores feature text and product links on outfit state', async () => {
  const { app } = loadApp();
  const originalRecognize = app.api.recognizeClothing;
  const originalGenerate = app.generatePixelAvatarForOutfit;

  app.api.recognizeClothing = async () => ({
    name: 'Commute Outfit',
    tags: ['blazer', 'skirt'],
    originalImageUrl: 'data:image/png;base64,test',
    featureText: 'A blazer paired with a skirt.',
    featureJson: {
      summary: 'Commute outfit',
      garments: []
    },
    productLinks: [
      {
        part: 'top',
        title: 'Blazer',
        url: 'https://example.com/blazer',
        picUrl: '',
        price: '',
        shopTitle: 'Test Shop',
        itemId: '',
        score: null,
        source: 'fallback_query'
      }
    ]
  });
  app.generatePixelAvatarForOutfit = async () => '';

  try {
    const outfit = await app.recognizeAndAddOutfit('data:image/png;base64,test');
    const stored = app.state.outfits.find((item) => item.id === outfit.id);
    assert.equal(stored.featureText, 'A blazer paired with a skirt.');
    assert.equal(stored.buyLink, 'https://example.com/blazer');
    assert.equal(stored.productLinks[0].title, 'Blazer');
    assert.equal(stored.sourceLabel, '识别入衣橱');
  } finally {
    app.api.recognizeClothing = originalRecognize;
    app.generatePixelAvatarForOutfit = originalGenerate;
  }
});

test('generatePixelAvatarForOutfit updates the outfit with fallback avatar', async () => {
  const { app } = loadApp();

  const url = await app.generatePixelAvatarForOutfit('1');

  assert.equal(url, 'assets/characters/char_default.png');
  assert.equal(app.state.outfits[0].pixelAvatarUrl, 'assets/characters/char_default.png');
  assert.equal(app.state.outfits[0].isGenerated, true);
});

test('compliment falls back when there is no current outfit and otherwise uses fallback compliment pool', async () => {
  const { app, mockData } = loadApp();

  app.setCurrentOutfitId('missing');
  const missingReply = await app.getCurrentOutfitCompliment();
  assert.equal(typeof missingReply, 'string');
  assert.equal(missingReply.length > 0, true);

  app.setCurrentOutfitId('1');
  const compliment = await app.getCurrentOutfitCompliment();
  assert.equal(mockData.fallbackCompliments.includes(compliment), true);
});

test('chatWithBestie surfaces real AI failures instead of using fallback copy', async () => {
  const { app } = loadApp();

  await assert.rejects(
    () =>
      app.chatWithBestie('Help me choose something for an interview', {
        history: [{ from: 'user', text: 'I have an interview next week' }]
      }),
    /fetch unavailable/
  );
});

test('chatWithBestie delegates to api layer when available', async () => {
  const { app } = loadApp();

  app.api.chatWithBestie = async (payload) => {
    assert.equal(payload.message, 'What should I wear today?');
    assert.equal(Array.isArray(payload.outfits), true);
    return 'Test reply';
  };

  const reply = await app.chatWithBestie('What should I wear today?');
  assert.equal(reply, 'Test reply');
});
