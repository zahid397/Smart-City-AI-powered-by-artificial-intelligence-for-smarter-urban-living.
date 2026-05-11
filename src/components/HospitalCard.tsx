import { Phone, MapPin, Star, Bed, Siren, Navigation } from "lucide-react";
import { Hospital } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useT } from "@/i18n/LanguageProvider";

interface HospitalCardProps {
  hospital: Hospital;
  /** Optional: when provided, "Direction" opens turn-by-turn from this point */
  userLocation?: { lat: number; lng: number } | null;
  /** Optional: focus this hospital on the parent map */
  onShowOnMap?: (hospital: Hospital) => void;
}

const typeColor: Record<Hospital["type"], string> = {
  Government: "bg-secondary/15 text-secondary border-secondary/30",
  Private: "bg-primary/15 text-primary border-primary/30",
  Clinic: "bg-success/15 text-success border-success/30",
  Veterinarian: "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
};

export default function HospitalCard({ hospital, userLocation, onShowOnMap }: HospitalCardProps) {
  const t = useT();
  const handleCall = () => {
    // tel: links don't navigate on desktop browsers — fall back to a copy/toast
    const tel = hospital.phone.replace(/\s+/g, "");
    try {
      window.location.href = `tel:${tel}`;
    } catch {
      // ignore
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(tel).catch(() => undefined);
      toast.success(`Calling ${hospital.name}`, {
        description: `${tel} copied to clipboard`,
      });
    }
  };

  const handleDirections = () => {
    const dest = `${hospital.lat},${hospital.lng}`;
    let url: string;
    if (userLocation) {
      url = `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${dest}&travelmode=driving`;
    } else {
      // No origin → Google Maps uses the user's current location automatically
      url = `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=driving`;
    }
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success("Opening Google Maps", {
      description: `Directions to ${hospital.name}`,
    });
  };

  return (
    <div className="glass-card glass-card-hover p-5 animate-fade-in-up">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-base leading-tight mb-1.5 truncate">{hospital.name}</h3>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className={cn("border", typeColor[hospital.type])}>
              {hospital.type === "Veterinarian" ? `🐾 ${t("veterinarian")}` : hospital.type}
            </Badge>
            {hospital.emergency && (
              <Badge className="bg-destructive/15 text-destructive border-destructive/30 border gap-1">
                <Siren className="h-3 w-3" /> 24/7 {t("emergency")}
              </Badge>
            )}
            <Badge variant="outline" className="border-white/10 text-muted-foreground">
              {hospital.district}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-2 line-clamp-1">{hospital.address}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4 py-3 border-y border-white/5">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-warning">
            <Star className="h-3.5 w-3.5 fill-warning" />
            <span className="text-sm font-semibold">{hospital.rating}</span>
          </div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">{t("hospital.rating")}</p>
        </div>
        <div className="text-center border-x border-white/5">
          <div className="flex items-center justify-center gap-1 text-success">
            <Bed className="h-3.5 w-3.5" />
            <span className="text-sm font-semibold">{hospital.beds}</span>
          </div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">{t("hospital.bedsFree")}</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-primary">
            <MapPin className="h-3.5 w-3.5" />
            <span className="text-sm font-semibold">{hospital.distance}</span>
          </div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">{t("hospital.distance")}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          onClick={handleCall}
          className="flex-1 min-w-[7rem] gap-2 !text-white font-semibold"
          style={{ background: "linear-gradient(135deg, #2563EB, #6366F1)" }}
          aria-label={`Call ${hospital.name}`}
        >
          <Phone className="h-4 w-4" /> {t("callNow")}
        </Button>
        <Button
          type="button"
          onClick={handleDirections}
          variant="outline"
          className="flex-1 min-w-[7rem] gap-2 border-slate-200 dark:border-white/10 hover:border-cyan-500/40 hover:text-cyan-600 dark:hover:text-cyan-300"
          aria-label={`Get directions to ${hospital.name}`}
        >
          <Navigation className="h-4 w-4" /> {t("directions")}
        </Button>
        {onShowOnMap && (
          <Button
            type="button"
            onClick={() => onShowOnMap(hospital)}
            variant="ghost"
            size="sm"
            className="text-xs px-2 hover:bg-blue-50 dark:hover:bg-cyan-500/10"
            style={{ color: "#1D4ED8" }}
            aria-label={`Show ${hospital.name} on map`}
          >
            {t("showOnMap")}
          </Button>
        )}
      </div>
    </div>
  );
}
