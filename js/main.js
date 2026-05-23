(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;
  root.app = root.app || {};

  const POSE_PROMPT = 'full body chibi character, front view, standing, pixel art style, simple background';

  function getAvatarPrompt() {
    const attrs = root.app.state?.avatarAttributes || {};
    const hairMap = {
      short: 'short black hair',
      long: 'long brown hair',
      ponytail: 'ponytail hairstyle'
    };
    const skinMap = {
      light: 'fair skin',
      medium: 'tan skin',
      dark: 'dark skin'
    };

    let prompt = `${hairMap[attrs.hairStyle] || hairMap.short}, ${skinMap[attrs.skinTone] || skinMap.light}`;
    if (attrs.hasGlasses) {
      prompt += ', wearing glasses';
    }

    return prompt;
  }

  async function recognizeAndAddOutfit(imageBase64) {
    const result = await root.app.api.recognizeClothing(imageBase64);
    const outfit = {
      id: String(Date.now()),
      name: result.name || '',
      clothingTags: Array.isArray(result.tags) ? result.tags.slice() : [],
      originalImageUrl: result.originalImageUrl || imageBase64 || '',
      pixelAvatarUrl: null,
      buyLink: '#',
      isGenerated: false
    };

    root.app.addOutfit(outfit);

    if (typeof root.app.generatePixelAvatarForOutfit === 'function') {
      void root.app.generatePixelAvatarForOutfit(outfit.id);
    }

    return outfit;
  }

  async function generatePixelAvatarForOutfit(outfitId) {
    const currentOutfitId = String(outfitId);
    const outfit = root.app.state?.outfits?.find((item) => item.id === currentOutfitId) || null;
    if (!outfit) {
      return '';
    }

    const avatarPrompt = getAvatarPrompt();
    const completePrompt = `${avatarPrompt}, wearing ${outfit.clothingTags.join(', ')}, ${POSE_PROMPT}`;
    const poseReferenceUrl = root.mockData?.poseReferenceUrl || '';

    try {
      const url = await root.app.api.textToPixelAvatar(completePrompt, poseReferenceUrl);
      if (url) {
        root.app.updateOutfit(currentOutfitId, {
          pixelAvatarUrl: url,
          isGenerated: true
        });
      }
      return url;
    } catch {
      return '';
    }
  }

  async function getCurrentOutfitCompliment() {
    const outfit = root.app.getCurrentOutfit ? root.app.getCurrentOutfit() : null;
    if (!outfit) {
      return '先选一套穿搭，我再夸你。';
    }

    return root.app.api.getCompliment(outfit.clothingTags);
  }

  root.app.getAvatarPrompt = getAvatarPrompt;
  root.app.recognizeAndAddOutfit = recognizeAndAddOutfit;
  root.app.generatePixelAvatarForOutfit = generatePixelAvatarForOutfit;
  root.app.getCurrentOutfitCompliment = getCurrentOutfitCompliment;
})();
