import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Car, Wind, Zap, ShieldCheck, Trash2, Activity, Sparkles, TrendingUp, Cpu, Download, Loader2,
} from "lucide-react";
import { toast } from "sonner";

/**
 * LiveCityPreview — animated, mock "live" smart city dashboard.
 * Pure UI: numbers tick on an interval to feel real-time. No backend.
 */

function useTickingValue(initial: number, min: number, max: number, intervalMs = 2200) {
  const [v, setV] = useState(initial);
  useEffect(() => {
    const id = setInterval(() => {
      setV((curr) => {
        const drift = (Math.random() - 0.5) * (max - min) * 0.08;
        const next = Math.max(min, Math.min(max, curr + drift));
        return Math.round(next * 10) / 10;
      });
    }, intervalMs);
    return () => clearInterval(id);
  }, [min, max, intervalMs]);
  return v;
}

function MiniBars({ color, count = 24, seed = 1 }: { color: string; count?: number; seed?: number }) {
  const [bars, setBars] = useState<number[]>(
    Array.from({ length: count }, (_, i) => 30 + ((Math.sin((i + seed) * 0.7) + 1) * 25) + Math.random() * 20)
  );
  useEffect(() => {
    const id = setInterval(() => {
      setBars((prev) => {
        const next = [...prev.slice(1), 30 + Math.random() * 60];
        return next;
      });
    }, 1800);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="flex items-end gap-[3px] h-12 w-full">
      {bars.map((h, i) => (
        <div
          key={i}
          className="flex-1 rounded-sm transition-all duration-700 ease-out"
          style={{
            height: `${h}%`,
            background: `linear-gradient(to top, ${color}55, ${color})`,
            boxShadow: `0 0 6px ${color}66`,
          }}
        />
      ))}
    </div>
  );
}

function MiniLine({ color }: { color: string }) {
  const [points, setPoints] = useState<number[]>(
    Array.from({ length: 28 }, (_, i) => 50 + Math.sin(i * 0.5) * 18 + Math.random() * 8)
  );
  useEffect(() => {
    const id = setInterval(() => {
      setPoints((prev) => [...prev.slice(1), 40 + Math.random() * 40]);
    }, 1600);
    return () => clearInterval(id);
  }, []);
  const w = 100;
  const h = 48;
  const step = w / (points.length - 1);
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${i * step},${h - (p / 100) * h}`)
    .join(" ");
  const area = `${path} L ${w},${h} L 0,${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-12" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.5" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#grad-${color})`} />
      <path d={path} stroke={color} strokeWidth="1.4" fill="none" style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
    </svg>
  );
}

function Donut({ value, color }: { value: number; color: string }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <svg viewBox="0 0 60 60" className="h-16 w-16 -rotate-90">
      <circle cx="30" cy="30" r={r} stroke="rgba(255,255,255,0.08)" strokeWidth="5" fill="none" />
      <circle
        cx="30"
        cy="30"
        r={r}
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        strokeDasharray={c}
        strokeDashoffset={offset}
        style={{ filter: `drop-shadow(0 0 5px ${color})`, transition: "stroke-dashoffset 1s ease-out" }}
      />
    </svg>
  );
}

function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-[9px] font-semibold uppercase tracking-wider">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-70" />
        <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400" />
      </span>
      Live
    </span>
  );
}

function Widget({
  icon: Icon,
  title,
  accent,
  children,
}: {
  icon: any;
  title: string;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
      className="relative rounded-2xl border border-white/[0.07] bg-[#020817]/70 backdrop-blur-xl p-4 overflow-hidden group"
      style={{ boxShadow: `0 0 0 1px ${accent}10, 0 12px 40px -20px ${accent}55` }}
    >
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-70"
        style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
      />
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="h-8 w-8 rounded-lg flex items-center justify-center"
            style={{ background: `${accent}18`, border: `1px solid ${accent}40` }}
          >
            <Icon className="h-4 w-4" style={{ color: accent }} />
          </div>
          <span className="text-xs font-medium text-slate-300">{title}</span>
        </div>
        <LiveBadge />
      </div>
      {children}
    </motion.div>
  );
}

