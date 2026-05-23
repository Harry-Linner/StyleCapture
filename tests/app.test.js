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

  assert.equal(app.state.outfits.length, 2);
  assert.deepEqual(app.state.avatarAttributes, {
    hairStyle: 'short',
    skinTone: 'light',
    hasGlasses: false
  });
  assert.equal(mockData.defaultOutfits.length, 2);
  assert.equal(mockData.defaultPixelAvatarUrl, 'https://example.com/default_pixel_avatar.png');

  const snapshot = app.state.outfits;
  snapshot[0].name = 'mutated';
  assert.equal(app.state.outfits[0].name, '清新碎花裙');
});

test('state mutations emit app-state-change events', () => {
  const { app } = loadApp();
  const events = [];
  addEventListener('app-state-change', (event) => events.push(event.detail));

  app.addOutfit({
    id: '3',
    name: '测试穿搭',
    clothingTags: ['测试'],
    originalImageUrl: '',
    pixelAvatarUrl: null,
    buyLink: '#',
    isGenerated: false
  });
  app.updateOutfit('3', { name: '更新后的穿搭' });
  app.updateAvatarAttributes({ hairStyle: 'long', hasGlasses: true });
  app.removeOutfit('3');

  assert.equal(events.length, 4);
  assert.equal(events[0].outfits.length, 3);
  assert.equal(events[1].outfits[2].name, '更新后的穿搭');
  assert.deepEqual(events[2].avatarAttributes, {
    hairStyle: 'long',
    skinTone: 'light',
    hasGlasses: true
  });
  assert.equal(events[3].outfits.length, 2);
});

test('getAvatarPrompt follows avatar attributes', () => {
  const { app } = loadApp();

  app.updateAvatarAttributes({
    hairStyle: 'long',
    skinTone: 'dark',
    hasGlasses: true
  });

  assert.equal(app.getAvatarPrompt(), 'long brown hair, dark skin, wearing glasses');
});

test('recognizeAndAddOutfit falls back to mock recognition and triggers generation', async () => {
  const { app } = loadApp();
  let generationCalled = false;
  app.generatePixelAvatarForOutfit = async (id) => {
    generationCalled = true;
    return id;
  };

  const outfit = await app.recognizeAndAddOutfit('data:image/png;base64,abc');

  assert.equal(outfit.name, '休闲套装');
  assert.deepEqual(outfit.clothingTags, ['T恤', '牛仔裤']);
  assert.equal(outfit.originalImageUrl, 'data:image/png;base64,abc');
  assert.equal(generationCalled, true);
  assert.equal(app.state.outfits.some((item) => item.id === outfit.id), true);
});

test('generatePixelAvatarForOutfit updates the outfit with fallback avatar', async () => {
  const { app } = loadApp();

  const url = await app.generatePixelAvatarForOutfit('1');

  assert.equal(url, 'https://example.com/default_pixel_avatar.png');
  assert.equal(app.state.outfits[0].pixelAvatarUrl, 'https://example.com/default_pixel_avatar.png');
  assert.equal(app.state.outfits[0].isGenerated, true);
});

test('compliment falls back when there is no current outfit and otherwise uses fallback compliment pool', async () => {
  const { app, mockData } = loadApp();

  app.setCurrentOutfitId('missing');
  assert.equal(await app.getCurrentOutfitCompliment(), '先选一套穿搭，我再夸你。');

  app.setCurrentOutfitId('1');
  const compliment = await app.getCurrentOutfitCompliment();
  assert.equal(mockData.fallbackCompliments.includes(compliment), true);
});
