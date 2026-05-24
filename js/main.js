(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;
  root.app = root.app || {};

  function logFrontend(event, details, error) {
    if (typeof root.app?.api?.recordFrontendEvent === 'function') {
      root.app.api.recordFrontendEvent(error ? 'error' : 'info', 'app_flow', event, details || {}, error || null);
    }
  }

  const PIXEL_STYLE_LIMIT = '全身Q版角色，正面站立，16-bit pixel art，清晰像素边缘，简单干净背景，保留服装颜色和版型，不要写实照片，不要文字水印';

  function getAvatarPrompt() {
    const attrs = root.app.state?.avatarAttributes || {};
    const hairMap = {
      short: '黑色短发',
      long: '棕色长发',
      ponytail: '马尾发型',
      bob: '粉色波波头'
    };
    const skinMap = {
      porcelain: '瓷白肤色',
      light: '白皙肤色',
      medium: '自然肤色',
      tan: '小麦肤色',
      dark: '深色肤色'
    };

    let prompt = `${hairMap[attrs.hairStyle] || hairMap.short}, ${skinMap[attrs.skinTone] || skinMap.light}`;
    if (attrs.hasGlasses) {
      prompt += '，戴眼镜';
    }

    return prompt;
  }

  function getAvatarConfigDescription() {
    const attrs = root.app.state?.avatarAttributes || {};
    const hairMap = {
      short: '黑色短发',
      long: '棕色长发',
      ponytail: '马尾发型',
      bob: '粉色波波头'
    };
    const skinMap = {
      porcelain: '瓷白肤色',
      light: '白皙肤色',
      medium: '自然肤色',
      tan: '小麦肤色',
      dark: '深色肤色'
    };

    return [
      `发型：${hairMap[attrs.hairStyle] || hairMap.short}`,
      `肤色：${skinMap[attrs.skinTone] || skinMap.light}`,
      `眼镜：${attrs.hasGlasses ? '戴眼镜' : '不戴眼镜'}`
    ].join('；');
  }

  function buildOutfitDescriptionForPrompt(input) {
    const source = input || {};
    const summary = String(source.featureJson?.summary || '').trim();
    const featureText = String(source.featureText || '').trim();
    const tags = Array.isArray(source.tags)
      ? source.tags.filter(Boolean).join('、')
      : Array.isArray(source.clothingTags)
        ? source.clothingTags.filter(Boolean).join('、')
        : '';

    return featureText || summary || tags || source.name || '日常穿搭';
  }

  function sentence(text) {
    const value = String(text || '').trim().replace(/[。.!！]+$/g, '');
    return value ? `${value}。` : '';
  }

  function buildPixelAvatarPrompt(input) {
    return [
      `角色原始相关配置：${sentence(getAvatarConfigDescription())}`,
      `服装相关描述：${sentence(buildOutfitDescriptionForPrompt(input))}`,
      `像素风格限制：${sentence(PIXEL_STYLE_LIMIT)}`
    ].join('\n');
  }

  function buildOutfitFromRecognitionResult(result, originalImageInput) {
    return {
      id: String(Date.now()),
      name: result.name || '',
      clothingTags: Array.isArray(result.tags) ? result.tags.slice() : [],
      originalImageUrl: result.originalImageUrl || originalImageInput || '',
      pixelAvatarUrl: result.pixelAvatarUrl || null,
      buyLink: Array.isArray(result.productLinks) && result.productLinks[0]?.url ? result.productLinks[0].url : '#',
      featureText: result.featureText || '',
      featureJson: result.featureJson || null,
      productLinks: Array.isArray(result.productLinks) ? result.productLinks.slice() : [],
      providerMeta: result.providerMeta || null,
      sourceLabel: '识别入衣橱',
      savedAt: new Date().toISOString(),
      isGenerated: Boolean(result.pixelAvatarUrl)
    };
  }

  function saveRecognizedOutfit(result, originalImageInput) {
    const outfit = buildOutfitFromRecognitionResult(result, originalImageInput);
    root.app.addOutfit(outfit);
    if (typeof root.app.setCurrentOutfitId === 'function') {
      root.app.setCurrentOutfitId(outfit.id);
    }

    logFrontend('save_recognized_outfit_succeeded', {
      outfitId: outfit.id,
      name: outfit.name,
      tagCount: outfit.clothingTags.length,
      productLinkCount: outfit.productLinks.length,
      analysisSource: outfit.providerMeta?.analysisSource || ''
    });

    return outfit;
  }

  async function generatePixelAvatarForRecognitionResult(result) {
    const pixelAvatarPrompt = buildPixelAvatarPrompt(result);
    const poseReferenceUrl = root.mockData?.poseReferenceUrl || '';

    logFrontend('pixel_avatar_for_recognition_started', {
      promptPreview: pixelAvatarPrompt.slice(0, 160),
      hasPoseReferenceUrl: Boolean(poseReferenceUrl)
    });

    const url = await root.app.api.textToPixelAvatar(pixelAvatarPrompt, poseReferenceUrl);
    if (!url) {
      throw new Error('像素小人生成接口未返回图片');
    }

    logFrontend('pixel_avatar_for_recognition_succeeded', {
      hasUrl: true,
      urlPreview: String(url).slice(0, 120)
    });

    return {
      pixelAvatarUrl: url,
      pixelAvatarPrompt
    };
  }

  async function saveRecognizedOutfitWithPixelAvatar(result, originalImageInput) {
    logFrontend('save_recognized_outfit_with_pixel_started', {
      name: result?.name || '',
      hasFeatureText: Boolean(result?.featureText),
      productLinkCount: Array.isArray(result?.productLinks) ? result.productLinks.length : 0
    });

    const generated = await generatePixelAvatarForRecognitionResult(result);
    let outfitPayload = buildOutfitFromRecognitionResult({
      ...(result || {}),
      pixelAvatarUrl: generated.pixelAvatarUrl
    }, originalImageInput);

    if (typeof root.app.api?.persistOutfit === 'function') {
      try {
        outfitPayload = await root.app.api.persistOutfit(outfitPayload);
        logFrontend('persist_outfit_succeeded', {
          outfitId: outfitPayload.id,
          originalImageUrl: outfitPayload.originalImageUrl || '',
          pixelAvatarUrl: outfitPayload.pixelAvatarUrl || ''
        });
      } catch (error) {
        logFrontend('persist_outfit_failed_using_runtime_state', {
          outfitId: outfitPayload.id
        }, error);
      }
    }

    const outfit = root.app.addOutfit(outfitPayload);
    if (typeof root.app.setCurrentOutfitId === 'function') {
      root.app.setCurrentOutfitId(outfit.id);
    }

    logFrontend('save_recognized_outfit_succeeded', {
      outfitId: outfit.id,
      name: outfit.name,
      tagCount: outfit.clothingTags.length,
      productLinkCount: outfit.productLinks.length,
      analysisSource: outfit.providerMeta?.analysisSource || ''
    });

    logFrontend('save_recognized_outfit_with_pixel_succeeded', {
      outfitId: outfit.id,
      hasPixelAvatarUrl: Boolean(outfit.pixelAvatarUrl),
      productLinkCount: outfit.productLinks.length
    });

    return outfit;
  }

  async function recognizeAndAddOutfit(imageBase64) {
    logFrontend('recognize_and_add_started', {
      hasImageBase64: Boolean(imageBase64),
      imageLength: typeof imageBase64 === 'string' ? imageBase64.length : 0
    });

    try {
      const result = await root.app.api.recognizeClothing(imageBase64);
      const outfit = saveRecognizedOutfit(result, imageBase64);

      logFrontend('recognize_and_add_succeeded', {
        outfitId: outfit.id,
        name: outfit.name,
        tagCount: outfit.clothingTags.length,
        productLinkCount: outfit.productLinks.length,
        analysisSource: outfit.providerMeta?.analysisSource || ''
      });

      if (typeof root.app.generatePixelAvatarForOutfit === 'function') {
        void root.app.generatePixelAvatarForOutfit(outfit.id);
      }

      return outfit;
    } catch (error) {
      logFrontend('recognize_and_add_failed', {}, error);
      throw error;
    }
  }

  async function generatePixelAvatarForOutfit(outfitId) {
    const currentOutfitId = String(outfitId);
    const outfit = root.app.state?.outfits?.find((item) => item.id === currentOutfitId) || null;
    if (!outfit) {
      logFrontend('pixel_avatar_skipped_missing_outfit', {
        outfitId: currentOutfitId
      });
      return '';
    }

    const completePrompt = buildPixelAvatarPrompt(outfit);
    const poseReferenceUrl = root.mockData?.poseReferenceUrl || '';

    try {
      const url = await root.app.api.textToPixelAvatar(completePrompt, poseReferenceUrl);
      if (url) {
        root.app.updateOutfit(currentOutfitId, {
          pixelAvatarUrl: url,
          isGenerated: true
        });
        logFrontend('pixel_avatar_succeeded', {
          outfitId: currentOutfitId,
          hasUrl: true
        });
        return url;
      }
      logFrontend('pixel_avatar_skipped_no_url', {
        outfitId: currentOutfitId,
        hasUrl: false
      });
      return '';
    } catch (error) {
      logFrontend('pixel_avatar_failed', {
        outfitId: currentOutfitId
      }, error);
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

  async function chatWithBestie(message, options) {
    const safeMessage = String(message || '').trim();
    if (!safeMessage) {
      return '先告诉我你想聊什么。';
    }

    const outfits = root.app.state?.outfits || [];
    const currentOutfit = root.app.getCurrentOutfit ? root.app.getCurrentOutfit() : null;
    const profile = root.app.state?.avatarAttributes || {};
    const history = Array.isArray(options?.history) ? options.history : [];

    return root.app.api.chatWithBestie({
      message: safeMessage,
      outfits,
      currentOutfit,
      profile,
      history
    });
  }

  root.app.getAvatarPrompt = getAvatarPrompt;
  root.app.getAvatarConfigDescription = getAvatarConfigDescription;
  root.app.buildPixelAvatarPrompt = buildPixelAvatarPrompt;
  root.app.buildOutfitFromRecognitionResult = buildOutfitFromRecognitionResult;
  root.app.saveRecognizedOutfit = saveRecognizedOutfit;
  root.app.saveRecognizedOutfitWithPixelAvatar = saveRecognizedOutfitWithPixelAvatar;
  root.app.generatePixelAvatarForRecognitionResult = generatePixelAvatarForRecognitionResult;
  root.app.recognizeAndAddOutfit = recognizeAndAddOutfit;
  root.app.generatePixelAvatarForOutfit = generatePixelAvatarForOutfit;
  root.app.getCurrentOutfitCompliment = getCurrentOutfitCompliment;
  root.app.chatWithBestie = chatWithBestie;
})();