export default function LiveCityPreview() {
  const traffic = useTickingValue(72, 40, 95);
  const aqi = useTickingValue(42, 28, 78);
  const energy = useTickingValue(1234, 1100, 1480, 2400);
  const safety = useTickingValue(128, 110, 160, 3200);
  const waste = useTickingValue(78, 65, 92, 2800);

  const captureRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  const exportPDF = async () => {
    if (!captureRef.current || exporting) return;
    setExporting(true);
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);

      const node = captureRef.current;
      const canvas = await html2canvas(node, {
        backgroundColor: "#020817",
        scale: 2,
        useCORS: true,
        logging: false,
        windowWidth: node.scrollWidth,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 28;

      // Header
      pdf.setFillColor(2, 8, 23);
      pdf.rect(0, 0, pageW, pageH, "F");
      pdf.setTextColor(6, 182, 212);
      pdf.setFontSize(9);
      pdf.text("SMARTLIFE AI · LIVE CITY REPORT", margin, 28);
      pdf.setTextColor(226, 232, 240);
      pdf.setFontSize(16);
      pdf.text("Smart City Dashboard Snapshot", margin, 50);
      pdf.setTextColor(148, 163, 184);
      pdf.setFontSize(9);
      pdf.text(`Generated: ${new Date().toLocaleString()}`, margin, 66);

      // Snapshot image (fit to width, scale)
      const imgW = pageW - margin * 2;
      const imgH = (canvas.height * imgW) / canvas.width;
      const maxImgH = pageH - 90 - 140; // leave room for readings + footer
      const finalH = Math.min(imgH, maxImgH);
      const finalW = (canvas.width * finalH) / canvas.height < imgW
        ? (canvas.width * finalH) / canvas.height
        : imgW;
      const x = (pageW - finalW) / 2;
      pdf.addImage(imgData, "PNG", x, 82, finalW, finalH, undefined, "FAST");

      // Readings panel
      let y = 82 + finalH + 20;
      pdf.setDrawColor(6, 182, 212);
      pdf.setLineWidth(0.5);
      pdf.line(margin, y, pageW - margin, y);
      y += 16;
      pdf.setTextColor(6, 182, 212);
      pdf.setFontSize(10);
      pdf.text("CURRENT READINGS", margin, y);
      y += 14;

      const rows: Array<[string, string]> = [
        ["Traffic Flow", `${Math.round(traffic)} % flow — smooth across grid`],
        ["Air Quality (AQI)", `${Math.round(aqi)} — Good · PM2.5 within safe range`],
        ["Energy", `${Math.round(energy).toLocaleString()} MWh — grid load balanced`],
        ["Public Safety", `${Math.round(safety)} resolved — no critical incidents`],
        ["Waste Mgmt", `${Math.round(waste)} % collection efficiency`],
      ];
      pdf.setFontSize(10);
      rows.forEach(([k, v]) => {
        pdf.setTextColor(148, 163, 184);
        pdf.text(k, margin, y);
        pdf.setTextColor(226, 232, 240);
        pdf.text(v, margin + 110, y);
        y += 14;
      });

      y += 6;
      pdf.setTextColor(6, 182, 212);
      pdf.setFontSize(10);
      pdf.text("AI INSIGHT", margin, y);
      y += 14;
      pdf.setTextColor(226, 232, 240);
      pdf.setFontSize(10);
      const insight = `All systems nominal. Traffic redirected via Sector 4 to reduce congestion by 12%. Neural Engine online — uptime 99.98%, latency 42ms, 14/14 streams active.`;
      const lines = pdf.splitTextToSize(insight, pageW - margin * 2);
      pdf.text(lines, margin, y);

      // Footer
      pdf.setTextColor(100, 116, 139);
      pdf.setFontSize(8);
      pdf.text("AI-generated guidance only. Not a substitute for official advisories.", margin, pageH - 20);

      const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      pdf.save(`smartlife-city-report-${stamp}.pdf`);
      toast.success("Report downloaded");
    } catch (err) {
      console.error(err);
      toast.error("Couldn't export PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8 pb-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-8"
      >
        <p className="text-[10px] uppercase tracking-[0.3em] text-cyan-400 font-semibold mb-2 inline-flex items-center gap-1.5">
          <Sparkles className="h-3 w-3" /> Live Dashboard Preview
        </p>
        <h2 className="text-3xl md:text-4xl font-bold gradient-heading">
          AI is watching the city — in real time
        </h2>
        <p className="text-sm text-slate-400 mt-2 max-w-xl mx-auto">
          A glimpse of the unified control room. Numbers refresh continuously, just like inside the dashboard.
        </p>
        <button
          onClick={exportPDF}
          disabled={exporting}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-cyan-500/40 bg-gradient-to-r from-cyan-500/15 via-blue-500/10 to-purple-500/15 text-cyan-200 hover:from-cyan-500/25 hover:to-purple-500/25 hover:border-cyan-400 transition disabled:opacity-60 disabled:cursor-wait text-sm font-medium glow-cyan"
        >
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {exporting ? "Generating PDF…" : "Export PDF report"}
        </button>
      </motion.div>

      <div ref={captureRef} className="rounded-2xl">
      {/* Status bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-4 py-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-xl">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Cpu className="h-3.5 w-3.5 text-cyan-400" />
          <span>Neural Engine</span>
          <span className="text-emerald-400 font-semibold">● Online</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-500 font-mono">
          <span>uptime <span className="text-cyan-300">99.98%</span></span>
          <span>latency <span className="text-cyan-300">42ms</span></span>
          <span className="hidden sm:inline">streams <span className="text-cyan-300">14/14</span></span>
        </div>
      </div>

      {/* Widgets grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <Widget icon={Car} title="Traffic Flow" accent="#06B6D4">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-white tabular-nums">{Math.round(traffic)}</span>
            <span className="text-[10px] text-slate-500 uppercase">% flow</span>
          </div>
          <div className="mt-2"><MiniLine color="#06B6D4" /></div>
          <p className="text-[10px] text-cyan-300/70 mt-1 flex items-center gap-1">
            <TrendingUp className="h-3 w-3" /> smooth across grid
          </p>
        </Widget>

        <Widget icon={Wind} title="Air Quality" accent="#10B981">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-white tabular-nums">{Math.round(aqi)}</span>
            <span className="text-[10px] text-emerald-400 uppercase font-semibold">Good</span>
          </div>
          <div className="mt-2"><MiniBars color="#10B981" seed={3} /></div>
          <p className="text-[10px] text-emerald-300/70 mt-1">PM2.5 within safe range</p>
        </Widget>

        <Widget icon={Zap} title="Energy" accent="#3B82F6">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-white tabular-nums">{Math.round(energy).toLocaleString()}</span>
            <span className="text-[10px] text-slate-500 uppercase">MWh</span>
          </div>
          <div className="mt-2"><MiniBars color="#3B82F6" seed={7} /></div>
          <p className="text-[10px] text-blue-300/70 mt-1">grid load balanced</p>
        </Widget>

        <Widget icon={ShieldCheck} title="Public Safety" accent="#A855F7">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-white tabular-nums">{Math.round(safety)}</span>
            <span className="text-[10px] text-slate-500 uppercase">resolved</span>
          </div>
          <div className="mt-2"><MiniLine color="#A855F7" /></div>
          <p className="text-[10px] text-purple-300/70 mt-1">no critical incidents</p>
        </Widget>

        <Widget icon={Trash2} title="Waste Mgmt" accent="#22C55E">
          <div className="flex items-center gap-3">
            <Donut value={waste} color="#22C55E" />
            <div>
              <span className="text-2xl font-bold text-white tabular-nums">{Math.round(waste)}%</span>
              <p className="text-[10px] text-emerald-300/70">collection efficiency</p>
            </div>
          </div>
        </Widget>
      </div>

      {/* AI insight strip */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-4 relative rounded-2xl border border-cyan-500/20 bg-gradient-to-r from-cyan-500/[0.06] via-blue-500/[0.04] to-purple-500/[0.06] p-4 flex flex-wrap items-center gap-3 overflow-hidden"
      >
        <div className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(6,182,212,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.3) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="relative h-9 w-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center glow-cyan">
          <Activity className="h-4 w-4 text-white" />
        </div>
        <div className="relative flex-1 min-w-[200px]">
          <p className="text-[10px] uppercase tracking-[0.25em] text-cyan-300/80 font-semibold">AI Insight</p>
          <p className="text-sm text-slate-200">
            All systems nominal. Traffic redirected via Sector 4 to reduce congestion by{" "}
            <span className="text-cyan-300 font-semibold">12%</span>.
          </p>
        </div>
        <span className="relative text-[10px] font-mono text-slate-500">
          updated {new Date().toLocaleTimeString([], { hour12: false })}
        </span>
      </motion.div>
      </div>
    </section>
  );
}
