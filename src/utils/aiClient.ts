import { supabase } from "@/integrations/supabase/client";

export type AIType = "health" | "environment" | "city";

export interface AIAnalysis {
  message: string;
  severity: "low" | "medium" | "high" | "urgent";
  actions: string[];
}

export async function analyzeWithAI(type: AIType, input: string): Promise<AIAnalysis> {
  const { data, error } = await supabase.functions.invoke("smartlife-ai", {
    body: { type, input },
  });

  if (error) {
    // FunctionsHttpError carries status info in context
    const ctx: any = (error as any).context;
    if (ctx?.status === 429) {
      throw new Error("Too many requests. Please wait a moment and try again.");
    }
    if (ctx?.status === 402) {
      throw new Error("AI credits exhausted. Add credits in workspace settings.");
    }
    throw new Error(error.message || "AI analysis failed");
  }

  if ((data as any)?.error) {
    throw new Error((data as any).error);
  }

  return data as AIAnalysis;
}

export function generateReportId(): string {
  const date = new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const xxxx = Math.floor(1000 + Math.random() * 9000);
  return `RPT-${yyyy}-${mm}-${dd}-${xxxx}`;
}
