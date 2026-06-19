# InkVision AI

Ultra-modern cyberpunk React frontend with a Next.js API backend for AI tattoo generation.

## Stack

- Next.js 15 (App Router)
- React 19 + TypeScript
- Tailwind CSS v4

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## API

### `POST /api/generate-tattoo`

Request body:

```json
{
  "story": "My personal story...",
  "style": "Minimalist",
  "placement": "Forearm"
}
```

Response:

```json
{
  "message": "Tattoo design generated successfully.",
  "imageUrl": "https://images.unsplash.com/photo-1562962230-16e4623d36e6?w=800",
  "prompt": "..."
}
```

## Architecture

- `src/app/api/generate-tattoo/route.ts` — API route handler
- `src/lib/tattoo/prompts.ts` — LLM system prompt & user message builder
- `src/lib/tattoo/callLLMForVisualPrompt.ts` — Placeholder for OpenAI integration
- `src/lib/tattoo/callImageGenerationAPI.ts` — Placeholder for Replicate/DALL-E integration
- `src/api/generateTattoo.ts` — Frontend fetch client

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run start` — Start production server
