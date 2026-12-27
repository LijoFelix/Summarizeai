export const runtime = "nodejs";

const MAX_LENGTH = 20000;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const text = typeof body?.text === "string" ? body.text : "";

    if (!text.trim()) {
      return Response.json({ error: "Please provide some text to summarize." }, { status: 400 });
    }
    if (text.length > MAX_LENGTH) {
      return Response.json({ error: `Text must be ${MAX_LENGTH.toLocaleString()} characters or fewer.` }, { status: 413 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json({ error: "The AI service is not configured yet. Add GEMINI_API_KEY to your deployment environment variables." }, { status: 503 });
    }

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: `Summarize the following text clearly and accurately. Use a short title, a concise paragraph, and 3–5 bullet points for the key takeaways. Do not add facts that are not in the source text.\n\nTEXT:\n${text}` }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 1200 }
        }),
        cache: "no-store"
      }
    );

    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => "");
      console.error("Gemini API error:", upstream.status, detail.slice(0, 500));
      return Response.json(
        { error: upstream.status === 429 ? "The AI service is busy. Please wait a moment and try again." : "The AI service could not complete your request. Check your API key and model settings." },
        { status: upstream.status === 429 ? 429 : 502 }
      );
    }
    if (!upstream.body) {
      return Response.json({ error: "The AI service returned an empty response." }, { status: 502 });
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const reader = upstream.body!.getReader();
        let buffer = "";
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";
            for (const line of lines) {
              if (!line.startsWith("data:")) continue;
              const payload = line.slice(5).trim();
              if (!payload || payload === "[DONE]") continue;
              try {
                const parsed = JSON.parse(payload);
                const chunk = parsed.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("") || "";
                if (chunk) controller.enqueue(encoder.encode(chunk));
              } catch {
                // Ignore incomplete or non-JSON SSE events; the next event is processed normally.
              }
            }
          }
          if (buffer.startsWith("data:")) {
            const payload = buffer.slice(5).trim();
            if (payload && payload !== "[DONE]") {
              try {
                const parsed = JSON.parse(payload);
                const chunk = parsed.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("") || "";
                if (chunk) controller.enqueue(encoder.encode(chunk));
              } catch { /* Ignore a malformed final event. */ }
            }
          }
          controller.close();
        } catch (error) {
          console.error("Streaming error:", error);
          controller.error(error);
        } finally {
          reader.releaseLock();
        }
      }
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (error) {
    console.error("Summarize route error:", error);
    return Response.json({ error: "Unexpected server error. Please try again." }, { status: 500 });
  }
}
