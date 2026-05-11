import { useEffect, useMemo, useState } from "react";
import { Search, Loader2, Database, FileText, Bell } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/i18n/LanguageProvider";
import { buildIndex, search, mockAnswer, type RagDoc, type RagHit } from "@/utils/ragIndex";

export default function Knowledge() {
  const t = useT();
  const [docs, setDocs] = useState<RagDoc[]>([]);
  const [loadingIdx, setLoadingIdx] = useState(true);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<RagHit[]>([]);
  const [thinking, setThinking] = useState(false);
  const [answer, setAnswer] = useState<string>("");

  useEffect(() => {
    let alive = true;
    buildIndex().then((d) => { if (alive) { setDocs(d); setLoadingIdx(false); } });
    return () => { alive = false; };
  }, []);

  const counts = useMemo(() => ({
    reports: docs.filter((d) => d.kind === "report").length,
    alerts: docs.filter((d) => d.kind === "alert").length,
  }), [docs]);

  const handleAsk = async () => {
    if (!query.trim()) return;
    setThinking(true);
    setAnswer("");
    setHits([]);
    // tiny delay for UX
    await new Promise((r) => setTimeout(r, 350));
    const found = search(docs, query, 4);
    setHits(found);
    setAnswer(mockAnswer(query, found));
    setThinking(false);
  };

  return (
    <DashboardLayout title={t("rag.title")}>
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary flex items-center justify-center">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{t("rag.title")}</h1>
            <p className="text-sm text-muted-foreground">{t("rag.subtitle")}</p>
          </div>
          <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
            {loadingIdx ? <Loader2 className="h-3 w-3 animate-spin" /> : (
              <>
                <Badge variant="outline" className="gap-1"><FileText className="h-3 w-3" />{counts.reports}</Badge>
                <Badge variant="outline" className="gap-1"><Bell className="h-3 w-3" />{counts.alerts}</Badge>
                <span>{t("rag.indexed")}</span>
              </>
            )}
          </div>
        </header>

        <div className="glass-card p-4 flex gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleAsk(); }}
            placeholder={t("rag.placeholder")}
            className="bg-background/40 border-white/10"
          />
          <Button onClick={handleAsk} disabled={thinking || loadingIdx || !query.trim()} className="gap-2">
            {thinking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            {t("rag.ask")}
          </Button>
        </div>

        {thinking && (
          <div className="glass-card p-6 text-sm text-muted-foreground">{t("rag.searching")}</div>
        )}

        {!thinking && answer && (
          <div className="glass-card p-6 space-y-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-primary font-semibold mb-2">{t("rag.answerLabel")}</p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{answer}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">{t("rag.sources")}</p>
              <ol className="space-y-2">
                {hits.map((h, i) => (
                  <li key={h.doc.id} className="rounded-lg border border-white/10 bg-background/30 p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-[10px]">[{i + 1}] {h.doc.kind}</Badge>
                      <span className="text-sm font-semibold">{h.doc.title}</span>
                      <span className="ml-auto text-[10px] text-muted-foreground">score {h.score.toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-3">{h.snippet}</p>
                    {h.doc.meta && <p className="text-[10px] text-muted-foreground mt-1">{h.doc.meta}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {!thinking && !answer && hits.length === 0 && query && (
          <div className="glass-card p-6 text-sm text-muted-foreground">{t("rag.noResults")}</div>
        )}
      </div>
    </DashboardLayout>
  );
}
