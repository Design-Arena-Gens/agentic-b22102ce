"use client";
import { useState } from "react";

type GenerateInput = {
  niche: string;
  targetDuration: number;
  style: string;
  persona: string;
};

type GenerateResponse = {
  idea: string;
  altIdeas: string[];
  research: { topic: string; summary: string; keyFacts: string[]; sources: { title: string; url: string }[] };
  outline: string[];
  script: string;
  captionsSrt: string;
  thumbnailSvg: string;
  assetsZipBase64: string;
};

export default function Home() {
  const [form, setForm] = useState<GenerateInput>({ niche: "AI tools", targetDuration: 180, style: "faceless listicle", persona: "curious creator" });
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<GenerateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onGenerate() {
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (!res.ok) throw new Error(await res.text());
      const json = (await res.json()) as GenerateResponse;
      setData(json);
    } catch (e: any) {
      setError(e.message || "Failed");
    } finally {
      setLoading(false);
    }
  }

  function downloadZip() {
    if (!data) return;
    const a = document.createElement("a");
    a.href = "data:application/zip;base64," + data.assetsZipBase64;
    a.download = "youtube_automation_bundle.zip";
    a.click();
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: 8 }}>Agentic YouTube Automation</h1>
      <div style={{ opacity: 0.85, marginBottom: 18 }}>One click: research ? ideas ? script ? captions ? assets ? ZIP</div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="grid grid-2">
          <div>
            <label className="label">Niche / Topic</label>
            <input className="input" value={form.niche} onChange={(e) => setForm({ ...form, niche: e.target.value })} placeholder="e.g., AI tools for productivity" />
          </div>
          <div>
            <label className="label">Target Duration (seconds)</label>
            <input className="input" type="number" value={form.targetDuration} onChange={(e) => setForm({ ...form, targetDuration: Number(e.target.value) })} />
          </div>
          <div>
            <label className="label">Style</label>
            <select className="select" value={form.style} onChange={(e) => setForm({ ...form, style: e.target.value })}>
              <option>faceless listicle</option>
              <option>story-driven explainer</option>
              <option>news commentary</option>
              <option>tutorial</option>
            </select>
          </div>
          <div>
            <label className="label">Persona</label>
            <input className="input" value={form.persona} onChange={(e) => setForm({ ...form, persona: e.target.value })} placeholder="e.g., curious creator, expert analyst" />
          </div>
        </div>
        <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
          <button className="button" onClick={onGenerate} disabled={loading}>
            {loading ? "Generating..." : "Generate All"}
          </button>
          {data && (
            <button className="button" onClick={downloadZip}>
              Download ZIP
            </button>
          )}
        </div>
        {error && <div style={{ color: '#ff6b6b', marginTop: 12 }}>{error}</div>}
      </div>

      {data && (
        <div className="grid" style={{ gap: 24 }}>
          <div className="card">
            <div className="badge">Top Idea</div>
            <h2 style={{ marginTop: 8 }}>{data.idea}</h2>
            <div style={{ marginTop: 8 }}>
              <span className="badge">Alternatives</span>
              <ul>
                {data.altIdeas.map((x, i) => (
                  <li key={i} style={{ marginTop: 6 }}>{x}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card">
            <div className="badge">Research Summary</div>
            <p style={{ marginTop: 8 }}>{data.research.summary}</p>
            <div style={{ marginTop: 8 }} className="grid grid-2">
              <div>
                <div className="badge">Key Facts</div>
                <ul>
                  {data.research.keyFacts.map((f, i) => (
                    <li key={i} style={{ marginTop: 6 }}>? {f}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="badge">Sources</div>
                <ul>
                  {data.research.sources.map((s, i) => (
                    <li key={i} style={{ marginTop: 6 }}>
                      <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="badge">Outline</div>
            <ol style={{ marginTop: 8 }}>
              {data.outline.map((f, i) => (
                <li key={i} style={{ marginTop: 6 }}>{f}</li>
              ))}
            </ol>
          </div>

          <div className="card">
            <div className="badge">Script</div>
            <div className="code" style={{ marginTop: 8 }}>{data.script}</div>
          </div>

          <div className="card">
            <div className="badge">Captions (.srt)</div>
            <div className="code" style={{ marginTop: 8 }}>{data.captionsSrt}</div>
          </div>

          <div className="card">
            <div className="badge">Thumbnail Preview (SVG)</div>
            <div style={{ marginTop: 12, background: '#070a18', border: '1px solid #1b2250', borderRadius: 12, padding: 12 }}>
              <div dangerouslySetInnerHTML={{ __html: data.thumbnailSvg }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
