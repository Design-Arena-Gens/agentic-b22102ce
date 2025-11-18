export type Source = { title: string; url: string };
export type Research = { topic: string; summary: string; keyFacts: string[]; sources: Source[] };

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { "accept": "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json() as Promise<T>;
}

export async function researchTopic(topic: string): Promise<Research> {
  const q = encodeURIComponent(topic);
  // Wikipedia search + summary (no API key required)
  type SearchRes = { pages: { title: string; description?: string; content_urls?: { desktop?: { page?: string } } }[] };
  const search = await fetchJson<SearchRes>(`https://en.wikipedia.org/api/rest_v1/page/related/${q}`)
    .catch(() => ({ pages: [] as any[] } as SearchRes));

  type SummaryRes = { title: string; extract: string; content_urls?: { desktop?: { page?: string } } };
  const summary = await fetchJson<SummaryRes>(`https://en.wikipedia.org/api/rest_v1/page/summary/${q}`)
    .catch(() => ({ title: topic, extract: `Overview for ${topic}`, content_urls: {} } as SummaryRes));

  const sources: Source[] = [];
  if (summary.content_urls?.desktop?.page) sources.push({ title: summary.title, url: summary.content_urls.desktop.page });
  for (const p of (search.pages ?? []).slice(0, 5)) {
    const url = p.content_urls?.desktop?.page;
    if (url) sources.push({ title: p.title, url });
  }

  // Create key facts from the summary text heuristically
  const sentences = summary.extract.split(/(?<=[.!?])\s+/).filter(Boolean);
  const keyFacts = sentences.slice(0, 6);

  return {
    topic: summary.title || topic,
    summary: summary.extract || `Overview and highlights for ${topic}.`,
    keyFacts,
    sources,
  };
}
