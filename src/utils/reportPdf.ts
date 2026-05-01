import jsPDF from "jspdf";

export interface ReportPdfData {
  title: string;
  category?: string;
  priority?: string;
  description?: string;
  location?: string;
  date?: string;
  status?: string;
  aiResponse?: string;
  actions?: string[];
  id?: string | number;
  extraSections?: { heading: string; lines: string[] }[];
}

const BG = [2, 8, 23] as const;
const ACCENT = [6, 182, 212] as const;
const ACCENT2 = [139, 92, 246] as const;
const TEXT = [226, 232, 240] as const;
const MUTED = [148, 163, 184] as const;

function priorityColor(p?: string): [number, number, number] {
  const v = (p || "").toLowerCase();
  if (v.includes("high") || v.includes("urgent")) return [239, 68, 68];
  if (v.includes("med")) return [245, 158, 11];
  if (v.includes("low")) return [16, 185, 129];
  return [99, 102, 241];
}

export function generateReportPdf(data: ReportPdfData) {
  const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 40;
  const contentW = pageW - margin * 2;

  // Background
  pdf.setFillColor(...BG);
  pdf.rect(0, 0, pageW, pageH, "F");

  // Header gradient bar (simulated with two stacked rects)
  pdf.setFillColor(...ACCENT);
  pdf.rect(0, 0, pageW, 6, "F");
  pdf.setFillColor(...ACCENT2);
  pdf.rect(pageW / 2, 0, pageW / 2, 6, "F");

  // Brand
  pdf.setTextColor(...ACCENT);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.text("SMARTLIFE AI · CITY REPORT", margin, 32);

  // Title
  pdf.setTextColor(...TEXT);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);
  const titleLines = pdf.splitTextToSize(data.title, contentW);
  pdf.text(titleLines, margin, 60);
  let y = 60 + titleLines.length * 22;

  // Meta row (date + id)
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(...MUTED);
  const meta = [
    data.date ? `Generated: ${data.date}` : `Generated: ${new Date().toLocaleString()}`,
    data.id != null ? `Report ID: ${data.id}` : "",
  ]
    .filter(Boolean)
    .join("    ·    ");
  pdf.text(meta, margin, y);
  y += 18;

  // Badges row: category, priority, status
  const badges: { label: string; color: [number, number, number] }[] = [];
  if (data.category) badges.push({ label: data.category, color: [...ACCENT] });
  if (data.priority) badges.push({ label: `Priority: ${data.priority}`, color: priorityColor(data.priority) });
  if (data.status) badges.push({ label: data.status, color: [...ACCENT2] });

  let bx = margin;
  badges.forEach((b) => {
    pdf.setFontSize(9);
    const w = pdf.getTextWidth(b.label) + 16;
    pdf.setFillColor(b.color[0], b.color[1], b.color[2]);
    pdf.setDrawColor(b.color[0], b.color[1], b.color[2]);
    pdf.roundedRect(bx, y, w, 18, 9, 9, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.text(b.label, bx + 8, y + 12);
    bx += w + 8;
    if (bx > pageW - margin - 80) {
      bx = margin;
      y += 24;
    }
  });
  y += 28;

  // Divider
  pdf.setDrawColor(...ACCENT);
  pdf.setLineWidth(0.6);
  pdf.line(margin, y, pageW - margin, y);
  y += 18;

  const section = (heading: string, body: string | string[]) => {
    if (!body || (Array.isArray(body) && body.length === 0)) return;
    if (y > pageH - 90) {
      pdf.addPage();
      pdf.setFillColor(...BG);
      pdf.rect(0, 0, pageW, pageH, "F");
      y = 50;
    }
    pdf.setTextColor(...ACCENT);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.text(heading.toUpperCase(), margin, y);
    y += 14;
    pdf.setTextColor(...TEXT);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    const items = Array.isArray(body) ? body : [body];
    items.forEach((item) => {
      const prefix = Array.isArray(body) ? "•  " : "";
      const lines = pdf.splitTextToSize(prefix + item, contentW);
      lines.forEach((ln: string) => {
        if (y > pageH - 60) {
          pdf.addPage();
          pdf.setFillColor(...BG);
          pdf.rect(0, 0, pageW, pageH, "F");
          y = 50;
        }
        pdf.text(ln, margin, y);
        y += 15;
      });
    });
    y += 8;
  };

  if (data.location) section("Location", data.location);
  if (data.description) section("Description", data.description);
  if (data.aiResponse) section("AI Analysis", data.aiResponse);
  if (data.actions && data.actions.length) section("Recommended Actions", data.actions);
  data.extraSections?.forEach((s) => section(s.heading, s.lines));

  // Footer on every page
  const total = pdf.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    pdf.setPage(i);
    pdf.setDrawColor(...ACCENT);
    pdf.setLineWidth(0.3);
    pdf.line(margin, pageH - 36, pageW - margin, pageH - 36);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(...MUTED);
    pdf.text("AI-generated guidance only. Not a substitute for official advisories.", margin, pageH - 22);
    pdf.text(`Page ${i} / ${total}`, pageW - margin, pageH - 22, { align: "right" });
  }

  const safeId = (data.id ?? Date.now()).toString().slice(0, 24);
  pdf.save(`report-${safeId}.pdf`);
}
