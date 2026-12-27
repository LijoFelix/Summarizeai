 "use client";

import { useMemo, useState } from "react";

const MAX_LENGTH = 20000;

export default function Home() {
  const [input, setInput] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const remaining = useMemo(() => MAX_LENGTH - input.length, [input.length]);

  async function handleSummarize() {
    setError("");
    setSummary("");
    if (!input.trim()) {
      setError("Please paste some text before generating a summary.");
      return;
    }
    if (input.length > MAX_LENGTH) {
      setError(`Your text is too long. Please keep it under ${MAX_LENGTH.toLocaleString()} characters.`);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input })
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      if (!response.body) throw new Error("Your browser could not read the response. Please try again.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        setSummary(current => current + decoder.decode(value, { stream: true }));
      }
      const finalChunk = decoder.decode();
      if (finalChunk) setSummary(current => current + finalChunk);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to generate a summary.");
    } finally {
      setLoading(false);
    }
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      setError("Clipboard access was blocked. Please select and copy the summary manually.");
    }
  }

  function clearAll() {
    setInput("");
    setSummary("");
    setError("");
  }

  return (
    <main className="page-shell">
      <nav className="topbar">
        <a className="brand" href="#"><span className="brand-mark">S</span> Summarize<span>AI</span></a>
        <span className="top-pill"><i /> AI-powered writing tool</span>
      </nav>

      <section className="hero">
        <div className="eyebrow"><span>✦</span> LESS READING, MORE UNDERSTANDING</div>
        <h1>Make long text<br /><em>simple and clear.</em></h1>
        <p className="hero-copy">Turn lengthy articles, notes, and documents into concise summaries in seconds.</p>
      </section>

      <section className="workspace" aria-label="Text summarizer">
        <div className="panel input-panel">
          <div className="panel-heading">
            <div><span className="step">01</span><h2>Your text</h2></div>
            <span className="hint">Paste or type below</span>
          </div>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Paste an article, class notes, meeting minutes, or any long text here..."
            maxLength={MAX_LENGTH + 500}
            aria-label="Text to summarize"
          />
          <div className="input-footer">
            <span className={remaining < 0 ? "count danger" : "count"}>{input.length.toLocaleString()} / {MAX_LENGTH.toLocaleString()} characters</span>
            <button className="text-button" onClick={clearAll} disabled={loading && !input}>Clear all</button>
          </div>
          <button className="primary-button" onClick={handleSummarize} disabled={loading}>
            {loading ? <><span className="spinner" /> Summarizing...</> : <>Generate summary <span>→</span></>}
          </button>
          <p className="privacy-note"><span>🔒</span> Your text is sent securely to the AI service for processing.</p>
        </div>

        <div className="panel output-panel">
          <div className="panel-heading">
            <div><span className="step">02</span><h2>Your summary</h2></div>
            {summary && <button className="copy-button" onClick={copySummary}>▢ Copy</button>}
          </div>
          <div className={`result-area ${!summary ? "empty" : ""}`} aria-live="polite">
            {summary ? <p className="summary-text">{summary}</p> : loading ? (
              <div className="waiting"><span className="large-spinner" /><strong>Creating your summary</strong><span>Reading your text and finding the key points...</span></div>
            ) : (
              <div className="placeholder">
                <div className="document-icon">✧</div>
                <strong>Your summary will appear here</strong>
                <span>Paste your text and select “Generate summary” to get started.</span>
              </div>
            )}
          </div>
          {error && <div className="error-message" role="alert">⚠ {error}</div>}
          {summary && <div className="result-footer"><span>✦ Generated with AI</span><span>{summary.trim().split(/\s+/).filter(Boolean).length} words</span></div>}
        </div>
      </section>

      <section className="how-section">
        <h3>Simple by design</h3>
        <div className="how-grid">
          <div><b>01</b><strong>Paste your text</strong><span>Add the article, notes, or content you want to shorten.</span></div>
          <div><b>02</b><strong>Let AI work</strong><span>Our AI identifies the main ideas and important details.</span></div>
          <div><b>03</b><strong>Use your summary</strong><span>Read, copy, and use a clearer version of your content.</span></div>
        </div>
      </section>
      <footer>SummarizeAI <span>·</span> Built to make information easier to understand.</footer>
    </main>
  );
}
