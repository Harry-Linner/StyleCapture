/**
 * state.js - 全局状态管理 + 发布订阅
 * 开发B (Lion) 负责
 * 依赖: mockData.js (需先加载)
 */

(function () {
  if (!window.app) {
    window.app = {};
  }

  var outfits = window.mockData.defaultOutfits.map(function (o) {
    return Object.assign({}, o);
  });

  var avatar = Object.assign({}, window.mockData.defaultAvatar);

  function emitStateChange() {
    window.dispatchEvent(new CustomEvent('app-state-change', {
      detail: { outfits: outfits, avatar: avatar }
    }));
  }

  Object.defineProperty(window.app, 'state', {
    get: function () {
      return {
        get outfits() { return outfits; },
        get avatar() { return avatar; }
      };
    },
    configurable: true
  });

  window.app.addOutfit = function (outfit) {
    if (!outfit.id) {
      outfit.id = 'outfit_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    }
    outfits.push(outfit);
    emitStateChange();
    console.log('[state] addOutfit:', outfit.name, '| total:', outfits.length);
  };

  window.app.removeOutfit = function (id) {
    var idx = outfits.findIndex(function (o) { return o.id === id; });
    if (idx === -1) {
      console.warn('[state] removeOutfit: id not found:', id);
      return;
    }
    var removed = outfits.splice(idx, 1)[0];
    if (avatar.currentOutfitId === id) {
      avatar.currentOutfitId = null;
    }
    emitStateChange();
    console.log('[state] removeOutfit:', removed.name);
  };

  window.app.updateOutfit = function (id, updates) {
    var outfit = outfits.find(function (o) { return o.id === id; });
    if (!outfit) {
      console.warn('[state] updateOutfit: id not found:', id);
      return;
    }
    Object.assign(outfit, updates);
    emitStateChange();
    console.log('[state] updateOutfit:', outfit.name, updates);
  };

  window.app.updateAvatar = function (updates) {
    Object.assign(avatar, updates);
    emitStateChange();
    console.log('[state] updateAvatar:', avatar);
  };

  console.log('[state] initialized | outfits:', outfits.length, '| avatar:', avatar.hairStyle);
})();
