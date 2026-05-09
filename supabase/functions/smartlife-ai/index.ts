// SmartLife AI edge function — routes prompts for health, environment, and city report analysis
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

type AnalyzeType = "health" | "environment" | "city";

interface AnalyzeRequest {
  type: AnalyzeType;
  input: string;
  context?: Record<string, unknown>;
}

interface AnalyzeResponse {
  message: string;
  severity: "low" | "medium" | "high" | "urgent";
  actions: string[];
}

const SYSTEM_PROMPTS: Record<AnalyzeType, string> = {
  health: `You are SmartLife AI's health triage assistant for users in developing regions (default context: Dhaka, Bangladesh). 
Analyze the symptoms and respond ONLY by calling the analyze_result function. 
Severity rules:
- "urgent": chest pain, trouble breathing, unconsciousness, severe bleeding, stroke signs
- "high": high fever (>39°C), severe pain, dehydration, vomiting blood
- "medium": moderate fever, persistent cough, headache, fatigue >3 days
- "low": minor cold symptoms, occasional discomfort
Be concise (2–3 sentences). Always remind to consult a doctor. Provide 3–5 culturally appropriate actions.`,
  environment: `You are SmartLife AI's environmental analyst for South Asian cities (default: Dhaka, Bangladesh).
Analyze the environmental query (air quality, flood, heat, pollution) and respond ONLY by calling analyze_result.
Severity rules:
- "urgent": life-threatening flood, AQI >300, extreme heat warnings
- "high": AQI 150–300, active flood risk, heatwave
- "medium": AQI 100–150, moderate weather risk
- "low": stable conditions
Give 2–3 sentence message and 3–5 protective actions.`,
  city: `You are SmartLife AI's city report triage assistant. The user submitted a community report about urban issues 
(road damage, waste, waterlogging, safety, electricity). Acknowledge the report, classify priority, and tell the user 
what happens next. Severity = priority: low/medium/high/urgent. Respond ONLY by calling analyze_result with a 
2–3 sentence message and 3–4 next-step actions.`,
};

const tools = [
  {
    type: "function",
    function: {
      name: "analyze_result",
      description: "Return structured triage analysis",
      parameters: {
        type: "object",
        properties: {
          message: { type: "string", description: "2–3 sentence analysis for the user" },
          severity: {
            type: "string",
            enum: ["low", "medium", "high", "urgent"],
          },
          actions: {
            type: "array",
            items: { type: "string" },
            description: "3–5 actionable next steps",
          },
        },
        required: ["message", "severity", "actions"],
        additionalProperties: false,
      },
    },
  },
];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth guard — require an authenticated user (not just the anon key)
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const token = authHeader.replace("Bearer ", "");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
    );
    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY not configured");
      return new Response(JSON.stringify({ error: "Service temporarily unavailable" }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as AnalyzeRequest;
    const { type, input } = body;

    if (!type || !input || typeof input !== "string" || !["health", "environment", "city"].includes(type)) {
      return new Response(JSON.stringify({ error: "Invalid request: type and input are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (input.length > 4000) {
      return new Response(JSON.stringify({ error: "Input too long (max 4000 chars)" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: SYSTEM_PROMPTS[type] },
          { role: "user", content: input },
        ],
        tools,
        tool_choice: { type: "function", function: { name: "analyze_result" } },
      }),
    });

    if (response.status === 429) {
      return new Response(
        JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    if (response.status === 402) {
      return new Response(
        JSON.stringify({ error: "AI credits exhausted. Please add credits in workspace settings." }),
        { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    if (!response.ok) {
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall?.function?.arguments) {
      console.error("AI returned no structured result");
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsed = JSON.parse(toolCall.function.arguments) as AnalyzeResponse;

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (e) {
    console.error("smartlife-ai error:", e);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
