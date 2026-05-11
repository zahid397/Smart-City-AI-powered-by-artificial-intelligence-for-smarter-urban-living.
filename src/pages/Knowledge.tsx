import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Loader2, Database, FileText, Bell, ChevronDown, ChevronRight } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/i18n/LanguageProvider";
import { buildIndex, search, mockAnswer, type RagDoc, type RagHit } from "@/utils/ragIndex";
import { cn } from "@/lib/utils";

export default function Knowledge() {
  const t = useT();
  const [docs, setDocs] = useState<RagDoc[]>([]);
  const [loadingIdx, setLoadingIdx] = useState(true);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<RagHit[]>([]);
  const [thinking, setThinking] = useState(false);
  const [answer, setAnswer] = useState<string>("");
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [activeCitation, setActiveCitation] = useState<number | null>(null);
  const refs = useRef<Record<number, HTMLLIElement | null>>({});

  useEffect(() => {
    let alive = true;
    buildIndex().then((d) => { if (alive) { setDocs(d); setLoadingIdx(false); } });
    return () => { alive = false; };
  }, []);

  const counts = useMemo(() => ({
    reports: docs.filter((d) => d.kind === "report").length,
    alerts: docs.filter((d) => d.kind === "alert").length,
  }), [docs]);

  // Which citation numbers are actually referenced in the answer text
  const referencedNums = useMemo(() => {
    const set = new Set<number>();
    const re = /\[(\d+)\]/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(answer)) !== null) set.add(parseInt(m[1], 10));
    return Array.from(set).sort((a, b) => a - b);
  }, [answer]);

  const handleAsk = async () => {
    if (!query.trim()) return;
    setThinking(true);
    setAnswer("");
    setHits([]);
    setExpanded({});
    setActiveCitation(null);
    await new Promise((r) => setTimeout(r, 350));
    const found = search(docs, query, 4);
    setHits(found);
    setAnswer(mockAnswer(query, found));
    setThinking(false);
  };

  const jumpToCitation = (n: number) => {
    setExpanded((p) => ({ ...p, [n]: true }));
    setActiveCitation(n);
    requestAnimationFrame(() => {
      refs.current[n]?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    window.setTimeout(() => setActiveCitation(null), 1600);
  };

  // Render answer with clickable [n] tokens
  const renderAnswer = (text: string) => {
    const parts = text.split(/(\[\d+\])/g);
    return parts.map((p, i) => {
      const m = p.match(/^\[(\d+)\]$/);
      if (m) {
        const n = parseInt(m[1], 10);
        return (
          <button
            key={i}
            onClick={() => jumpToCitation(n)}
            className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 mx-0.5 rounded bg-primary/15 text-primary text-[10px] font-bold hover:bg-primary/25 transition-colors align-baseline"
            aria-label={`Citation ${n}`}
          >
            {n}
          </button>
        );
      }
      // bold **text**
      const segs = p.split(/(\*\*[^*]+\*\*)/g);
      return segs.map((s, j) => {
        const b = s.match(/^\*\*([^*]+)\*\*$/);
        return b ? <strong key={`${i}-${j}`}>{b[1]}</strong> : <span key={`${i}-${j}`}>{s}</span>;
      });
    });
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
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{renderAnswer(answer)}</p>
            </div>

            {/* References used */}
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">{t("rag.references")}</p>
              {referencedNums.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">{t("rag.noCitations")}</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {referencedNums.map((n) => {
                    const h = hits[n - 1];
                    if (!h) return null;
                    return (
                      <button
                        key={n}
                        onClick={() => jumpToCitation(n)}
                        className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-background/40 hover:bg-primary/10 hover:border-primary/40 px-2.5 py-1 transition-colors"
                      >
                        <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-primary/20 text-primary text-[10px] font-bold">{n}</span>
                        <span className="text-xs max-w-[200px] truncate">{h.doc.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Citations panel */}
        {!thinking && hits.length > 0 && (
          <div className="glass-card p-6 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{t("rag.citations")}</p>
              <span className="text-[10px] text-muted-foreground">{hits.length}</span>
            </div>
            <ol className="space-y-2">
              {hits.map((h, i) => {
                const n = i + 1;
                const isOpen = !!expanded[n];
                const isActive = activeCitation === n;
                return (
                  <li
                    key={h.doc.id}
                    ref={(el) => { refs.current[n] = el; }}
                    className={cn(
                      "rounded-lg border bg-background/30 transition-all",
                      isActive ? "border-primary/60 ring-2 ring-primary/30" : "border-white/10",
                    )}
                  >
                    <button
                      onClick={() => setExpanded((p) => ({ ...p, [n]: !p[n] }))}
                      className="w-full flex items-center gap-2 p-3 text-left hover:bg-white/5 rounded-lg"
                      aria-expanded={isOpen}
                    >
                      {isOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                      <Badge variant="outline" className="text-[10px]">[{n}] {h.doc.kind}</Badge>
                      <span className="text-sm font-semibold flex-1 truncate">{h.doc.title}</span>
                      <span className="text-[10px] text-muted-foreground shrink-0">score {h.score.toFixed(2)}</span>
                    </button>
                    {!isOpen && (
                      <p className="px-3 pb-3 -mt-1 text-xs text-muted-foreground line-clamp-2">{h.snippet}</p>
                    )}
                    {isOpen && (
                      <div className="px-3 pb-3 space-y-2 border-t border-white/5 pt-3">
                        <p className="text-xs leading-relaxed whitespace-pre-wrap">{h.doc.body}</p>
                        {h.doc.meta && (
                          <p className="text-[10px] text-muted-foreground border-t border-white/5 pt-2">{h.doc.meta}</p>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {!thinking && !answer && hits.length === 0 && query && (
          <div className="glass-card p-6 text-sm text-muted-foreground">{t("rag.noResults")}</div>
        )}
      </div>
    </DashboardLayout>
  );
}
