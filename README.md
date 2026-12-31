# SummarizeAI

A purpose-built AI text summarizer built with **Next.js**, **React**, and the **Gemini API**. Paste articles, notes, or other long-form text to stream a concise summary directly to the browser.

## Features

- **Focused workflow:** Dedicated paste-text and summary-output interface (not a generic chatbot).
- **Streaming responses:** Summaries stream to the browser in real time.
- **Secure API handling:** Gemini API calls run server-side so your API key is never exposed in browser code.
- **Input validation:** Enforces non-empty input and a 20,000-character limit on both client and server.
- **Clear UI states:** Visible loading, error, and empty states.
- **Convenient & responsive:** One-click copy summary button and responsive layout.

## Requirements

- **Node.js** `20.9` or newer
- A **Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

## Getting Started (Local Setup)

> The commands below are for **Windows PowerShell**. On macOS/Linux, use `cp .env.example .env.local` in step 3.

1. Extract the project ZIP and open the `summarizeai` folder in VS Code.

2. Install dependencies:
   ```powershell
   npm install
   ```

3. Create your local environment file:
   ```powershell
   Copy-Item .env.example .env.local
   ```

4. Open `.env.local` and set your API key:
   ```env
   GEMINI_API_KEY=your_real_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```

5. Start the development server:
   ```powershell
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) and test with a paragraph or article.

> **Security Note:** Never commit `.env.local` or share your API key. It is already excluded via `.gitignore`.

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Yes | — | Your Gemini API key from Google AI Studio. |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | The Gemini model used for summarization. |

## Deploy to Vercel

1. Push the extracted project folder to a new GitHub repository.
2. Sign in at [Vercel](https://vercel.com) and select **Add New → Project**.
3. Import your GitHub repository and keep the auto-detected **Next.js** settings.
4. Before deploying, go to **Project Settings → Environment Variables** and add:
   - `GEMINI_API_KEY` — your Gemini API key
   - `GEMINI_MODEL` — `gemini-2.5-flash` *(optional; this is the default)*
5. Click **Deploy** and open the generated `https://....vercel.app` URL.
6. Verify the live app with:
   - Valid text (confirm the summary streams into the output panel)
   - Empty input
   - Long input (over 20,000 characters)

> If you update environment variables after deployment, trigger a **redeploy** for the changes to take effect.

## API Reference

### `POST /api/summarize`

Generates a streamed summary for the provided text.

**Request Body**

```json
{
  "text": "Text to summarize..."
}
```

**Success Response**

- **Content-Type:** `text/plain` (streaming response)

**Error Responses**

Returns a JSON object with an error message and one of the following HTTP status codes:

`400` · `413` · `429` · `502` · `503` · `500`

## AI Usage Declaration

This project integrates the Gemini API via a server-side Next.js API route. If you used an AI assistant to help generate or understand this code, select the honest AI-assisted declaration when submitting the task, and ensure you can explain the frontend flow, server route, environment variables, validation logic, and streaming implementation.
