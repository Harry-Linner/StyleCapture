(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;
  root.app = root.app || {};

  const STORAGE_KEY = 'stylecapture.appState.v1';

  const COLLECTION_SWATCHES = [
    { emoji: '✨', color: '#FBCFE8' },
    { emoji: '💕', color: '#FDE7F3' },
    { emoji: '💼', color: '#E0D4FC' },
    { emoji: '🌤', color: '#DBEAFE' },
    { emoji: '🎓', color: '#D1FAE5' }
  ];

  function deepClone(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
  }

  function getOutfitSearchQuery(source) {
    const tags = Array.isArray(source?.clothingTags) ? source.clothingTags.filter(Boolean).join(' ') : '';
    return String(tags || source?.name || '穿搭').trim();
  }

  function buildFallbackProductLinks(source) {
    const query = getOutfitSearchQuery(source);
    const encodedQuery = encodeURIComponent(query);
    const links = [];
    const primaryUrl = source?.buyLink && source.buyLink !== '#' ? source.buyLink : '';

    if (primaryUrl) {
      links.push({
        part: 'outfit',
        title: `${query} 搜索结果`,
        url: primaryUrl,
        picUrl: '',
        price: '',
        shopTitle: '淘宝搜索',
        itemId: '',
        score: null,
        source: 'fallback_query'
      });
    }

    [
      {
        title: `${query} 淘宝搜索`,
        url: `https://s.taobao.com/search?q=${encodedQuery}`,
        shopTitle: '淘宝搜索'
      },
      {
        title: `${query} 1688搜索`,
        url: `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodedQuery}`,
        shopTitle: '1688搜索'
      },
      {
        title: `${query} 京东搜索`,
        url: `https://search.jd.com/Search?keyword=${encodedQuery}`,
        shopTitle: '京东搜索'
      }
    ].forEach((item) => {
      if (links.some((link) => link.url === item.url)) {
        return;
      }

      links.push({
        part: 'outfit',
        title: item.title,
        url: item.url,
        picUrl: '',
        price: '',
        shopTitle: item.shopTitle,
        itemId: '',
        score: null,
        source: 'fallback_query'
      });
    });

    return links;
  }

  function normalizeProductLinks(source) {
    const links = Array.isArray(source?.productLinks)
      ? source.productLinks.filter((item) => item && item.url).map((item) => ({ ...item }))
      : [];

    return links.length > 0 ? links : buildFallbackProductLinks(source);
  }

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
      isGenerated: Boolean(outfit.isGenerated),
      featureText: outfit.featureText || '',
      featureJson: deepClone(outfit.featureJson) || null,
      productLinks: Array.isArray(outfit.productLinks) ? outfit.productLinks.map((item) => ({ ...item })) : [],
      savedAt: outfit.savedAt || '',
      sourceLabel: outfit.sourceLabel || '',
      providerMeta: deepClone(outfit.providerMeta) || null,
      outfit: Number.isFinite(Number(outfit.outfit)) ? Number(outfit.outfit) : 0,
      hair: Number.isFinite(Number(outfit.hair)) ? Number(outfit.hair) : 0,
      skin: Number.isFinite(Number(outfit.skin)) ? Number(outfit.skin) : 0,
      liked: Boolean(outfit.liked),
      date: outfit.date || '',
      source: outfit.source || '',
      creator: outfit.creator || '',
      likes: outfit.likes || ''
    };
  }

  function cloneAvatarAttributes(attrs) {
    return {
      hairStyle: attrs.hairStyle || 'short',
      skinTone: attrs.skinTone || 'light',
      hasGlasses: Boolean(attrs.hasGlasses)
    };
  }

  function cloneCollection(collection) {
    if (!collection) {
      return null;
    }

    return {
      id: String(collection.id),
      name: collection.name || '',
      emoji: collection.emoji || '',
      color: collection.color || '',
      outfitIds: Array.isArray(collection.outfitIds) ? collection.outfitIds.map((item) => String(item)) : [],
      createdAt: collection.createdAt || ''
    };
  }

  function normalizeOutfit(outfit) {
    const source = outfit || {};
    const id = String(source.id || Date.now());
    const productLinks = normalizeProductLinks(source);

    return {
      id,
      name: source.name || '',
      clothingTags: Array.isArray(source.clothingTags) ? source.clothingTags.slice() : [],
      originalImageUrl: source.originalImageUrl || '',
      pixelAvatarUrl: source.pixelAvatarUrl ?? null,
      buyLink: source.buyLink || productLinks[0]?.url || '#',
      isGenerated: Boolean(source.isGenerated),
      featureText: source.featureText || '',
      featureJson: deepClone(source.featureJson) || null,
      productLinks,
      savedAt: source.savedAt || new Date().toISOString(),
      sourceLabel: source.sourceLabel || '',
      providerMeta: deepClone(source.providerMeta) || null,
      outfit: Number.isFinite(Number(source.outfit)) ? Number(source.outfit) : 0,
      hair: Number.isFinite(Number(source.hair)) ? Number(source.hair) : 0,
      skin: Number.isFinite(Number(source.skin)) ? Number(source.skin) : 0,
      liked: Boolean(source.liked),
      date: source.date || '',
      source: source.source || '',
      creator: source.creator || '',
      likes: source.likes || ''
    };
  }

  function normalizeAvatarAttributes(attrs) {
    const source = attrs || {};
    const hairStyle = ['short', 'long', 'ponytail', 'bob'].includes(source.hairStyle) ? source.hairStyle : 'short';
    const skinTone = ['porcelain', 'light', 'medium', 'tan', 'dark'].includes(source.skinTone) ? source.skinTone : 'light';

    return {
      hairStyle,
      skinTone,
      hasGlasses: Boolean(source.hasGlasses)
    };
  }

  function normalizeCollection(collection, index) {
    const source = collection || {};
    const fallback = COLLECTION_SWATCHES[index % COLLECTION_SWATCHES.length];

    return {
      id: String(source.id || `collection_${Date.now()}_${index}`),
      name: String(source.name || 'Untitled Collection').trim() || 'Untitled Collection',
      emoji: source.emoji || fallback.emoji,
      color: source.color || fallback.color,
      outfitIds: Array.isArray(source.outfitIds)
        ? Array.from(new Set(source.outfitIds.map((item) => String(item).trim()).filter(Boolean)))
        : [],
      createdAt: source.createdAt || new Date().toISOString()
    };
  }

  const defaultOutfits = Array.isArray(root.mockData?.defaultOutfits) ? root.mockData.defaultOutfits.map(normalizeOutfit) : [];
  const defaultCollections = Array.isArray(root.mockData?.defaultCollections)
    ? root.mockData.defaultCollections.map((collection, index) => normalizeCollection(collection, index))
    : [];

  function readStoredState() {
    try {
      if (!root.localStorage || typeof root.localStorage.getItem !== 'function') {
        return null;
      }

      const raw = root.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeStoredState() {
    try {
      if (!root.localStorage || typeof root.localStorage.setItem !== 'function') {
        return;
      }

      root.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          outfits: outfits.map(cloneOutfit),
          avatarAttributes: cloneAvatarAttributes(avatarAttributes),
          collections: collections.map(cloneCollection),
          currentOutfitId
        })
      );
    } catch {
      // Storage is an enhancement; never block the UI when it is unavailable.
    }
  }

  function mergeOutfits(defaultItems, storedItems) {
    const merged = new Map();
    defaultItems.forEach((item) => merged.set(item.id, item));
    storedItems.forEach((item) => merged.set(item.id, item));
    return Array.from(merged.values());
  }

  function mergeCollections(defaultItems, storedItems) {
    const merged = new Map();
    defaultItems.forEach((item) => merged.set(item.id, item));
    storedItems.forEach((item) => {
      const existing = merged.get(item.id);
      if (!existing) {
        merged.set(item.id, item);
        return;
      }

      merged.set(item.id, {
        ...existing,
        ...item,
        outfitIds: Array.from(new Set([...(existing.outfitIds || []), ...(item.outfitIds || [])]))
      });
    });
    return Array.from(merged.values());
  }

  function getBackendBaseUrl() {
    const config = root.appConfig || {};
    if (config.backendBaseUrl || config.proxyBaseUrl) {
      return config.backendBaseUrl || config.proxyBaseUrl;
    }

    if (root.location && /^https?:/.test(root.location.origin || '')) {
      return root.location.origin;
    }

    return 'http://127.0.0.1:8787';
  }

  const storedState = readStoredState();
  const storedOutfits = Array.isArray(storedState?.outfits) ? storedState.outfits.map(normalizeOutfit) : [];
  const storedCollections = Array.isArray(storedState?.collections)
    ? storedState.collections.map((collection, index) => normalizeCollection(collection, index))
    : [];

  let outfits = mergeOutfits(defaultOutfits, storedOutfits);
  let avatarAttributes = normalizeAvatarAttributes(storedState?.avatarAttributes || root.mockData?.defaultAvatarAttributes);
  let collections = mergeCollections(defaultCollections, storedCollections);
  let currentOutfitId = findOutfitIndex(storedState?.currentOutfitId) === -1
    ? (outfits[0] ? outfits[0].id : null)
    : String(storedState.currentOutfitId);

  function emitStateChange() {
    writeStoredState();

    if (typeof root.dispatchEvent !== 'function' || typeof root.CustomEvent !== 'function') {
      return;
    }

    root.dispatchEvent(
      new CustomEvent('app-state-change', {
        detail: {
          outfits: outfits.map(cloneOutfit),
          avatarAttributes: cloneAvatarAttributes(avatarAttributes),
          collections: collections.map(cloneCollection),
          currentOutfitId
        }
      })
    );
  }

  function findOutfitIndex(id) {
    return outfits.findIndex((item) => item.id === String(id));
  }

  function findCollectionIndex(id) {
    return collections.findIndex((item) => item.id === String(id));
  }

  root.app.state = {
    get outfits() {
      return outfits.map(cloneOutfit);
    },
    get avatarAttributes() {
      return cloneAvatarAttributes(avatarAttributes);
    },
    get collections() {
      return collections.map(cloneCollection);
    },
    get currentOutfitId() {
      return currentOutfitId;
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
    collections = collections.map((collection) => ({
      ...collection,
      outfitIds: collection.outfitIds.filter((outfitId) => outfitId !== removed.id)
    }));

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

  root.app.createCollection = function createCollection(name, options) {
    const normalizedName = String(name || '').trim();
    if (!normalizedName) {
      return null;
    }

    const nextCollection = normalizeCollection(
      {
        id: options?.id || `collection_${Date.now()}`,
        name: normalizedName,
        emoji: options?.emoji,
        color: options?.color,
        outfitIds: Array.isArray(options?.outfitIds) ? options.outfitIds : []
      },
      collections.length
    );

    collections.push(nextCollection);
    emitStateChange();
    return cloneCollection(nextCollection);
  };

  root.app.addOutfitToCollection = function addOutfitToCollection(collectionId, outfitId) {
    const collectionIndex = findCollectionIndex(collectionId);
    const normalizedOutfitId = String(outfitId);

    if (collectionIndex === -1 || findOutfitIndex(normalizedOutfitId) === -1) {
      return null;
    }

    const collection = collections[collectionIndex];
    if (!collection.outfitIds.includes(normalizedOutfitId)) {
      collections[collectionIndex] = {
        ...collection,
        outfitIds: collection.outfitIds.concat(normalizedOutfitId)
      };
      emitStateChange();
    }

    return cloneCollection(collections[collectionIndex]);
  };

  root.app.removeOutfitFromCollection = function removeOutfitFromCollection(collectionId, outfitId) {
    const collectionIndex = findCollectionIndex(collectionId);
    if (collectionIndex === -1) {
      return null;
    }

    const collection = collections[collectionIndex];
    collections[collectionIndex] = {
      ...collection,
      outfitIds: collection.outfitIds.filter((item) => item !== String(outfitId))
    };
    emitStateChange();
    return cloneCollection(collections[collectionIndex]);
  };

  root.app.getCollectionById = function getCollectionById(collectionId) {
    const collection = collections.find((item) => item.id === String(collectionId));
    return cloneCollection(collection);
  };

  root.app.hydratePersistedWardrobe = async function hydratePersistedWardrobe() {
    if (typeof root.fetch !== 'function') {
      return false;
    }

    try {
      const response = await root.fetch(`${getBackendBaseUrl()}/api/wardrobe/items`);
      if (!response.ok) {
        return false;
      }

      const data = await response.json();
      const persistedOutfits = Array.isArray(data?.data?.outfits)
        ? data.data.outfits.map(normalizeOutfit)
        : [];

      if (persistedOutfits.length === 0) {
        return false;
      }

      outfits = mergeOutfits(outfits, persistedOutfits);
      if (!currentOutfitId && outfits[0]) {
        currentOutfitId = outfits[0].id;
      }
      emitStateChange();
      return true;
    } catch {
      return false;
    }
  };

  if (typeof root.setTimeout === 'function') {
    root.setTimeout(() => {
      void root.app.hydratePersistedWardrobe();
    }, 0);
  }
})();
