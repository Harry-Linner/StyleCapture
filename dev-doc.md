# 穿搭小镇 H5 底层逻辑开发文档（无UI版）

> 目标：只编写纯 JavaScript 逻辑模块（不包含任何 HTML/CSS/UI 元素），供后续界面层调用。  
> 分工：开发A 负责绘图逻辑 + 业务编排；开发B 负责状态管理 + API 封装。  
> 最终产出：独立的 `.js` 文件，每个文件只包含函数定义、类、数据结构、事件订阅，无 DOM 操作（console 调试允许）。  
> 验收：在浏览器控制台可调用所有核心功能，返回预期数据或执行预期动作。

---

## 一、文件夹结构（纯逻辑，无页面）

```
project-root/
├── js/
│   ├── canvas.js          【开发A】Canvas 绘图函数（不挂载到页面，仅导出绘图方法）
│   ├── main.js            【开发A】业务流程编排、状态变更响应、对外暴露的 API 函数
│   ├── state.js           【开发B】全局状态管理（数据存储 + 订阅发布）
│   ├── api.js             【开发B】所有第三方 API 调用封装（含降级 mock）
│   └── mockData.js        【开发B】预置测试数据与 mock 响应
└── test.html              （可选，开发调试用，但不属于最终交付 UI，仅用来测试）
```

**重要**：所有文件均不依赖 DOM 元素，也不创建任何 UI 组件。测试时可在控制台手动调用函数。

---

## 二、共享数据模型（双方严格遵守）

```javascript
// Outfit 对象
{
  id: string,                  // 唯一标识，例如 Date.now() + 随机数
  name: string,               // 展示名称，如“白色衬衫+牛仔裤”
  originalImageUrl: string,   // 原图（base64 或 URL）
  pixelImageUrl: string | null, // 像素风图，未生成时为 null
  tags: string[],             // 标签数组，如 ["衬衫","休闲","蓝色"]
  buyLink: string,            // 购买链接模拟（#）
  isPixelGenerated: boolean   // 是否已生成像素风
}

// Avatar 对象
{
  hairStyle: 'short' | 'long' | 'ponytail',
  skinTone: 'light' | 'medium' | 'dark',
  hasGlasses: boolean,
  currentOutfitId: string | null,
  customFacePixelUrl: string | null   // 用户上传照片生成的像素脸图（base64/url）
}
```

---

## 三、全局挂载与事件约定（集成点）

为了在无 UI 情况下让两个模块通信，采用 **发布-订阅模式** 和 **全局对象**。

### 3.1 全局对象命名
所有模块将公共方法挂载到 `window.app`：

```javascript
window.app = {
  // 状态数据（直接暴露引用，外部可读取）
  state: {
    outfits: [],         // Outfit 数组
    avatar: { /* 默认值 */ },
  },
  
  // 状态操作（触发事件）
  addOutfit(outfit: Outfit): void,
  removeOutfit(id: string): void,
  updateOutfit(id: string, updates: Partial<Outfit>): void,
  updateAvatar(updates: Partial<Avatar>): void,
  
  // API 调用
  api: {
    recognizeClothing(imageBase64: string): Promise<{ name: string; tags: string[]; originalImageUrl: string }>,
    imgToPixel(imageUrl: string): Promise<string>,   // 返回 pixelImageUrl
    faceToPixel(imageBase64: string): Promise<string>, // 返回像素脸 url/base64
    getCompliment(tags: string[]): Promise<string>
  },
  
  // 绘图工具（由 canvas.js 提供）
  drawAvatar(avatar: Avatar, outfitPixelUrl: string | null, customFaceUrl: string | null): Promise<string>  // 返回绘制好的 canvas dataURL
};
```

### 3.2 事件订阅
状态变更时，`state.js` 必须派发自定义事件：

```javascript
// 当 outfits 或 avatar 变化时调用
function emitStateChange() {
  window.dispatchEvent(new CustomEvent('app-state-change', { detail: { outfits, avatar } }));
}
```

`main.js` 会监听该事件来执行业务逻辑（如自动重绘，但重绘结果只返回 dataURL，不渲染到屏幕）。

---

## 四、开发A 详细任务（纯逻辑）

负责文件：`canvas.js`, `main.js`

### 4.1 `canvas.js` – 绘图逻辑（无 DOM 操作）

**要求**：提供一个纯函数，接收 avatar 对象、当前穿搭的像素图 URL、自定义脸图 URL，返回一个 `Promise<string>`（dataURL），表示绘制好的完整小人图片。不创建任何 `<canvas>` 标签，而是在函数内部创建一个离屏 canvas 进行绘制。

