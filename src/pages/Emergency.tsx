import { useMemo, useState } from "react";
import { Siren, Heart, Droplets, MapPin, LocateFixed, Loader2, SlidersHorizontal, X, Wallet } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useT } from "@/i18n/LanguageProvider";
import EmergencyBanner from "@/components/EmergencyBanner";
import EmergencyImageAnalysis from "@/components/EmergencyImageAnalysis";
import HospitalCard from "@/components/HospitalCard";
import HospitalsMap from "@/components/HospitalsMap";
import { hospitals, emergencyContacts, Hospital, getHospitalBudget } from "@/data/mockData";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";

const filters = ["All", "Government", "Private", "Vet/Pet", "Emergency Only"] as const;
type Filter = typeof filters[number];

const districts = ["All Districts", ...Array.from(new Set(hospitals.map((h) => h.district)))];

const medicalSteps = [
  "Stay calm and assess the situation",
  "Call emergency services (199) immediately",
  "Do not move severely injured persons",
  "Apply basic first aid if trained",
  "Stay with the patient until help arrives",
];

const floodSteps = [
  "Move to higher ground immediately",
  "Avoid walking through moving water",
  "Disconnect electricity at the main panel",
  "Keep emergency kit and documents ready",
  "Listen to local emergency broadcasts",
];

const colorMap: Record<string, string> = {
  secondary: "from-secondary/20 to-secondary/5 text-secondary",
  destructive: "from-destructive/20 to-destructive/5 text-destructive",
  warning: "from-warning/20 to-warning/5 text-warning",
  success: "from-success/20 to-success/5 text-success",
};

