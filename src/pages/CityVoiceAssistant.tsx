import { useEffect, useRef, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useT } from "@/i18n/LanguageProvider";
import { Mic, MicOff, Send, Volume2, VolumeX, Sparkles, Square, Bot, User, Loader2, Check, X, Pencil } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

type Role = "user" | "assistant";
interface Msg {
  id: string;
  role: Role;
  content: string;
}

const QUICK_PROMPTS: string[] = [
  "How is the air quality today?",
  "Find the nearest hospital",
  "Show traffic alerts",
  "Give emergency safety tips",
];

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/city-voice-assistant`;

// Web Speech API typings (loose)
type SR = any;

function getSpeechRecognition(): SR | null {
  if (typeof window === "undefined") return null;
  // @ts-ignore
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) return null;
  const r = new Ctor();
  r.continuous = false;
  r.interimResults = true;
  r.lang = "en-US";
  return r;
}

export default function CityVoiceAssistantPage() {
  const t = useT();
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "👋 Hi! I'm your **City Voice Assistant**. Ask me about air quality, traffic, hospitals, emergencies, or anything else about your city. Tap the mic to talk.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  // Voice transcription preview
  const [interimText, setInterimText] = useState("");
  const [finalText, setFinalText] = useState("");
  const [pendingTranscript, setPendingTranscript] = useState<string | null>(null);
  const [editingPending, setEditingPending] = useState(false);

  const recognitionRef = useRef<SR | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setSpeechSupported(!!getSpeechRecognition());
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isStreaming]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop?.();
        window.speechSynthesis?.cancel?.();
        abortRef.current?.abort();
      } catch {}
    };
  }, []);

  const speak = (text: string) => {
    if (!ttsEnabled || typeof window === "undefined" || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      // Strip markdown for cleaner speech
      const plain = text
        .replace(/[*_`#>]/g, "")
        .replace(/\[(.*?)\]\(.*?\)/g, "$1")
        .replace(/\n+/g, ". ");
      const utter = new SpeechSynthesisUtterance(plain);
      utter.rate = 1.0;
      utter.pitch = 1.0;
      utter.lang = "en-US";
      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    } catch {
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    try {
      window.speechSynthesis?.cancel();
    } catch {}
    setIsSpeaking(false);
  };

  const startListening = () => {
    const r = getSpeechRecognition();
    if (!r) {
      toast.error("Voice input not supported in this browser. Try Chrome.");
      return;
    }
    stopSpeaking();
    recognitionRef.current = r;
    let finalText = "";
    r.onresult = (event: any) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += transcript;
        else interim += transcript;
      }
      setInput((finalText + interim).trim());
    };
    r.onerror = (e: any) => {
      console.error("speech error", e);
      setIsListening(false);
      if (e.error === "not-allowed") toast.error("Microphone permission denied.");
      else if (e.error !== "aborted" && e.error !== "no-speech") toast.error("Voice input error");
    };
    r.onend = () => setIsListening(false);
    try {
      r.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  };

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {}
    setIsListening(false);
  };

  const confirmPending = () => {
    if (!pendingTranscript) return;
    const text = pendingTranscript.trim();
    setPendingTranscript(null);
    setEditingPending(false);
    setFinalText("");
    sendMessage(text);
  };

  const cancelPending = () => {
    setPendingTranscript(null);
    setEditingPending(false);
    setFinalText("");
  };

  const editPending = () => {
    if (!pendingTranscript) return;
    setInput(pendingTranscript);
    setPendingTranscript(null);
    setEditingPending(false);
  };

  const sendMessage = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || isStreaming) return;
    if (isListening) stopListening();
    stopSpeaking();

    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", content: text };
    const assistantId = crypto.randomUUID();
    const next: Msg[] = [...messages, userMsg, { id: assistantId, role: "assistant", content: "" }];
    setMessages(next);
    setInput("");
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        toast.error("Please sign in to use the assistant.");
        setIsStreaming(false);
        return;
      }
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          messages: next
            .filter((m) => m.id !== assistantId && m.id !== "welcome")
            .map((m) => ({ role: m.role, content: m.content })),
        }),
        signal: controller.signal,
      });

      if (resp.status === 429) {
        toast.error("Too many requests. Please slow down.");
        throw new Error("rate limited");
      }
      if (resp.status === 402) {
        toast.error("AI credits exhausted. Add credits in workspace settings.");
        throw new Error("payment required");
      }
      if (!resp.ok || !resp.body) throw new Error("Failed to start stream");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assembled = "";
      let done = false;

      while (!done) {
        const { done: d, value } = await reader.read();
        if (d) break;
        buffer += decoder.decode(value, { stream: true });

        let nl: number;
        while ((nl = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, nl);
          buffer = buffer.slice(nl + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line || line.startsWith(":")) continue;
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") {
            done = true;
            break;
          }
          try {
            const parsed = JSON.parse(json);
            const delta = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (delta) {
              assembled += delta;
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, content: assembled } : m))
              );
            }
          } catch {
            buffer = line + "\n" + buffer;
            break;
          }
        }
      }

      if (assembled) speak(assembled);
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        console.error(err);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId && !m.content
              ? { ...m, content: "⚠️ Sorry, I couldn't reach the assistant. Please try again." }
              : m
          )
        );
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const stopStreaming = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
  };

  return (
    <DashboardLayout title={t("nav.voice")}>
      <div className="mx-auto max-w-4xl flex flex-col gap-4">
        {/* Header card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-cyan-500/10 via-blue-500/5 to-purple-500/10 p-5"
        >
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-cyan-500/20 blur-3xl" />
          <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-purple-500/20 blur-3xl" />
          <div className="relative flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-500 glow-cyan">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold gradient-heading">
                Talk to your city
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Ask anything about air quality, traffic, hospitals, emergencies & more — by voice or text.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Quick prompts */}
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              disabled={isStreaming}
              className="text-[11px] sm:text-xs px-3 py-1.5 rounded-full border border-indigo-300 bg-indigo-50 text-indigo-700 font-medium hover:bg-indigo-100 hover:border-indigo-400 transition disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat panel */}
        <div className="flex flex-col rounded-2xl border border-white/[0.06] bg-[#020817]/70 backdrop-blur-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06] bg-white/[0.02]">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-slate-500">
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
                <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Assistant Online
            </div>
            <button
              onClick={() => {
                if (isSpeaking) stopSpeaking();
                setTtsEnabled((v) => !v);
              }}
              className={cn(
                "flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full border transition",
                ttsEnabled
                  ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-200"
                  : "border-white/10 bg-white/[0.03] text-slate-400"
              )}
              aria-label="Toggle voice output"
            >
              {ttsEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
              {ttsEnabled ? (isSpeaking ? "Speaking…" : "Voice on") : "Voice off"}
            </button>
          </div>

          <div
            ref={scrollRef}
            className="h-[52vh] sm:h-[56vh] overflow-y-auto px-3 sm:px-5 py-4 space-y-4 scroll-smooth"
          >
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex gap-2.5 sm:gap-3",
                    m.role === "user" ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  <div
                    className={cn(
                      "h-8 w-8 shrink-0 rounded-lg flex items-center justify-center",
                      m.role === "user"
                        ? "bg-gradient-to-br from-blue-500 to-purple-600"
                        : "bg-gradient-to-br from-cyan-500 to-blue-600 glow-cyan"
                    )}
                  >
                    {m.role === "user" ? (
                      <User className="h-4 w-4 text-white" />
                    ) : (
                      <Bot className="h-4 w-4 text-white" />
                    )}
                  </div>
                  <div
                    className={cn(
                      "max-w-[85%] sm:max-w-[75%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed border",
                      m.role === "user"
                        ? "bg-gradient-to-br from-blue-500/20 to-purple-500/20 border-blue-400/30 text-slate-50 rounded-tr-sm"
                        : "bg-white/[0.04] border-white/[0.06] text-slate-100 rounded-tl-sm"
                    )}
                  >
                    {m.content ? (
                      <div className="prose prose-sm prose-invert max-w-none prose-p:my-1.5 prose-ul:my-1.5 prose-strong:text-cyan-200">
                        <ReactMarkdown>{m.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <span className="inline-flex gap-1 items-center">
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce" style={{ animationDelay: "120ms" }} />
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce" style={{ animationDelay: "240ms" }} />
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Composer */}
          <div className="border-t border-white/[0.06] bg-white/[0.02] p-3 sm:p-4">
            {/* Live transcription overlay (while listening) */}
            <AnimatePresence>
              {isListening && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="mb-3 relative overflow-hidden rounded-xl border border-cyan-500/40 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 p-3"
                >
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute -inset-1 bg-[radial-gradient(circle_at_50%_0,rgba(6,182,212,0.25),transparent_60%)] animate-pulse" />
                  </div>
                  <div className="relative flex items-start gap-2.5">
                    <div className="flex items-center gap-1 mt-0.5">
                      {[0, 1, 2, 3].map((i) => (
                        <span
                          key={i}
                          className="w-0.5 rounded-full bg-cyan-400"
                          style={{
                            height: `${8 + (i % 2 ? 6 : 2)}px`,
                            animation: `voiceBar 0.9s ${i * 0.12}s ease-in-out infinite`,
                          }}
                        />
                      ))}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-300/80 font-semibold mb-0.5">
                        Listening…
                      </p>
                      <p className="text-sm text-slate-100 leading-snug min-h-[20px]">
                        <span>{finalText}</span>
                        {interimText && (
                          <span className="text-slate-400 italic"> {interimText}</span>
                        )}
                        {!finalText && !interimText && (
                          <span className="text-slate-500 italic">Speak now…</span>
                        )}
                        <span className="ml-0.5 inline-block w-1.5 h-3.5 align-middle bg-cyan-300 animate-pulse" />
                      </p>
                    </div>
                    <button
                      onClick={stopListening}
                      className="text-[11px] px-2 py-1 rounded-md border border-white/10 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200 transition shrink-0"
                    >
                      Done
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Confirm & send card (after speech ends) */}
            <AnimatePresence>
              {!isListening && pendingTranscript && !editingPending && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="mb-3 rounded-xl border border-cyan-400/40 bg-[#020817]/80 backdrop-blur-xl p-3 shadow-[0_0_30px_-12px_rgba(6,182,212,0.5)]"
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-300/90 font-semibold flex items-center gap-1.5">
                      <Check className="h-3 w-3" /> Heard you — confirm to send
                    </p>
                    <span className="text-[10px] text-slate-500">{pendingTranscript.length} chars</span>
                  </div>
                  <p className="text-sm text-slate-100 leading-relaxed mb-3 px-1">
                    "{pendingTranscript}"
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={confirmPending}
                      className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-500 text-white text-sm font-medium glow-cyan hover:brightness-110 transition"
                    >
                      <Send className="h-3.5 w-3.5" /> Send
                    </button>
                    <button
                      onClick={editPending}
                      className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-white/10 bg-white/[0.04] text-slate-200 text-sm hover:border-cyan-400/40 hover:text-cyan-200 transition"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      onClick={startListening}
                      className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-white/10 bg-white/[0.04] text-slate-200 text-sm hover:border-cyan-400/40 hover:text-cyan-200 transition"
                      aria-label="Re-record"
                    >
                      <Mic className="h-3.5 w-3.5" /> Retry
                    </button>
                    <button
                      onClick={cancelPending}
                      className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 hover:text-red-300 hover:border-red-400/40 transition"
                      aria-label="Cancel"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-end gap-2">
              {/* Mic */}
              <button
                onClick={isListening ? stopListening : startListening}
                disabled={!speechSupported || isStreaming}
                aria-label={isListening ? "Stop listening" : "Start voice input"}
                className={cn(
                  "relative h-11 w-11 shrink-0 rounded-xl flex items-center justify-center border transition-all",
                  isListening
                    ? "border-cyan-400 bg-gradient-to-br from-cyan-500 to-blue-600 text-white"
                    : "border-white/10 bg-white/[0.04] text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40",
                  (!speechSupported || isStreaming) && "opacity-50 cursor-not-allowed"
                )}
              >
                {isListening && (
                  <span className="absolute inset-0 rounded-xl bg-cyan-400/40 animate-ping" />
                )}
                {isListening ? <MicOff className="h-4 w-4 relative" /> : <Mic className="h-4 w-4 relative" />}
              </button>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder={isListening ? "Listening…" : "Ask about air quality, traffic, hospitals…"}
                rows={1}
                className="flex-1 resize-none max-h-32 rounded-xl bg-white/[0.04] border border-white/10 focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition"
              />

              {isStreaming ? (
                <button
                  onClick={stopStreaming}
                  aria-label="Stop"
                  className="h-11 w-11 shrink-0 rounded-xl flex items-center justify-center bg-red-500/20 border border-red-400/40 text-red-300 hover:bg-red-500/30 transition"
                >
                  <Square className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={() => sendMessage()}
                  disabled={!input.trim()}
                  aria-label="Send"
                  className="h-11 w-11 shrink-0 rounded-xl flex items-center justify-center bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-500 text-white glow-cyan disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 transition"
                >
                  {isStreaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </button>
              )}
            </div>

            {!speechSupported && (
              <p className="mt-2 text-[10px] text-amber-400/80">
                Voice input not supported in this browser. Use Chrome on desktop or Android for best results.
              </p>
            )}
          </div>
        </div>

        {/* Disclaimer */}
        <p className="text-[10px] sm:text-[11px] text-center text-slate-500 px-4">
          ⚠️ AI responses are for guidance only. For medical or safety emergencies, call your local emergency services immediately.
        </p>
      </div>
    </DashboardLayout>
  );
}
