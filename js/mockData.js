/**
 * mockData.js - 预置测试数据与 mock 降级响应
 * 开发B (Lion) 负责
 * 挂载到 window.mockData
 */

(function () {
  const defaultOutfits = [
    {
      id: 'outfit_001',
      name: '白色衬衫+牛仔裤',
      originalImageUrl: 'https://picsum.photos/seed/outfit1/400/600',
      pixelImageUrl: null,
      tags: ['衬衫', '牛仔裤', '休闲', '蓝色', '白色'],
      buyLink: 'https://example.com/buy/outfit1',
      isPixelGenerated: false
    },
    {
      id: 'outfit_002',
      name: '黑色连衣裙+小白鞋',
      originalImageUrl: 'https://picsum.photos/seed/outfit2/400/600',
      pixelImageUrl: null,
      tags: ['连衣裙', '小白鞋', '优雅', '黑色', '白色'],
      buyLink: 'https://example.com/buy/outfit2',
      isPixelGenerated: false
    }
  ];

  const defaultAvatar = {
    hairStyle: 'long',
    skinTone: 'light',
    hasGlasses: false,
    currentOutfitId: null,
    customFacePixelUrl: null
  };

  const mockCompliments = [
    '这套穿搭也太好看了吧！你简直是行走的时尚杂志~',
    '姐妹你眼光绝了！这套搭配显瘦又高级！',
    '哇塞，这个颜色组合太绝了，衬得你气质超好！',
    '这套look我给满分！又酷又有品味～',
    '穿搭小天才就是你！这套我也要抄作业！',
    '这搭配绝了！出门回头率100%！',
    '好会穿！简约又不失时尚感，爱了爱了～',
    '你的穿搭品味真的好棒，每一套都想收藏！',
    '这套太适合你了！显白又显瘦，神仙搭配！',
    '姐妹审美在线！这套穿去约会绝对加分！'
  ];

  function generateMockPixelFace() {
    var canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    var ctx = canvas.getContext('2d');
    var px = 2;

    ctx.fillStyle = '#FFD93D';
    for (var y = 4; y < 28; y++) {
      for (var x = 8; x < 24; x++) {
        ctx.fillRect(x * px - 16, y * px - 8, px, px);
      }
    }
    // eyes
    ctx.fillStyle = '#333333';
    ctx.fillRect(10 * px - 16, 12 * px - 8, px * 2, px * 2);
    ctx.fillRect(18 * px - 16, 12 * px - 8, px * 2, px * 2);
    // mouth
    ctx.fillStyle = '#E74C3C';
    for (var mx = 12; mx < 20; mx++) {
      ctx.fillRect(mx * px - 16, 20 * px - 8, px, px);
    }
    ctx.fillRect(12 * px - 16, 19 * px - 8, px, px);
    ctx.fillRect(19 * px - 16, 19 * px - 8, px, px);

    return canvas.toDataURL('image/png');
  }

  function generateMockPixelImage(width, height) {
    width = width || 200;
    height = height || 200;
    var canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    var ctx = canvas.getContext('2d');

    var colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
    var pixelSize = 8;

    for (var y = 0; y < height; y += pixelSize) {
      for (var x = 0; x < width; x += pixelSize) {
        var ci = ((x / pixelSize) + (y / pixelSize)) % colors.length;
        ctx.fillStyle = colors[ci];
        ctx.fillRect(x, y, pixelSize, pixelSize);
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    for (var sy = 0; sy < height; sy += pixelSize * 4) {
      ctx.fillRect(0, sy, width, pixelSize);
    }

    return canvas.toDataURL('image/png');
  }

  var mockPixelFaceBase64 = null;

  window.mockData = {
    defaultOutfits: defaultOutfits,
    defaultAvatar: defaultAvatar,
    mockCompliments: mockCompliments,
    generateMockPixelImage: generateMockPixelImage,
    get mockPixelFaceBase64() {
      if (!mockPixelFaceBase64) {
        mockPixelFaceBase64 = generateMockPixelFace();
      }
      return mockPixelFaceBase64;
    }
  };
})();
