import { useEffect, useState, useCallback } from "react";
import { FileWarning, MapPin, FileText, Inbox, Loader2, Trash2, FileDown } from "lucide-react";
import jsPDF from "jspdf";
import DashboardLayout from "@/components/DashboardLayout";
import { useT } from "@/i18n/LanguageProvider";
import ReportForm from "@/components/ReportForm";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

const filters = ["All", "Road Damage", "Waste Management", "Waterlogging", "Safety Hazard"];

const priorityColor: Record<string, string> = {
  Low: "bg-success/15 text-success",
  Medium: "bg-warning/15 text-warning",
  High: "bg-destructive/15 text-destructive",
};

const categoryColor: Record<string, string> = {
  "Road Damage": "bg-warning/15 text-warning border-warning/30",
  "Waste Management": "bg-success/15 text-success border-success/30",
  Waterlogging: "bg-secondary/15 text-secondary border-secondary/30",
  "Safety Hazard": "bg-destructive/15 text-destructive border-destructive/30",
  Electricity: "bg-primary/15 text-primary border-primary/30",
  Other: "bg-muted text-muted-foreground border-white/10",
};

interface DBReport {
  id: string;
  user_id: string;
  title: string;
  category: string;
  location: string;
  priority: "Low" | "Medium" | "High";
  description: string;
  status: string;
  created_at: string;
  ai_response: string | null;
  photo_url: string | null;
}

