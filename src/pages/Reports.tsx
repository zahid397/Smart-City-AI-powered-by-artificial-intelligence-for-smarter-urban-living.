import { useEffect, useState } from "react";
import { FileWarning, MapPin, FileText, Inbox } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import ReportForm from "@/components/ReportForm";
import { Badge } from "@/components/ui/badge";
import { CityReport } from "@/data/mockData";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "smartlife_reports";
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

export default function Reports() {
  const [reports, setReports] = useState<CityReport[]>([]);
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState<"latest" | "priority">("latest");

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      setReports(stored);
    } catch {}
  }, []);

  const handleSubmit = (report: CityReport) => {
    const next = [report, ...reports];
    setReports(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  let filtered = filter === "All" ? reports : reports.filter((r) => r.category === filter);
  if (sort === "priority") {
    const order = { High: 0, Medium: 1, Low: 2 } as const;
    filtered = [...filtered].sort((a, b) => order[a.priority] - order[b.priority]);
  } else {
    filtered = [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return d.toLocaleDateString();
  };

  return (
    <DashboardLayout title="City Reports">
      <div className="space-y-6">
        <div className="flex items-center gap-3 animate-fade-in-up">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-warning/20 to-warning/5 text-warning flex items-center justify-center">
            <FileWarning className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">City Reports</h1>
            <p className="text-sm text-muted-foreground">File and track community issues — all stored locally</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Form */}
          <div className="lg:col-span-2">
            <ReportForm onSubmit={handleSubmit} />
          </div>

          {/* List */}
          <div className="lg:col-span-3 space-y-4">
            {/* Filters */}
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
                <span className="text-muted-foreground">Sort:</span>
                <button
                  onClick={() => setSort("latest")}
                  className={cn("px-2 py-1 rounded", sort === "latest" ? "text-primary font-semibold" : "text-muted-foreground")}
                >
                  Latest
                </button>
                <button
                  onClick={() => setSort("priority")}
                  className={cn("px-2 py-1 rounded", sort === "priority" ? "text-primary font-semibold" : "text-muted-foreground")}
                >
                  Priority
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {filtered.length === 0 ? (
                <div className="glass-card p-10 text-center animate-fade-in">
                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-muted mb-4">
                    <Inbox className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="font-semibold mb-1">No reports yet</p>
                  <p className="text-sm text-muted-foreground">Submit your first community report on the left.</p>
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
                      <span className="text-[10px] font-mono text-muted-foreground shrink-0">{r.id}</span>
                    </div>
                    <h4 className="font-semibold mb-1.5">{r.title}</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{r.description}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground border-t border-white/5 pt-3">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3 w-3" /> {r.location}
                      </span>
                      <span>{formatTime(r.createdAt)}</span>
                      <Badge variant="outline" className="border-primary/30 bg-primary/5 text-primary">
                        <FileText className="h-3 w-3 mr-1" /> {r.status}
                      </Badge>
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
