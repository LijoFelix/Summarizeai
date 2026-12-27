# SummarizeAI

A purpose-built AI text summarizer built with Next.js, React, and the Gemini API. It accepts articles, notes, and other long text, then streams a concise summary to the browser.

## Features

- Purpose-built paste-text / summary-output workflow (not a generic chatbot)
- Streaming AI output
- Server-side Gemini API call; API key is never included in browser code
- Empty-input and 20,000-character validation on both client and server
- Visible loading, API error, and empty states
- Copy summary action and responsive layout

## Requirements

- Node.js 20.9 or newer
- A Gemini API key from Google AI Studio

## Run locally (Windows PowerShell)

1. Extract the project ZIP and open the `summarizeai` folder in VS Code.
2. Install dependencies:

   ```powershell
   npm install
   ```

3. Create a local environment file:

   ```powershell
   Copy-Item .env.example .env.local
   ```

4. Open `.env.local` and replace the placeholder with your key:

   ```env
   GEMINI_API_KEY=your_real_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```

5. Start the app:

   ```powershell
   npm run dev
   ```

6. Open http://localhost:3000 and test with a paragraph or article.

Never commit `.env.local` or share your API key. The `.gitignore` file excludes it.

## Deploy to Vercel

1. Push the extracted project folder to a new **public GitHub repository**.
2. Sign in at https://vercel.com and choose **Add New → Project**.
3. Import your GitHub repository and keep the detected Next.js settings.
4. Before deploying, add these Environment Variables in Vercel Project Settings → Environment Variables:
   - `GEMINI_API_KEY` = your Gemini API key
   - `GEMINI_MODEL` = `gemini-2.5-flash` (optional; this is the default)
5. Deploy. Open the generated `https://....vercel.app` URL.
6. Test the live app with valid text, empty input, and a long input. Confirm that a summary streams into the output panel.

If you change environment variables after deployment, redeploy for the changes to take effect.

## API

`POST /api/summarize`

Request:

```json
{ "text": "Text to summarize..." }
```

Success: `text/plain` streaming response.

Errors: JSON with an `error` message and an appropriate HTTP status (`400`, `413`, `429`, `502`, `503`, or `500`).

## AI usage

This project uses the Gemini API from a server-side Next.js route. If you used an AI assistant to help generate or understand this code, select the honest AI-assisted declaration when submitting the task. Make sure you can explain the frontend flow, server route, environment variable, validation, and streaming implementation.
