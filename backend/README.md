# StyleCapture Backend

## What it adds

- `POST /api/outfits/enrich`
  - input: `imageBase64` or `imageUrl`
  - output: screenshot-based outfit description and related product links
- `POST /api/chat`
  - OpenAI-compatible proxy for compliment and bestie chat
- `POST /api/pixel-avatar`
  - OpenAI-compatible image proxy for pixel avatar generation, with Replicate compatibility
- `GET /healthz`
  - quick config check

## Start

1. Fill the root `.env` with the keys you actually want to use. For OpenAI-compatible image generation, set `OPENAI_IMAGE_API_KEY`, `OPENAI_IMAGE_BASE_URL`, `OPENAI_IMAGE_MODEL`, and `OPENAI_IMAGE_SIZE`.
2. Run `npm install`
3. Prefer `npm start` to run the unified root server
4. `npm run start:backend` is optional if you want only the backend module

The browser layer already defaults to `http://127.0.0.1:8787`, so `数字衣橱.html` can call the backend directly after the root server starts.