**函数签名**：

```javascript
/**
 * 绘制像素风格小人
 * @param {Object} avatar - 形象参数
 * @param {string|null} outfitPixelUrl - 当前穿着衣服的像素图 URL，若为 null 则绘制灰色占位衣
 * @param {string|null} customFaceUrl - 用户自定义像素脸 URL，若为 null 则绘制默认脸
 * @returns {Promise<string>} dataURL 格式的图片
 */
async function drawAvatarToDataURL(avatar, outfitPixelUrl, customFaceUrl) { ... }

// 挂载到 window.app
window.app.drawAvatar = drawAvatarToDataURL;
```

**内部绘制步骤**（完全离屏）：
1. 创建 `OffscreenCanvas` 或 `document.createElement('canvas')`（不添加到 body）。
2. 设定画布大小 200x200。
3. 按顺序绘制：
   - 背景（透明）
   - 默认脸部（圆形）或 `customFaceUrl` 图片
   - 五官（简单像素眼、嘴）
   - 发型（根据 `avatar.hairStyle` 绘制不同形状）
   - 眼镜（若 `hasGlasses` 为 true）
   - 身体/衣服：如果 `outfitPixelUrl` 存在，加载图片并绘制到身体区域；否则绘制灰色矩形 + 简单条纹。
4. 返回 `canvas.toDataURL()`。

**注意**：图片加载需异步，使用 `await image.decode()`。函数内部处理错误，若加载失败则绘制后备图案。

### 4.2 `main.js` – 业务编排与对外接口

**职责**：
- 监听 `app-state-change` 事件，自动调用 `drawAvatarToDataURL` 生成最新小人图，并将 dataURL 存储到 `window.app.currentAvatarDataURL`（供后续 UI 使用）。
- 提供高层业务函数，例如：
  - `async function recognizeAndAddOutfit(imageBase64)`：调用 `api.recognizeClothing` → 组装 outfit → 调用 `addOutfit` → 返回新 outfit。
  - `async function generatePixelForOutfit(outfitId)`：调用 `api.imgToPixel` → 更新 outfit。
  - `async function updateAvatarFromPhoto(imageBase64)`：调用 `api.faceToPixel` → 更新 `avatar.customFacePixelUrl`。
  - `async function getCurrentOutfitCompliment()`：获取当前穿搭 tags → 调用 `api.getCompliment` → 返回夸夸语句。
- 暴露这些函数到 `window.app` 上，方便后期 UI 调用。

**示例挂载**：

```javascript
window.app.recognizeAndAddOutfit = recognizeAndAddOutfit;
window.app.generatePixelForOutfit = generatePixelForOutfit;
window.app.updateAvatarFromPhoto = updateAvatarFromPhoto;
window.app.getCurrentOutfitCompliment = getCurrentOutfitCompliment;
```

**注意**：`main.js` 不创建任何按钮或 DOM 元素，只提供逻辑函数。测试时可在控制台调用。

---

## 五、开发B 详细任务（纯逻辑）

负责文件：`state.js`, `api.js`, `mockData.js`

### 5.1 `state.js` – 状态管理

- 定义初始数据（预设 2 套 demo outfits，一个默认 avatar）。
- 实现 `window.app.state` 的 getter（直接返回内部变量）。
- 实现 `addOutfit`, `removeOutfit`, `updateOutfit`, `updateAvatar`，每次修改后调用 `emitStateChange()`。
- 内部存储使用普通对象，无需响应式代理，只需手动派发事件。

**示例代码结构**：

```javascript
let outfits = [ /* 预置数据 */ ];
let avatar = { /* 默认值 */ };

function emitStateChange() { ... }

window.app.state = { get outfits() { return outfits; }, get avatar() { return avatar; } };
window.app.addOutfit = (outfit) => { outfits.push(outfit); emitStateChange(); };
window.app.updateAvatar = (updates) => { Object.assign(avatar, updates); emitStateChange(); };
// ... 其他方法
```

### 5.2 `api.js` – API 调用封装

所有方法返回 Promise，必须包含 `.catch()` 降级到 mock 数据（从 `mockData.js` 引入）。

**要求实现的四个函数**（均挂载到 `window.app.api`）：

```javascript
window.app.api.recognizeClothing = async (imageBase64) => { ... }
window.app.api.imgToPixel = async (imageUrl) => { ... }
window.app.api.faceToPixel = async (imageBase64) => { ... }
window.app.api.getCompliment = async (tags) => { ... }
```

