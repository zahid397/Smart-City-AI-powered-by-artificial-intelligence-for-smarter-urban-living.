export type AIType = "health" | "environment" | "city";

export interface AIAnalysis {
  message: string;
  severity: "low" | "medium" | "high" | "urgent";
  actions: string[];
}

export function mockAIResponse(input: string, type: AIType): string {
  const text = input.toLowerCase();

  if (type === "health") {
    if (text.includes("chest pain"))
      return "⚠️ URGENT: Chest pain may indicate a cardiac event. Stop all activity and seek emergency medical attention immediately. Call emergency services now.";
    if (text.includes("fever"))
      return "Possible viral infection detected. Stay hydrated, rest, and monitor temperature. Consult a doctor if fever exceeds 38.5°C or persists beyond 3 days.";
    if (text.includes("cough"))
      return "Symptoms suggest possible cold or respiratory infection. Avoid cold drinks, inhale steam, and monitor for 48 hours. Seek care if worsening.";
    if (text.includes("headache"))
      return "Could indicate dehydration, stress, or elevated blood pressure. Rest in a quiet space, drink water, and check BP if available. See a doctor if severe.";
    if (text.includes("fatigue") || text.includes("tired"))
      return "Fatigue can result from anemia, poor sleep, or nutritional deficiency. Ensure 7-8 hours sleep, balanced diet, and consult if persistent beyond 1 week.";
    return "Symptoms recorded. Based on your input, we recommend monitoring for 24 hours and consulting a healthcare professional for accurate diagnosis.";
  }

  if (type === "environment") {
    if (text.includes("flood"))
      return "🌊 High flood risk detected in your region. Avoid low-lying areas, secure valuables, and follow local emergency authority guidance.";
    if (text.includes("pollution") || text.includes("air"))
      return "😷 Air quality is at hazardous levels. Wear N95 masks outdoors, keep windows closed, and limit outdoor exposure especially for children and elderly.";
    if (text.includes("heat"))
      return "🌡️ Heatwave conditions detected. Stay indoors during peak hours (11am–4pm), hydrate frequently, and check on elderly neighbors.";
    return "✅ Environmental conditions are currently stable in your area. Continue monitoring for updates.";
  }

  if (type === "city") {
    if (text.includes("road"))
      return "Road damage report received. Marked as high priority. Estimated review time: 48 hours.";
    if (text.includes("waste") || text.includes("garbage"))
      return "Waste management alert filed. Sanitation team will be notified within 24 hours.";
    if (text.includes("water") || text.includes("flood"))
      return "Waterlogging report logged. Drainage team dispatched for assessment.";
    return "City issue report submitted successfully. Your report ID has been generated and is under review.";
  }
  return "Analysis complete. Report has been logged.";
}

export function getSeverity(input: string, type: AIType): "low" | "medium" | "high" | "urgent" {
  const text = input.toLowerCase();
  if (type === "health") {
    if (text.includes("chest pain") || text.includes("breathing") || text.includes("unconscious")) return "urgent";
    if (text.includes("fever") || text.includes("severe")) return "high";
    if (text.includes("headache") || text.includes("cough")) return "medium";
    return "low";
  }
  if (type === "environment") {
    if (text.includes("flood") || text.includes("hazard")) return "high";
    if (text.includes("pollution") || text.includes("heat")) return "medium";
    return "low";
  }
  return "medium";
}

export function getRecommendedActions(type: AIType, severity: string): string[] {
  if (type === "health") {
    if (severity === "urgent")
      return [
        "Call emergency services (199) immediately",
        "Do not drive yourself to the hospital",
        "Stay calm and seated until help arrives",
        "Inform a family member or neighbor",
      ];
    return [
      "Monitor symptoms for 24 hours",
      "Stay hydrated and rest",
      "Avoid strenuous activity",
      "Schedule a check-up if symptoms persist",
    ];
  }
  if (type === "environment") {
    return [
      "Limit outdoor exposure",
      "Use N95 masks if going outside",
      "Keep windows and doors closed",
      "Check on vulnerable family members",
    ];
  }
  return [
    "Your report is being reviewed",
    "Authorities will respond within 48 hours",
    "You'll receive updates via this dashboard",
    "Track status using your report ID",
  ];
}

export function generateReportId(): string {
  const date = new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const xxxx = Math.floor(1000 + Math.random() * 9000);
  return `RPT-${yyyy}-${mm}-${dd}-${xxxx}`;
}
