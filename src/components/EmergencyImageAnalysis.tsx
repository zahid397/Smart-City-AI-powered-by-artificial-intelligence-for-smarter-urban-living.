import { useRef, useState } from "react";
import {
  Upload,
  ImageIcon,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  PhoneCall,
  ShieldAlert,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useSettings } from "@/hooks/useSettings";

type Severity = "safe" | "caution" | "danger";

interface AnalysisResult {
  severity: Severity;
  label: string;
  confidence: number;
  suggestions: string[];
}

const MOCK_RESULTS: AnalysisResult[] = [
  {
    severity: "danger",
    label: "Possible fire / smoke detected",
    confidence: 92,
    suggestions: [
      "Evacuate the area immediately",
      "Stay low to avoid smoke inhalation",
      "Call fire emergency services (101)",
      "Do not use elevators",
    ],
  },
  {
    severity: "caution",
    label: "Minor injury / medical attention advised",
    confidence: 78,
    suggestions: [
      "Apply basic first aid if trained",
      "Keep the affected person calm and still",
      "Contact a nearby clinic or hospital",
      "Monitor for worsening symptoms",
    ],
  },
  {
    severity: "safe",
    label: "No immediate danger detected",
    confidence: 88,
    suggestions: [
      "Continue to monitor the situation",
      "Keep emergency contacts handy",
      "Save the image for reference",
    ],
  },
];

const MOCK_EMERGENCY_NUMBER = "112";

export default function EmergencyImageAnalysis() {
  const { vibrate } = useSettings();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [callOpen, setCallOpen] = useState(false);

  const handleFile = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    setResult(null);
    runAnalysis();
  };

  const runAnalysis = () => {
    setAnalyzing(true);
    vibrate(20);
    // Mock async analysis
    setTimeout(() => {
      const mock = MOCK_RESULTS[Math.floor(Math.random() * MOCK_RESULTS.length)];
      setResult(mock);
      setAnalyzing(false);
      vibrate(mock.severity === "danger" ? [60, 40, 60] : 30);
      toast.success("Analysis complete", {
        description: mock.label,
      });
      if (mock.severity === "danger") {
        // Trigger mock auto-call confirmation
        setTimeout(() => setCallOpen(true), 500);
      }
    }, 1600);
  };

  const reset = () => {
    setPreview(null);
    setResult(null);
    setAnalyzing(false);
  };

  const sevStyle = (s: Severity) =>
    s === "danger"
      ? "bg-red-50 border-red-200 text-red-700"
      : s === "caution"
      ? "bg-amber-50 border-amber-200 text-amber-700"
      : "bg-emerald-50 border-emerald-200 text-emerald-700";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex items-start gap-3 mb-4">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow shadow-indigo-500/30">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-slate-900">AI Emergency Image Analysis</h2>
          <p className="text-sm text-slate-500">
            Upload a photo of the situation. Our AI will analyze it and suggest next steps.
          </p>
        </div>
      </div>

      {!preview ? (
        <label
          htmlFor="emergency-upload"
          className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50 transition-colors rounded-2xl p-8 cursor-pointer text-center"
        >
          <div className="h-12 w-12 rounded-xl bg-white border border-indigo-200 flex items-center justify-center">
            <Upload className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">Click to upload an image</p>
            <p className="text-xs text-slate-500 mt-1">PNG, JPG up to ~10MB</p>
          </div>
          <input
            ref={inputRef}
            id="emergency-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
            <img src={preview} alt="Uploaded preview" className="w-full h-64 object-cover" />
            <button
              onClick={reset}
              aria-label="Remove image"
              className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/90 hover:bg-white text-slate-700 flex items-center justify-center shadow"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-col">
            {analyzing && (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 p-6 rounded-xl bg-slate-50 border border-slate-200">
                <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
                <p className="text-sm font-semibold text-slate-700">Analyzing image…</p>
                <p className="text-xs text-slate-500">Running AI safety checks</p>
              </div>
            )}

            {result && !analyzing && (
              <div className="space-y-3">
                <div className={`rounded-xl border p-4 ${sevStyle(result.severity)}`}>
                  <div className="flex items-center gap-2 mb-1">
                    {result.severity === "safe" ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <AlertTriangle className="h-5 w-5" />
                    )}
                    <span className="text-xs font-bold uppercase tracking-wider">
                      {result.severity}
                    </span>
                    <span className="ml-auto text-xs font-semibold">
                      {result.confidence}% confidence
                    </span>
                  </div>
                  <p className="font-semibold">{result.label}</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-2">
                    Suggested actions
                  </p>
                  <ul className="space-y-1.5">
                    {result.suggestions.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button onClick={reset} variant="outline">
                    <ImageIcon className="h-4 w-4 mr-2" />
                    Upload another
                  </Button>
                  <Button
                    onClick={() => setCallOpen(true)}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    <PhoneCall className="h-4 w-4 mr-2" />
                    Call emergency contact
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mock auto-call confirmation */}
      <AlertDialog open={callOpen} onOpenChange={setCallOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" /> Danger detected
            </AlertDialogTitle>
            <AlertDialogDescription>
              Our AI has detected a potentially dangerous situation. Do you want to call your
              emergency contact ({MOCK_EMERGENCY_NUMBER})?
              <br />
              <span className="block mt-2 text-xs text-slate-500">
                ⚠️ This is a demo — no real call will be placed. Stay safe and contact local
                emergency services if you're in real danger.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => vibrate(15)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                vibrate([80, 40, 80]);
                toast.success(`Mock call placed to ${MOCK_EMERGENCY_NUMBER}`, {
                  description: "Stay calm. Help is on the way (demo).",
                });
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              <PhoneCall className="h-4 w-4 mr-2" /> Call now
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
