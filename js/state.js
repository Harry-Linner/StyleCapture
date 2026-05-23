(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;
  root.app = root.app || {};

  function cloneOutfit(outfit) {
    if (!outfit) {
      return null;
    }

    return {
      id: String(outfit.id),
      name: outfit.name || '',
      clothingTags: Array.isArray(outfit.clothingTags) ? outfit.clothingTags.slice() : [],
      originalImageUrl: outfit.originalImageUrl || '',
      pixelAvatarUrl: outfit.pixelAvatarUrl ?? null,
      buyLink: outfit.buyLink || '#',
      isGenerated: Boolean(outfit.isGenerated)
    };
  }

  function cloneAvatarAttributes(attrs) {
    return {
      hairStyle: attrs.hairStyle || 'short',
      skinTone: attrs.skinTone || 'light',
      hasGlasses: Boolean(attrs.hasGlasses)
    };
  }

  function normalizeOutfit(outfit) {
    const source = outfit || {};
    const id = String(source.id || Date.now());

    return {
      id,
      name: source.name || '',
      clothingTags: Array.isArray(source.clothingTags) ? source.clothingTags.slice() : [],
      originalImageUrl: source.originalImageUrl || '',
      pixelAvatarUrl: source.pixelAvatarUrl ?? null,
      buyLink: source.buyLink || '#',
      isGenerated: Boolean(source.isGenerated)
    };
  }

  function normalizeAvatarAttributes(attrs) {
    const source = attrs || {};
    return {
      hairStyle: source.hairStyle === 'long' || source.hairStyle === 'ponytail' ? source.hairStyle : 'short',
      skinTone: source.skinTone === 'medium' || source.skinTone === 'dark' ? source.skinTone : 'light',
      hasGlasses: Boolean(source.hasGlasses)
    };
  }

  const defaultOutfits = Array.isArray(root.mockData?.defaultOutfits)
    ? root.mockData.defaultOutfits.map(normalizeOutfit)
    : [
        normalizeOutfit({
          id: '1',
          name: '清新碎花裙',
          clothingTags: ['碎花裙', '甜美'],
          originalImageUrl: '',
          pixelAvatarUrl: null,
          buyLink: '#',
          isGenerated: false
        }),
        normalizeOutfit({
          id: '2',
          name: '酷黑牛仔',
          clothingTags: ['牛仔外套', '黑裤'],
          originalImageUrl: '',
          pixelAvatarUrl: null,
          buyLink: '#',
          isGenerated: false
        })
      ];

  let outfits = defaultOutfits.slice();
  let avatarAttributes = normalizeAvatarAttributes(root.mockData?.defaultAvatarAttributes);
  let currentOutfitId = outfits[0] ? outfits[0].id : null;

  function emitStateChange() {
    if (typeof root.dispatchEvent !== 'function' || typeof root.CustomEvent !== 'function') {
      return;
    }

    root.dispatchEvent(
      new CustomEvent('app-state-change', {
        detail: {
          outfits: outfits.map(cloneOutfit),
          avatarAttributes: cloneAvatarAttributes(avatarAttributes)
        }
      })
    );
  }

  function findOutfitIndex(id) {
    return outfits.findIndex((item) => item.id === String(id));
  }

  root.app.state = {
    get outfits() {
      return outfits.map(cloneOutfit);
    },
    get avatarAttributes() {
      return cloneAvatarAttributes(avatarAttributes);
    }
  };

  root.app.addOutfit = function addOutfit(outfit) {
    const nextOutfit = normalizeOutfit(outfit);
    outfits.push(nextOutfit);

    if (!currentOutfitId) {
      currentOutfitId = nextOutfit.id;
    }

    emitStateChange();
    return cloneOutfit(nextOutfit);
  };

  root.app.removeOutfit = function removeOutfit(id) {
    const index = findOutfitIndex(id);
    if (index === -1) {
      return null;
    }

    const [removed] = outfits.splice(index, 1);

    if (currentOutfitId === removed.id) {
      currentOutfitId = outfits[0] ? outfits[0].id : null;
    }

    emitStateChange();
    return cloneOutfit(removed);
  };

  root.app.updateOutfit = function updateOutfit(id, updates) {
    const index = findOutfitIndex(id);
    if (index === -1) {
      return null;
    }

    const current = outfits[index];
    const next = normalizeOutfit({
      ...current,
      ...updates,
      id: current.id
    });

    outfits[index] = next;
    emitStateChange();
    return cloneOutfit(next);
  };

  root.app.updateAvatarAttributes = function updateAvatarAttributes(attrs) {
    avatarAttributes = normalizeAvatarAttributes({
      ...avatarAttributes,
      ...(attrs || {})
    });

    emitStateChange();
    return cloneAvatarAttributes(avatarAttributes);
  };

  root.app.getCurrentOutfit = function getCurrentOutfit() {
    const outfit = outfits.find((item) => item.id === currentOutfitId);
    return cloneOutfit(outfit);
  };

  root.app.setCurrentOutfitId = function setCurrentOutfitId(id) {
    const nextId = String(id);
    currentOutfitId = findOutfitIndex(nextId) === -1 ? null : nextId;
    emitStateChange();
    return currentOutfitId;
  };
})();
