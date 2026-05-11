// Lightweight in-memory RAG: TF-style keyword scoring with citations.
import { supabase } from "@/integrations/supabase/client";
import { alerts as mockAlerts } from "@/data/mockData";

export type RagDoc = {
  id: string;
  kind: "report" | "alert";
  title: string;
  body: string;
  meta?: string; // e.g. location/date
};

export type RagHit = { doc: RagDoc; score: number; snippet: string };

const STOP = new Set([
  "the","a","an","and","or","of","to","in","on","for","is","are","was","were",
  "this","that","with","at","by","be","as","it","from","i","you","we","they",
  "what","which","how","why","when","where","do","does","did"
]);

function tokenize(s: string): string[] {
  return (s || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w));
}

export async function buildIndex(): Promise<RagDoc[]> {
  const docs: RagDoc[] = [];

  // Reports from DB
  try {
    const { data } = await (supabase as any)
      .from("reports")
      .select("id,title,description,category,location,priority,ai_response,created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    (data || []).forEach((r: any) => {
      docs.push({
        id: `report:${r.id}`,
        kind: "report",
        title: r.title,
        body: `${r.description || ""} ${r.ai_response || ""} ${r.category || ""} ${r.priority || ""}`,
        meta: `${r.location || ""} · ${new Date(r.created_at).toLocaleDateString()}`,
      });
    });
  } catch { /* ignore — fall through to alerts only */ }

  // Alerts (mock)
  mockAlerts.forEach((a) => {
    docs.push({
      id: `alert:${a.id}`,
      kind: "alert",
      title: a.title,
      body: `${a.message} ${a.type} ${a.severity}`,
      meta: a.time,
    });
  });

  return docs;
}

export function search(docs: RagDoc[], query: string, k = 4): RagHit[] {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return [];
  const qSet = new Set(qTokens);

  const hits = docs.map((doc) => {
    const text = `${doc.title} ${doc.body}`.toLowerCase();
    const tokens = tokenize(text);
    let overlap = 0;
    tokens.forEach((tok) => { if (qSet.has(tok)) overlap += 1; });
    // boost on title match
    const titleHit = qTokens.some((q) => doc.title.toLowerCase().includes(q)) ? 2 : 0;
    const score = overlap / Math.sqrt(tokens.length || 1) + titleHit;
    // build snippet around first matching token
    let snippet = doc.body.slice(0, 160);
    for (const q of qTokens) {
      const idx = doc.body.toLowerCase().indexOf(q);
      if (idx >= 0) {
        const start = Math.max(0, idx - 60);
        snippet = (start > 0 ? "…" : "") + doc.body.slice(start, start + 200) + (start + 200 < doc.body.length ? "…" : "");
        break;
      }
    }
    return { doc, score, snippet };
  });

  return hits.filter((h) => h.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
}

export function mockAnswer(query: string, hits: RagHit[]): string {
  if (hits.length === 0) return "";
  const lead = hits[0];
  const others = hits.slice(1, 3).map((h) => h.doc.title).filter(Boolean);
  const summary = lead.snippet.replace(/\s+/g, " ").trim();
  let out = `Based on your indexed knowledge base, the most relevant ${lead.doc.kind} is **${lead.doc.title}** [1]. ${summary}`;
  if (others.length) {
    out += ` Related items: ${others.map((t, i) => `${t} [${i + 2}]`).join(", ")}.`;
  }
  out += `\n\n_Answer composed from ${hits.length} retrieved snippet(s) — no external LLM call._`;
  return out;
}