export default function Reports() {
  const t = useT();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<DBReport[]>([]);
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState<"latest" | "priority">("latest");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pdfId, setPdfId] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("city_reports")
      .select("id, user_id, title, category, location, priority, description, status, created_at, ai_response, photo_url")
      .order("created_at", { ascending: false });
    if (error) {
      toast.error("Failed to load reports");
    } else {
      setReports((data || []) as DBReport[]);
    }
    setLoading(false);
  }, []);

  const handleDelete = async (r: DBReport) => {
    if (authLoading) {
      toast.message("Checking your session…");
      return;
    }
    if (!user) {
      toast.error("Sign in required to delete reports", {
        action: { label: "Sign in", onClick: () => navigate("/auth") },
      });
      return;
    }
    if (r.user_id !== user.id) {
      toast.error("You can only delete your own reports");
      return;
    }
    if (!window.confirm(`Delete "${r.title}"? This can't be undone.`)) return;
    setDeletingId(r.id);
    const { error } = await supabase.from("city_reports").delete().eq("id", r.id);
    setDeletingId(null);
    if (error) {
      toast.error(error.message || "Couldn't delete report");
      return;
    }
    setReports((prev) => prev.filter((p) => p.id !== r.id));
    toast.success("Report deleted");
  };

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  let filtered = filter === "All" ? reports : reports.filter((r) => r.category === filter);
  if (sort === "priority") {
    const order = { High: 0, Medium: 1, Low: 2 } as const;
    filtered = [...filtered].sort((a, b) => order[a.priority] - order[b.priority]);
  }

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return d.toLocaleDateString();
  };

  const downloadPDF = async (r: DBReport) => {
    setPdfId(r.id);
    try {
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 48;
      let y = 0;

      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageW, 90, "F");
      doc.setFillColor(59, 130, 246);
      doc.rect(0, 86, pageW, 4, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.text("Smart City AI", margin, 42);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(186, 230, 253);
      doc.text("Report Summary", margin, 64);

      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184);
      doc.text(`Generated: ${new Date().toLocaleString()}`, pageW - margin, 64, { align: "right" });
      doc.text(`ID: ${r.id.slice(0, 8)}`, pageW - margin, 42, { align: "right" });

      y = 130;

      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      const titleLines = doc.splitTextToSize(r.title, pageW - margin * 2);
      doc.text(titleLines, margin, y);
      y += titleLines.length * 22 + 6;

      const chip = (label: string, value: string, x: number) => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(label.toUpperCase(), x, y);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42);
        doc.text(value, x, y + 14);
      };
      chip("Category", r.category, margin);
      chip("Priority", r.priority, margin + 160);
      chip("Status", r.status, margin + 320);
      y += 38;

      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y, pageW - margin, y);
      y += 24;

      const section = (title: string, body: string) => {
        if (y > pageH - 120) { doc.addPage(); y = margin; }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(59, 130, 246);
        doc.text(title, margin, y);
        y += 16;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor(30, 41, 59);
        const lines = doc.splitTextToSize(body || "-", pageW - margin * 2);
        doc.text(lines, margin, y);
        y += lines.length * 15 + 18;
      };

      section("LOCATION", r.location);
      section("TIMESTAMP", `${new Date(r.created_at).toLocaleString()}  (${formatTime(r.created_at)})`);
      section("DESCRIPTION", r.description);
      if (r.ai_response) section("AI ANALYSIS", r.ai_response);

      doc.setDrawColor(226, 232, 240);
      doc.line(margin, pageH - 50, pageW - margin, pageH - 50);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184);
      doc.text("Smart City AI - Report generated automatically", margin, pageH - 30);
      doc.text("smartcityai.app", pageW - margin, pageH - 30, { align: "right" });

      doc.save(`report-${r.id.slice(0, 8)}.pdf`);
      toast.success("PDF downloaded");
    } catch (e) {
      toast.error("Failed to generate PDF");
    } finally {
      setPdfId(null);
    }
  };


  return (
    <DashboardLayout title={t("nav.reports")}>
      <div className="space-y-6">
        <div className="flex items-center gap-3 animate-fade-in-up">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-warning/20 to-warning/5 text-warning flex items-center justify-center">
            <FileWarning className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{t("reports.title")}</h1>
            <p className="text-sm text-muted-foreground">{t("reports.subtitle")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2">
            <ReportForm onSubmitted={fetchReports} />
          </div>

          <div className="lg:col-span-3 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium border transition-all",
                    filter === f
                      ? "bg-gradient-primary text-primary-foreground border-transparent"
                      : "border-white/10 text-muted-foreground hover:border-white/20"
                  )}
                >
                  {f}
                </button>
              ))}
              <div className="ml-auto flex items-center gap-1 text-xs">
                <span className="text-muted-foreground">{t("reports.sort")}</span>
                <button
                  onClick={() => setSort("latest")}
                  className={cn("px-2 py-1 rounded", sort === "latest" ? "text-primary font-semibold" : "text-muted-foreground")}
                >
                  {t("reports.latest")}
                </button>
                <button
                  onClick={() => setSort("priority")}
                  className={cn("px-2 py-1 rounded", sort === "priority" ? "text-primary font-semibold" : "text-muted-foreground")}
                >
                  {t("reports.priorityLabel")}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {loading ? (
                <div className="glass-card p-10 text-center">
                  <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />
                </div>
              ) : filtered.length === 0 ? (
                <div className="glass-card p-6 animate-fade-in space-y-4">
                  <div className="text-center">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-muted mb-3">
                      <Inbox className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <p className="font-semibold mb-1">{t("reports.noReports")}</p>
                    <p className="text-xs text-muted-foreground mb-4">{t("reports.sampleHint")}</p>
                  </div>
                  <div className="rounded-xl border border-warning/30 bg-warning/5 p-4 text-left">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <Badge variant="outline" className={cn("border", categoryColor["Road Damage"])}>Road Damage</Badge>
                      <Badge className={cn("border-0", priorityColor.Medium)}>Medium</Badge>
                      <Badge variant="outline" className="border-primary/30 bg-primary/5 text-primary ml-auto">
                        <FileText className="h-3 w-3 mr-1" /> {t("underReview")}
                      </Badge>
                    </div>
                    <h4 className="font-semibold">Road Damage Near Mirpur Road</h4>
                    <p className="text-sm text-muted-foreground mt-1.5">
                      Several potholes and broken road surfaces were reported near Mirpur Road, causing traffic slowdown and safety risks for vehicles and pedestrians.
                    </p>
                    <div className="rounded-lg bg-primary/5 border border-primary/20 p-3 mt-3">
                      <p className="text-[10px] uppercase tracking-wider text-primary font-semibold mb-1">{t("aiAnalysis")}</p>
                      <p className="text-xs text-muted-foreground">
                        The reported road condition may increase accident risk and traffic congestion. The issue should be reviewed by city maintenance teams and prioritized for repair within the next maintenance cycle.
                      </p>
                    </div>
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3">
                      <MapPin className="h-3 w-3" /> Dhaka, Bangladesh · Sample report
                    </p>
                  </div>
                </div>
              ) : (
                filtered.map((r, i) => (
                  <div
                    key={r.id}
                    className="glass-card glass-card-hover p-5 animate-fade-in-up"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className={cn("border", categoryColor[r.category] || categoryColor.Other)}>
                          {r.category}
                        </Badge>
                        <Badge className={cn("border-0", priorityColor[r.priority])}>{r.priority}</Badge>
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                        {r.id.slice(0, 8)}
                      </span>
                    </div>
                    <h4 className="font-semibold mb-1.5">{r.title}</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{r.description}</p>
                    {r.photo_url && (
                      <a href={r.photo_url} target="_blank" rel="noopener noreferrer" className="block mb-3 rounded-lg overflow-hidden border border-white/10 hover:border-primary/40 transition-colors">
                        <img src={r.photo_url} alt={`Photo for ${r.title}`} loading="lazy" className="w-full max-h-48 object-cover" />
                      </a>
                    )}
                    {r.ai_response && (
                      <div className="rounded-lg bg-primary/5 border border-primary/20 p-3 mb-3">
                        <p className="text-[10px] uppercase tracking-wider text-primary font-semibold mb-1">{t("aiAnalysis")}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2">{r.ai_response}</p>
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground border-t border-white/5 pt-3">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3 w-3" /> {r.location}
                      </span>
                      <span>{formatTime(r.created_at)}</span>
                      <Badge variant="outline" className="border-primary/30 bg-primary/5 text-primary">
                        <FileText className="h-3 w-3 mr-1" /> {r.status}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => downloadPDF(r)}
                        disabled={pdfId === r.id}
                        className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-white bg-gradient-to-r from-blue-500 via-cyan-500 to-purple-500 hover:opacity-90 active:scale-95 transition-all shadow-sm shadow-cyan-500/30 disabled:opacity-50"
                        aria-label={`Download PDF for ${r.title}`}
                      >
                        {pdfId === r.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileDown className="h-3 w-3" />}
                        {t("downloadPdf")}
                      </button>
                      {user && r.user_id === user.id && (
                        <button
                          type="button"
                          onClick={() => handleDelete(r)}
                          disabled={deletingId === r.id}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-rose-300 hover:bg-rose-500/10 ring-1 ring-rose-500/20 hover:ring-rose-500/40 disabled:opacity-50"
                          aria-label={`Delete report ${r.title}`}
                        >
                          {deletingId === r.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                          {t("delete")}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
