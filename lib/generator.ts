import type { Research } from "@lib/research";

export type GenerateParams = {
  niche: string;
  targetDuration: number;
  style: string;
  persona: string;
};

async function maybeOpenAIGenerate(prompt: string): Promise<string | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are an expert YouTube producer. Be concise, punchy, and viral-oriented." },
          { role: "user", content: prompt },
        ],
        temperature: 0.8,
        max_tokens: 1000,
      }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const text: string | undefined = json.choices?.[0]?.message?.content;
    return text ?? null;
  } catch {
    return null;
  }
}

export function generateIdeas(params: GenerateParams, research: Research): { idea: string; altIdeas: string[] } {
  const base = params.niche || research.topic;
  const style = params.style;
  const patterns = [
    `Top 7 ${base} you need in ${new Date().getFullYear()}`,
    `${base} myths that waste your time (and what to do instead)`,
    `I tried ${base} tools for 30 days ? here's what happened`,
    `Beginner to Pro: Master ${base} in 10 minutes`,
    `${base} that will change how you work forever`,
  ];
  const idea = patterns[0];
  const altIdeas = patterns.slice(1, 4).map((x) => `${x} ? ${style}`);
  return { idea, altIdeas };
}

export function buildOutline(params: GenerateParams, research: Research, idea: string): string[] {
  const beats = [
    "Hook: bold claim tied to viewer's pain",
    "Big promise + quick credibility",
    "Roadmap of what's coming",
    "Beat 1: Key concept with example",
    "Beat 2: Tool/Tip with result",
    "Beat 3: Common mistake and fix",
    "Beat 4: Quick wins (stacked)",
    "CTA: like, comment keyword, subscribe",
  ];
  return [
    `${idea} ? ${params.style} for a ${params.persona}`,
    ...beats,
  ];
}

export async function writeScript(params: GenerateParams, research: Research, outline: string[]): Promise<string> {
  const desiredSeconds = Math.max(45, Math.min(600, params.targetDuration));
  const approxWords = Math.round(desiredSeconds * 2.5); // rough words/sec
  const prompt = `Write a viral YouTube script (no scene directions), ${approxWords} words, ${params.style} style, for a ${params.persona}.\n\nTopic: ${research.topic}\nSummary: ${research.summary}\nKey facts: ${research.keyFacts.join(" | ")}\nOutline: ${outline.join(" -> ")}\nTone: high-energy, crisp, concrete examples, numbers, no fluff.\nCTA near the end.`;

  const ai = await maybeOpenAIGenerate(prompt);
  if (ai) return ai.trim();

  // Fallback heuristic script
  const intro = `You won't believe how fast you can level up with ${params.niche}. Here's the playbook.`;
  const bullets = research.keyFacts.slice(0, 5).map((f, i) => `Tip ${i + 1}: ${f}`);
  const outro = `Drop a comment with the word \"${params.niche.split(" ")[0]}\" if you want part two. Like and subscribe for more.`;
  const body = [intro, ...bullets, outro].join("\n\n");
  return body;
}

export function generateSrtFromScript(script: string): string {
  // naive SRT chunking by sentences of ~10s each
  const sentences = script.split(/(?<=[.!?])\s+/).filter(Boolean);
  let t = 0;
  const toTimestamp = (s: number) => {
    const hh = String(Math.floor(s / 3600)).padStart(2, "0");
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const ss = String(Math.floor(s % 60)).padStart(2, "0");
    return `${hh}:${mm}:${ss},000`;
  };
  const chunks: string[] = [];
  sentences.forEach((sent, idx) => {
    const start = toTimestamp(t);
    t += 5 + Math.min(7, Math.floor(sent.length / 15));
    const end = toTimestamp(t);
    chunks.push(`${idx + 1}\n${start} --> ${end}\n${sent}\n`);
  });
  return chunks.join("\n");
}
