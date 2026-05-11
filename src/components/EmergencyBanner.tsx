import { Siren, Phone } from "lucide-react";
import { emergencyContacts } from "@/data/mockData";
import { useT } from "@/i18n/LanguageProvider";

export default function EmergencyBanner() {
  const t = useT();
  return (
    <div className="glass-card p-5 border-destructive/30 bg-destructive/5 relative overflow-hidden animate-fade-in-up">
      <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-destructive/10 blur-3xl" />
      <div className="relative">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/20 text-destructive animate-pulse-glow">
            <Siren className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold">{t("emergency.hotlines")}</h3>
            <p className="text-xs text-muted-foreground">{t("emergencySubtitle")}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {emergencyContacts.map((c) => (
            <a
              key={c.name}
              href={`tel:${c.number}`}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-background/50 hover:bg-background/80 border border-white/5 transition-all hover:scale-[1.02]"
            >
              <Phone className="h-4 w-4 text-destructive shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground truncate">{c.name}</p>
                <p className="text-sm font-bold break-all leading-tight">{c.number}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
