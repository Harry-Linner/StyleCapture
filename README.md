# StyleCapture

## MVP 启动方法

- 后端可视化测试台：直接打开 `test.html`
- 前端原型预览：直接打开 `数字衣橱.html`
- 逻辑单测：`node --test tests/app.test.js`

如果浏览器直接打开受限，可以先起一个静态服务器再访问对应 HTML，例如：

```bash
python -m http.server 8000
```

## 可测试点

### 后端逻辑

- 初始状态是否正确加载 2 套默认穿搭和默认 `avatarAttributes`
- `updateAvatarAttributes` 后，`getAvatarPrompt()` 是否同步变化
- `addOutfit` / `removeOutfit` / `updateOutfit` 是否会刷新状态并派发 `app-state-change`
- `recognizeAndAddOutfit()` 是否能识别并新增穿搭
- `generatePixelAvatarForOutfit()` 是否会回填 `pixelAvatarUrl` 和 `isGenerated`
- `getCurrentOutfitCompliment()` 是否能返回当前穿搭夸夸

### 后端可视化页

- 穿搭列表、当前选中项、状态快照是否实时刷新
- 原图 / 像素图预览是否展示
- 事件时间线是否记录状态变化
- 一键流程是否能串起识别、生成、夸夸

### 前端原型

- 欢迎页、形象创建页、首页、详情页、AI 聊天页、衣橱页、个人页是否能切换
- 底部 Tab、返回、收藏、筛选等交互是否可点
- `avatarConfig` 是否能同步影响首页和个人页头像展示
