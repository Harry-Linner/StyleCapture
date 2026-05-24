# StyleCapture

## 启动

- 业务层测试：`node --test tests/app.test.js`
- 启动全部服务：`npm start`
- 原型页：`数字衣橱.html`
- 健康检查：`http://127.0.0.1:8787/healthz`

## AI 闺蜜

`AI 闺蜜` 现在通过 `window.app.chatWithBestie(...)` 调用后端 `/api/chat`，后端再转发到 DeepSeek 官方接口。

当前默认配置：

```env
DASHSCOPE_API_KEY=你的_bailian_api_key
LLM_API_KEY=你的_deepseek_api_key
LLM_API_URL=https://api.deepseek.com/chat/completions
LLM_MODEL=deepseek-v4-pro

# 生图接口（OpenAI 兼容中转）
OPENAI_IMAGE_API_KEY=你的_openai_next_key
OPENAI_IMAGE_BASE_URL=https://api.openai-next.com
OPENAI_IMAGE_MODEL=dall-e-2
OPENAI_IMAGE_SIZE=256x256
```

## 其他后端能力

- `POST /api/outfits/enrich`
  - 截图 / 图片转穿搭特征描述和电商搜索链接
- `POST /api/chat`
  - AI 闺蜜 / 夸夸聊天代理
- `POST /api/pixel-avatar`
  - 像素小人生成代理，优先支持 OpenAI 兼容生图接口，也兼容 Replicate

## 备注

- `.env` 已支持本地读取
- 现在只需要启动根目录 `server.js`
- `npm start` 会统一提供静态页面、AI 闺蜜代理、识图 enrich、像素生成、日志接口
- 商品链接现在根据百炼输出的 `searchQuery` 自动生成淘宝 / 1688 / 京东搜索链接
- 不填 key 时，前端仍可运行；非预置聊天会提示本地 AI 链路未连通，不再退回模板文案

## 日志排查

- 统一日志文件：`logs/app.log`
- 浏览器错误、上传识别流程、后端接口、百炼调用、像素生成、未捕获异常，都会写入这里
- 日志查询接口：
  - `GET /api/debug/logs?limit=200`
  - `DELETE /api/debug/logs`
- 每次接口请求都会带 `traceId`
- 当前端上传失败时，把报错时间、操作步骤或返回里的 `traceId` 发给我，我可以直接按日志定位