**降级策略**：
- `recognizeClothing` 失败时返回 `{ name: "识别套装", tags: ["上衣","下装"], originalImageUrl: imageBase64 }`
- `imgToPixel` 失败时返回一个通过 canvas 生成的条纹图案 dataURL（纯本地生成）
- `faceToPixel` 失败时返回预设的像素笑脸 base64（硬编码）
- `getCompliment` 失败时从预设数组中随机返回一句夸夸

**跨域处理**：为了演示可调用真实 API，需要处理 CORS。开发B可临时使用 `https://cors-anywhere.herokuapp.com/` 前缀，或提供说明在调试时使用浏览器禁用安全策略。代码中应尝试真实请求，超时 5 秒后降级。

### 5.3 `mockData.js` – 测试数据

导出以下内容（供 `api.js` 降级和 `state.js` 初始化使用）：

```javascript
export const defaultOutfits = [ ... ];   // 两个预置 Outfit 对象
export const defaultAvatar = { ... };
export const mockCompliments = [ "真好看！", "好适合你~", ... ];
export const mockPixelFaceBase64 = "data:image/png;base64,...";  // 一个简单的笑脸像素图
export function generateMockPixelImage(width, height) { ... }   // 生成条纹/格子 canvas dataURL
```

**注意**：因为目前不使用模块化（直接用全局 script 引入），可通过 `window.mockData` 挂载。

---

## 六、集成与测试（无 UI 方式）

### 6.1 合并步骤
1. 开发A 和 开发B 各自完成自己的 `.js` 文件。
2. 创建一个 `test.html`（可选），按顺序引入所有 `.js` 文件。
3. 在浏览器控制台中手动调用函数验证：

```javascript
// 测试状态
window.app.addOutfit({ id: 'test', name: '测试衣', originalImageUrl: '', tags: [], buyLink: '', isPixelGenerated: false, pixelImageUrl: null });
console.log(window.app.state.outfits);

// 测试 API（需要传入有效的 base64 图片）
const base64Image = "data:image/jpeg;base64,..."; // 可从本地文件转换
window.app.api.recognizeClothing(base64Image).then(console.log);

// 测试绘图
const dataURL = await window.app.drawAvatar(window.app.state.avatar, null, null);
console.log(dataURL); // 可以看到 base64 图片

// 测试高层业务函数
await window.app.recognizeAndAddOutfit(base64Image);
await window.app.generatePixelForOutfit('some-id');
await window.app.updateAvatarFromPhoto(base64Image);
const compliment = await window.app.getCurrentOutfitCompliment();
```

### 6.2 注意事项
- 所有异步函数需 `await` 或 `.then`。
- 绘图函数返回的是 dataURL，可在控制台 `new Image().src = dataURL` 查看效果。
- 无需任何页面元素，所有验证通过 console 完成。

---

## 七、时间分配（每人10小时）

| 开发A                                                        | 开发B                                                        |
| ------------------------------------------------------------ | ------------------------------------------------------------ |
| 0-2h: 实现 `canvas.js` 离屏绘制基本框架（默认脸+发型+眼镜）  | 0-2h: 申请 API keys，编写 `api.js` 骨架 + `mockData.js`      |
| 2-5h: 完成衣服图片加载与绘制，支持 `outfitPixelUrl` 和 `customFaceUrl` | 2-5h: 实现 `state.js` + 事件派发，完成 `recognizeClothing` 真实调用与降级 |
| 5-8h: 编写 `main.js` 事件监听、高层业务函数                  | 5-8h: 实现 `imgToPixel`、`faceToPixel` API，处理跨域和超时降级 |
| 8-10h: 集成测试，确保所有函数可被控制台调用并返回正确结果    | 8-10h: 实现 `getCompliment` API，完善降级 mock，联调前自测   |

---

## 八、常见问题

**Q: 绘图时加载图片异步，如何保证返回 dataURL 时已经绘制完成？**  
A: 在 `drawAvatarToDataURL` 内部使用 `Promise.all` 等待所有图片加载（衣服图、自定义脸图），再执行绘制。

**Q: API 跨域怎么处理？**  
A: 开发B 在代码中尝试真实 fetch，若因 CORS 失败则自动降级为 mock。演示时可通过浏览器启动参数 `--disable-web-security` 临时绕过。

**Q: 没有 UI，怎么验证最终效果？**  
A: 在控制台调用 `drawAvatarToDataURL` 得到 dataURL，然后 `const img = new Image(); img.src = dataURL; document.body.appendChild(img);` 即可看到图像（临时验证，最终交付不包含该代码）。

**Q: 两人开发如何保证最终合并无误？**  
A: 严格按照约定的 `window.app` 接口，双方不得额外增加未沟通的属性。合并后使用控制台测试用例验证。