// Haversine — km between two lat/lng pairs
function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export default function Emergency() {
  const t = useT();
  const BUDGET_MAX = 50000;
  const [filter, setFilter] = useState<Filter>("All");
  const [district, setDistrict] = useState<string>("All Districts");
  const [budget, setBudget] = useState<number>(BUDGET_MAX);
  const [selected, setSelected] = useState<Hospital | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const budgetActive = budget < BUDGET_MAX;
  const activeFilterCount =
    (filter !== "All" ? 1 : 0) + (district !== "All Districts" ? 1 : 0) + (budgetActive ? 1 : 0);

  const filtered = useMemo(() => {
    let list = hospitals;
    if (district !== "All Districts") list = list.filter((h) => h.district === district);
    if (filter === "Government") list = list.filter((h) => h.type === "Government");
    else if (filter === "Private") list = list.filter((h) => h.type === "Private");
    else if (filter === "Vet/Pet") list = list.filter((h) => h.type === "Veterinarian");
    else if (filter === "Emergency Only") list = list.filter((h) => h.emergency);
    if (budgetActive) list = list.filter((h) => getHospitalBudget(h) <= budget);

    if (userLocation) {
      list = list
        .map((h) => {
          const km = haversineKm(userLocation, { lat: h.lat, lng: h.lng });
          return { ...h, distance: `${km.toFixed(1)} km` };
        })
        .sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
    }
    return list;
  }, [filter, district, budget, budgetActive, userLocation]);

  const requestLocation = () => {
    if (!("geolocation" in navigator)) {
      toast.error("Geolocation not supported in this browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
        toast.success("Location detected", {
          description: "Hospitals are now sorted by distance from you.",
        });
      },
      (err) => {
        setLocating(false);
        toast.error("Couldn't get your location", {
          description: err.message || "Permission denied or unavailable",
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60_000 },
    );
  };

  return (
    <DashboardLayout title={t("nav.emergency")}>
      <div className="space-y-6">
        <div className="flex items-center gap-3 animate-fade-in-up">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-destructive/20 to-destructive/5 text-destructive flex items-center justify-center animate-pulse-glow">
            <Siren className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{t("emergencyHelp")}</h1>
            <p className="text-sm text-muted-foreground">{t("emergencyHelpSubtitle")}</p>
          </div>
          <Button
            type="button"
            onClick={requestLocation}
            disabled={locating}
            variant="outline"
            className="border-cyan-500/30 hover:border-cyan-400 hover:bg-cyan-500/10 text-cyan-300 gap-2"
          >
            {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}
            {userLocation ? "Re-locate" : "Use my location"}
          </Button>
        </div>

        <EmergencyBanner />

        <EmergencyImageAnalysis />

        {/* Contact grid */}
        <div>
          <h3 className="font-semibold mb-3">{t("emergencyContacts")}</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {emergencyContacts.map((c, i) => {
              const isIntl = c.number === "112";
              if (isIntl) {
                return (
                  <a
                    key={c.name}
                    href="tel:112"
                    className="rounded-2xl p-5 animate-fade-in-up shadow-lg col-span-2 md:col-span-1"
                    style={{
                      background: "linear-gradient(135deg, #7C3AED, #6D28D9)",
                      animationDelay: `${i * 80}ms`,
                    }}
                  >
                    <p className="text-[10px] uppercase tracking-widest font-bold text-white/90">{t("intlEmergency")}</p>
                    <p className="font-bold leading-none mt-2" style={{ color: "#FFFFFF", fontSize: 48 }}>112</p>
                    <p className="text-xs text-white/90 mt-2 leading-snug">{t("intlEmergencyDesc")}</p>
                    <span
                      className="mt-3 inline-flex items-center justify-center w-full rounded-lg py-2 text-sm font-bold"
                      style={{ background: "#FFFFFF", color: "#7C3AED" }}
                    >
                      {t("call112")}
                    </span>
                  </a>
                );
              }
              return (
                <a
                  key={c.name}
                  href={`tel:${c.number}`}
                  className={cn(
                    "glass-card glass-card-hover p-5 bg-gradient-to-br animate-fade-in-up",
                    colorMap[c.color],
                  )}
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="h-10 w-10 rounded-xl bg-background/40 flex items-center justify-center mb-3">
                    <c.icon className="h-5 w-5" />
                  </div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground truncate">{c.name}</p>
                  <p className="text-2xl font-bold mt-1 break-all leading-tight">{c.number}</p>
                </a>
              );
            })}
          </div>
        </div>

        {/* Live map */}
        <HospitalsMap
          hospitals={filtered}
          selected={selected}
          userLocation={userLocation}
          height={360}
        />

        {/* Hospitals */}
        <div>
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <h3 className="font-semibold flex items-center gap-2">
              <MapPin className="h-4 w-4 text-cyan-400" />
              {t("nearbyHospitals")}
              <span className="text-xs font-normal text-muted-foreground">
                ({filtered.length} found{userLocation ? " · sorted by distance" : ""})
              </span>
            </h3>

            {/* Mobile: filter toggle button. Desktop: inline filters */}
            <div className="flex items-center gap-2 sm:hidden">
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setFilter("All");
                    setDistrict("All Districts");
                  }}
                  className="text-xs text-muted-foreground hover:text-cyan-300 inline-flex items-center gap-1"
                >
                  <X className="h-3 w-3" /> Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                aria-expanded={filtersOpen}
                aria-controls="hospital-filters-panel"
                className={cn(
                  "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all",
                  filtersOpen || activeFilterCount > 0
                    ? "bg-gradient-primary text-primary-foreground border-transparent shadow-[0_0_20px_rgba(56,189,248,0.35)]"
                    : "border-white/10 text-slate-200 hover:border-white/20 bg-white/[0.04]",
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="ml-0.5 h-4 min-w-4 px-1 rounded-full bg-background/30 text-[10px] font-bold flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

            <div className="hidden sm:flex flex-wrap items-center gap-2">
              <FilterControls
                district={district}
                setDistrict={setDistrict}
                filter={filter}
                setFilter={setFilter}
              />
            </div>
          </div>

          {/* Mobile collapsible panel */}
          {filtersOpen && (
            <div
              id="hospital-filters-panel"
              className="sm:hidden glass-card p-3 mb-3 animate-fade-in-up flex flex-wrap gap-2"
            >
              <FilterControls
                district={district}
                setDistrict={setDistrict}
                filter={filter}
                setFilter={setFilter}
              />
            </div>
          )}

          {/* Budget slider — always visible */}
          <div className="glass-card p-4 mb-3">
            <div className="flex items-center justify-between mb-2 gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-cyan-400" />
                <span className="text-sm font-semibold">Treatment Budget</span>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground">approx ৳</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tabular-nums">
                  {budget >= BUDGET_MAX ? "Any" : `≤ ৳${budget.toLocaleString()}`}
                </span>
                {budgetActive && (
                  <button type="button" onClick={() => setBudget(BUDGET_MAX)}
                    className="text-[10px] text-muted-foreground hover:text-cyan-300 inline-flex items-center gap-1">
                    <X className="h-3 w-3" /> Reset
                  </button>
                )}
              </div>
            </div>
            <Slider value={[budget]} min={500} max={BUDGET_MAX} step={500}
              onValueChange={(v) => setBudget(v[0])}
              aria-label="Filter hospitals by approximate treatment budget" />
            <div className="flex justify-between text-[10px] text-muted-foreground mt-1.5">
              <span>৳500</span><span>৳{BUDGET_MAX.toLocaleString()}+</span>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="glass-card p-10 text-center text-muted-foreground text-sm">
              No hospitals match your filters. Try widening your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((h) => (
                <HospitalCard
                  key={h.id}
                  hospital={h}
                  userLocation={userLocation}
                  onShowOnMap={(hh) => {
                    setSelected(hh);
                    // Scroll the map into view
                    document.querySelector('iframe[title="Hospitals map"]')?.scrollIntoView({
                      behavior: "smooth",
                      block: "center",
                    });
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Checklists */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Checklist
            icon={Heart}
            color="destructive"
            title="Medical Emergency"
            steps={medicalSteps}
          />
          <Checklist
            icon={Droplets}
            color="secondary"
            title="Flood Emergency"
            steps={floodSteps}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}

function FilterControls({
  district,
  setDistrict,
  filter,
  setFilter,
}: {
  district: string;
  setDistrict: (v: string) => void;
  filter: Filter;
  setFilter: (v: Filter) => void;
}) {
  const t = useT();
  const labelFor = (f: Filter) => {
    if (f === "Vet/Pet") return `🐾 ${t("veterinarian")}`;
    if (f === "All") return t("all");
    return f;
  };
  return (
    <>
      <select
        value={district}
        onChange={(e) => setDistrict(e.target.value)}
        className="px-3 py-1.5 rounded-full text-xs font-medium border border-white/10 bg-background text-slate-700 dark:text-slate-200 hover:border-white/20 focus:outline-none focus:border-cyan-500/50"
        aria-label="Filter by district"
      >
        {districts.map((d) => (
          <option key={d} value={d} className="bg-background">
            {d}
          </option>
        ))}
      </select>
      {filters.map((f) => (
        <button
          key={f}
          type="button"
          onClick={() => setFilter(f)}
          className={cn(
            "px-3 py-1.5 rounded-full text-xs font-medium border transition-all",
            filter === f
              ? "bg-gradient-primary text-primary-foreground border-transparent"
              : "border-white/10 text-muted-foreground hover:border-white/20",
          )}
        >
          {labelFor(f)}
        </button>
      ))}
    </>
  );
}

function Checklist({ icon: Icon, color, title, steps }: any) {
  return (
    <div className="glass-card p-6 animate-fade-in-up">
      <div className="flex items-center gap-3 mb-4">
        <div className={cn("h-10 w-10 rounded-xl bg-gradient-to-br flex items-center justify-center", colorMap[color])}>
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="font-semibold">{title} Checklist</h3>
      </div>
      <ol className="space-y-3">
        {steps.map((s: string, i: number) => (
          <li key={i} className="flex items-start gap-3 text-sm">
            <span className={cn(
              "h-6 w-6 shrink-0 rounded-full flex items-center justify-center text-xs font-bold bg-gradient-to-br",
              colorMap[color],
            )}>
              {i + 1}
            </span>
            <span className="pt-0.5">{s}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
