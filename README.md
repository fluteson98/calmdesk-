# CalmDesk (MVP)

A tiny web app for skincare DTC brands: paste a customer complaint and get 3 calm, strict replies.

## Requirements
- Node.js 18+
- An OpenAI API key

## Setup

```bash
cd server
npm install
```

Create `server/.env`:

```bash
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4o-mini
PORT=3000
```

## Run

```bash
cd server
node index.js
```

Open: http://localhost:3000

## Notes
- The API key stays server-side in `server/.env`.
- Frontend is plain HTML in `public/`.
