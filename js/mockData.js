(function () {
  const root = typeof window !== 'undefined' ? window : globalThis;

  const mockData = {
    defaultOutfits: [
      {
        id: '1',
        name: '清新碎花裙',
        clothingTags: ['碎花裙', '甜美'],
        originalImageUrl: '',
        pixelAvatarUrl: null,
        buyLink: '#',
        isGenerated: false
      },
      {
        id: '2',
        name: '酷黑牛仔',
        clothingTags: ['牛仔外套', '黑裤'],
        originalImageUrl: '',
        pixelAvatarUrl: null,
        buyLink: '#',
        isGenerated: false
      }
    ],
    defaultAvatarAttributes: {
      hairStyle: 'short',
      skinTone: 'light',
      hasGlasses: false
    },
    poseReferenceUrl: 'https://example.com/pose_ref.png',
    defaultPixelAvatarUrl: 'https://example.com/default_pixel_avatar.png',
    fallbackCompliments: [
      '这套穿搭太适合你啦！✨',
      '哇，时尚感爆棚！',
      '你今天美得像像素画一样精致~',
      '这件衣服就是为你设计的！',
      '闺蜜看了都说好！'
    ],
    mockRecognizeResult: {
      name: '休闲套装',
      tags: ['T恤', '牛仔裤'],
      originalImageUrl: ''
    }
  };

  root.mockData = mockData;
})();
