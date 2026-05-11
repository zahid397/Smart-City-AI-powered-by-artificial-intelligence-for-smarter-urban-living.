import { useRef, useState } from "react";
import { MapPin, Send, Image as ImageIcon, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { analyzeWithAI } from "@/utils/aiClient";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { notificationsStore } from "@/utils/notificationsStore";
import { useNavigate } from "react-router-dom";
import { useT } from "@/i18n/LanguageProvider";

const categories = [
  "Road Damage",
  "Waste Management",
  "Waterlogging",
  "Safety Hazard",
  "Electricity",
  "Other",
];

interface ReportFormProps {
  onSubmitted: () => void;
}

export default function ReportForm({ onSubmitted }: ReportFormProps) {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const t = useT();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [location, setLocation] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image too large", { description: "Max 5 MB." });
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const clearPhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const requireAuth = (action: string): boolean => {
    if (authLoading) {
      toast.message("Checking your session…", { description: "Please wait a moment." });
      return false;
    }
    if (!user) {
      toast.error(`Sign in required to ${action}`, {
        description: "You need an account to submit and track reports.",
        action: { label: "Sign in", onClick: () => navigate("/auth") },
      });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth("submit a report")) return;
    if (!title.trim()) {
      toast.error("Title is required", { description: "Give your report a short, clear title." });
      return;
    }
    if (!location.trim()) {
      toast.error("Location is required", { description: "e.g. Mirpur 10, Dhaka" });
      return;
    }
    if (description.trim().length < 50) {
      toast.error("Description too short", {
        description: `Add ${50 - description.trim().length} more character(s) — minimum 50 for AI analysis.`,
      });
      return;
    }
    setLoading(true);
    setAiResponse(null);
    try {
      // 1. Upload photo (if attached)
      let photo_url: string | null = null;
      if (photoFile) {
        setUploadingPhoto(true);
        // Only allow safe image MIME types -> map to safe fixed extension.
        // The bucket also enforces this server-side via allowed_mime_types.
        const mimeToExt: Record<string, string> = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
          "image/gif": "gif",
        };
        const ext = mimeToExt[photoFile.type];
        if (!ext) {
          setUploadingPhoto(false);
          throw new Error("Unsupported image type. Use JPG, PNG, WebP or GIF.");
        }
        const path = `${user!.id}/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("report-photos")
          .upload(path, photoFile, { contentType: photoFile.type, upsert: false });
        setUploadingPhoto(false);
        if (upErr) throw new Error(`Photo upload failed: ${upErr.message}`);
        const { data: pub } = supabase.storage.from("report-photos").getPublicUrl(path);
        photo_url = pub.publicUrl;
      }

      // 2. Get AI triage
      const aiText = `Title: ${title}\nCategory: ${category}\nLocation: ${location}\nPriority: ${priority}\nDescription: ${description}`;
      const ai = await analyzeWithAI("city", aiText);

      // 3. Insert into DB (RLS also enforces user_id = auth.uid())
      const { error } = await supabase.from("city_reports").insert({
        user_id: user!.id,
        title,
        category,
        location,
        priority,
        description,
        status: "Under Review",
        ai_response: ai.message,
        photo_url,
      });
      if (error) throw error;

      setAiResponse(ai.message);
      toast.success("Report submitted successfully");
      notificationsStore.add(user!.id, {
        type: "city",
        title: `Report filed: ${title}`,
        message: ai.message.length > 180 ? `${ai.message.slice(0, 180)}…` : ai.message,
      });
      setTitle("");
      setLocation("");
      setDescription("");
      clearPhoto();
      onSubmitted();
    } catch (e: any) {
      toast.error(e?.message || "Failed to submit report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4">
      {!authLoading && !user && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 flex items-start justify-between gap-3">
          <div className="text-xs text-amber-200">
            <p className="font-semibold mb-0.5">{t("report.signinTitle")}</p>
            <p className="text-amber-200/80">{t("report.signinDesc")}</p>
          </div>
          <Button type="button" size="sm" variant="outline" className="border-amber-500/40 text-amber-200 hover:bg-amber-500/10" onClick={() => navigate("/auth")}>
            {t("signIn")}
          </Button>
        </div>
      )}
      <div>
        <Label htmlFor="title" className="text-xs uppercase tracking-wider text-muted-foreground">
          {t("issueTitle")}
        </Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Large pothole on Main Street"
          className="mt-1.5 bg-background/40 border-white/10"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">{t("category")}</Label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 w-full h-10 rounded-md border border-white/10 bg-background/40 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {categories.map((c) => (
              <option key={c} value={c} className="bg-card">
                {t(`report.cat.${c.replace(/\s+/g, "")}`, c)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="location" className="text-xs uppercase tracking-wider text-muted-foreground">
            {t("location")}
          </Label>
          <div className="relative mt-1.5">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Mirpur 10, Dhaka"
              className="pl-9 bg-background/40 border-white/10"
            />
          </div>
        </div>
      </div>

      <div>
        <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">{t("priority")}</Label>
        <div className="grid grid-cols-3 gap-2">
          {(["Low", "Medium", "High"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriority(p)}
              className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                priority === p
                  ? p === "High"
                    ? "bg-destructive/20 text-destructive border-destructive/40"
                    : p === "Medium"
                    ? "bg-warning/20 text-warning border-warning/40"
                    : "bg-success/20 text-success border-success/40"
                  : "border-white/10 text-muted-foreground hover:border-white/20"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <Label htmlFor="desc" className="text-xs uppercase tracking-wider text-muted-foreground">
            Description
          </Label>
          <span className={`text-[11px] font-semibold tabular-nums ${
            description.trim().length >= 50 ? "text-success" : "text-amber-400"
          }`}>
            {description.trim().length}/50 min
          </span>
        </div>
        <Textarea
          id="desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the issue in detail (at least 50 characters so the AI can analyze it properly)…"
          rows={4}
          className="bg-background/40 border-white/10 resize-none"
        />
        <div className="mt-1.5 h-1 w-full rounded-full bg-white/5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              description.trim().length >= 50 ? "bg-success" : "bg-amber-400"
            }`}
            style={{ width: `${Math.min(100, (description.trim().length / 50) * 100)}%` }}
          />
        </div>
      </div>

      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoSelect}
          className="hidden"
        />
        {photoPreview ? (
          <div className="relative rounded-xl overflow-hidden border border-white/10 bg-background/40">
            <img src={photoPreview} alt="Selected report photo preview" className="w-full max-h-56 object-cover" />
            <button
              type="button"
              onClick={clearPhoto}
              className="absolute top-2 right-2 h-8 w-8 rounded-full bg-background/80 backdrop-blur border border-white/20 flex items-center justify-center text-white hover:bg-destructive/80 transition-colors"
              aria-label="Remove photo"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="absolute bottom-2 left-2 text-xs px-2 py-1 rounded-md bg-background/80 backdrop-blur border border-white/10 text-white truncate max-w-[70%]">
              {photoFile?.name}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-white/10 text-muted-foreground hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-colors"
          >
            <ImageIcon className="h-4 w-4" />
            <span className="text-sm">Attach Photo (optional)</span>
          </button>
        )}
      </div>

      <Button
        type="submit"
        disabled={loading}
        className="w-full bg-gradient-primary text-primary-foreground gap-2 h-11"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> {uploadingPhoto ? "Uploading photo…" : "AI is analyzing..."}
          </>
        ) : (
          <>
            <Send className="h-4 w-4" /> {t("submitReport")}
          </>
        )}
      </Button>

      {aiResponse && (
        <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 animate-fade-in">
          <p className="text-xs uppercase tracking-wider text-primary mb-1.5 font-semibold">{t("report.aiAck")}</p>
          <p className="text-sm">{aiResponse}</p>
        </div>
      )}
    </form>
  );
}
