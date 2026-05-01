import jsPDF from "jspdf";
import QRCode from "qrcode";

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
  /** Path within the app this report links to, e.g. "/reports/123". Used for QR. */
  reportPath?: string;
  extraSections?: { heading: string; lines: string[] }[];
}

export interface BuildPdfResult {
  blob: Blob;
  filename: string;
  shareUrl: string;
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

function categoryColor(c?: string): [number, number, number] {
  const v = (c || "").toLowerCase();
  if (v.includes("health")) return [236, 72, 153];
  if (v.includes("env") || v.includes("air") || v.includes("water")) return [16, 185, 129];
  if (v.includes("plan") || v.includes("city") || v.includes("hospital")) return [59, 130, 246];
  if (v.includes("alert") || v.includes("emerg")) return [239, 68, 68];
  return [...ACCENT];
}

/**
 * Single shared report template used by every domain (Health, Environment,
 * Hospital Placement, City Reports). Returns the blob + filename + canonical
 * share URL so callers can hand the result to the Web Share API.
 */
export async function buildReportPdf(data: ReportPdfData): Promise<BuildPdfResult> {
  const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 40;
  const contentW = pageW - margin * 2;

  // Page background
  pdf.setFillColor(...BG);
  pdf.rect(0, 0, pageW, pageH, "F");

  // Header gradient bar (cyan → violet, simulated)
  pdf.setFillColor(...ACCENT);
  pdf.rect(0, 0, pageW, 6, "F");
  pdf.setFillColor(...ACCENT2);
  pdf.rect(pageW / 2, 0, pageW / 2, 6, "F");

  // Brand chip
  pdf.setTextColor(...ACCENT);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.text("SMARTLIFE AI · CITY REPORT", margin, 32);

  // Build canonical share URL
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const path = data.reportPath || (data.id != null ? `/reports/${data.id}` : "/reports");
  const shareUrl = `${origin}${path}`;

  // QR (top-right) — generated as data URL, placed in header
  const qrSize = 78;
  const qrX = pageW - margin - qrSize;
  const qrY = 20;
  try {
    const qrDataUrl = await QRCode.toDataURL(shareUrl, {
      width: 256,
      margin: 0,
      color: { dark: "#06B6D4", light: "#020817" },
      errorCorrectionLevel: "M",
    });
    // White-ish backing for legibility
    pdf.setFillColor(...BG);
    pdf.roundedRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 18, 6, 6, "F");
    pdf.setDrawColor(...ACCENT);
    pdf.setLineWidth(0.6);
    pdf.roundedRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 18, 6, 6, "S");
    pdf.addImage(qrDataUrl, "PNG", qrX, qrY, qrSize, qrSize, undefined, "FAST");
    pdf.setFontSize(7);
    pdf.setTextColor(...MUTED);
    pdf.setFont("helvetica", "normal");
    pdf.text("SCAN TO OPEN", qrX + qrSize / 2, qrY + qrSize + 8, { align: "center" });
  } catch {
    /* QR is best-effort */
  }

  // Title (limit width so it doesn't run under the QR)
  const titleMaxW = qrX - margin - 16;
  pdf.setTextColor(...TEXT);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);
  const titleLines = pdf.splitTextToSize(data.title, titleMaxW);
  pdf.text(titleLines, margin, 60);
  let y = 60 + titleLines.length * 22;

  // Meta line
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

  // Badge row: category, priority, status — color-coded
  const badges: { label: string; color: [number, number, number] }[] = [];
  if (data.category) badges.push({ label: data.category, color: categoryColor(data.category) });
  if (data.priority) badges.push({ label: `Priority: ${data.priority}`, color: priorityColor(data.priority) });
  if (data.status) badges.push({ label: data.status, color: [...ACCENT2] });

  let bx = margin;
  badges.forEach((b) => {
    pdf.setFontSize(9);
    pdf.setFont("helvetica", "bold");
    const w = pdf.getTextWidth(b.label) + 16;
    if (bx + w > pageW - margin) {
      bx = margin;
      y += 24;
    }
    pdf.setFillColor(b.color[0], b.color[1], b.color[2]);
    pdf.roundedRect(bx, y, w, 18, 9, 9, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.text(b.label, bx + 8, y + 12);
    bx += w + 8;
  });
  y += 28;

  // Divider
  pdf.setDrawColor(...ACCENT);
  pdf.setLineWidth(0.6);
  pdf.line(margin, y, pageW - margin, y);
  y += 18;

  const section = (heading: string, body: string | string[]) => {
    if (!body || (Array.isArray(body) && body.length === 0)) return;
    if (y > pageH - 110) {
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
        if (y > pageH - 70) {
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

  // Footer with share URL on every page
  const total = pdf.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    pdf.setPage(i);
    pdf.setDrawColor(...ACCENT);
    pdf.setLineWidth(0.3);
    pdf.line(margin, pageH - 38, pageW - margin, pageH - 38);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(...MUTED);
    pdf.text("AI-generated guidance only. Not a substitute for official advisories.", margin, pageH - 24);
    pdf.setTextColor(...ACCENT);
    pdf.textWithLink(shareUrl, margin, pageH - 12, { url: shareUrl });
    pdf.setTextColor(...MUTED);
    pdf.text(`Page ${i} / ${total}`, pageW - margin, pageH - 12, { align: "right" });
  }

  const safeId = (data.id ?? Date.now()).toString().replace(/[^a-z0-9-]/gi, "").slice(0, 24) || "report";
  const filename = `report-${safeId}.pdf`;
  const blob = pdf.output("blob");
  return { blob, filename, shareUrl };
}

/** Convenience wrapper — builds the PDF and triggers a download. */
export async function generateReportPdf(data: ReportPdfData): Promise<BuildPdfResult> {
  const result = await buildReportPdf(data);
  const url = URL.createObjectURL(result.blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = result.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return result;
}

/**
 * Build a PDF and open the native share sheet with the file attached.
 * Falls back to sharing the link, then to copying it to the clipboard.
 * Returns a description of what happened so callers can toast it.
 */
export async function shareReportPdf(
  data: ReportPdfData,
): Promise<"shared" | "shared-link" | "copied" | "downloaded"> {
  const result = await buildReportPdf(data);
  const file = new File([result.blob], result.filename, { type: "application/pdf" });

  // 1. Native share with file (Android Chrome, iOS Safari 16+)
  const nav = navigator as Navigator & {
    canShare?: (d: ShareData) => boolean;
    share?: (d: ShareData) => Promise<void>;
  };
  try {
    if (nav.canShare?.({ files: [file] }) && nav.share) {
      await nav.share({
        files: [file],
        title: data.title,
        text: `${data.title} — SmartLife AI report`,
      });
      return "shared";
    }
  } catch (e: any) {
    if (e?.name === "AbortError") return "shared";
  }

  // 2. Native share with just the link
  try {
    if (nav.share) {
      await nav.share({
        title: data.title,
        text: `${data.title} — SmartLife AI report`,
        url: result.shareUrl,
      });
      return "shared-link";
    }
  } catch (e: any) {
    if (e?.name === "AbortError") return "shared-link";
  }

  // 3. Clipboard fallback
  try {
    await navigator.clipboard.writeText(result.shareUrl);
    return "copied";
  } catch {
    // 4. Last resort — trigger a download so the user can share manually
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return "downloaded";
  }
}
