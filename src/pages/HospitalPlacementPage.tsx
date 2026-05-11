import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Building2, Info, AlertTriangle, ChevronDown, MapPin, Hospital, Droplets,
  Loader2, Sparkles, Globe, Search, BarChart3,
} from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import { useT } from '@/i18n/LanguageProvider';
import HospitalPlacement from '@/components/HospitalPlacement';
import {
  AREAS,
  matchCoordsToArea,
  type AreaFactors,
  type PlacementResult,
} from '@/data/hospitalPlacementData';
import { HoloCube3D } from '@/components/effects';
import SubscriptionPlans from '@/components/SubscriptionPlans';

interface HistoryEntry {
  area: AreaFactors;
  result: PlacementResult;
}

type LocationStatus = 'idle' | 'gps-loading' | 'ip-loading' | 'resolved' | 'manual';

const WEIGHTS = [
  { label: 'Population Density', weight: 25, positive: true },
  { label: 'Healthcare Gap', weight: 25, positive: true },
  { label: 'Road Accessibility', weight: 20, positive: true },
  { label: 'Flood Risk', weight: 12, positive: false },
  { label: 'Water Quality', weight: 10, positive: true },
  { label: 'Air Pollution', weight: 8, positive: false },
];

const LOCATION_KEYWORDS: Record<string, string[]> = {
  mirpur: ['mirpur', 'mirpur 10', 'mirpur-10', 'pallabi', 'kazipara', 'shewrapara'],
  badda: ['badda', 'middle badda', 'uttar badda', 'bashundhara', 'vatara', 'rampura'],
  demra: ['demra', 'jatrabari', 'shanir akhra', 'matuail', 'sarulia'],
  shyamoli: ['shyamoli', 'mohammadpur', 'adabor', 'kallyanpur', 'gabtoli'],
  dhanmondi: ['dhanmondi', 'kalabagan', 'zigatola', 'new market', 'lalmatia'],
  uttara: ['uttara', 'airport', 'dakshinkhan', 'turag', 'diabari'],
  gazipur: ['gazipur', 'tongi', 'joydebpur', 'kaliakair'],
  narayanganj: ['narayanganj', 'siddhirganj', 'fatullah', 'sonargaon'],
  savar: ['savar', 'ashulia', 'dhamrai', 'jahangirnagar'],
  chattogram: ['chattogram', 'chittagong', 'ctg', 'agrabad', 'pahartali'],
  sylhet: ['sylhet', 'sreemangal', 'moulvibazar', 'beanibazar'],
  rajshahi: ['rajshahi', 'boalia', 'paba', 'natore'],
  khulna: ['khulna', 'sonadanga', 'daulatpur', 'bagerhat'],
  barishal: ['barishal', 'barisal', 'bakerganj', 'jhalokathi'],
  rangpur: ['rangpur', 'dinajpur', 'saidpur', 'kurigram'],
  mymensingh: ['mymensingh', 'jamalpur', 'netrokona', 'trishal'],
};

function matchManualArea(input: string): AreaFactors | null {
  const q = input.trim().toLowerCase();
  if (!q) return null;
  const direct = AREAS.find((area) => q.includes(area.name.toLowerCase()) || area.name.toLowerCase().includes(q));
  if (direct) return direct;
  const keywordMatch = Object.entries(LOCATION_KEYWORDS).find(([, words]) =>
    words.some((word) => q.includes(word) || word.includes(q)),
  );
  return keywordMatch ? AREAS.find((area) => area.id === keywordMatch[0]) ?? null : null;
}

function scrollToAnalysis() {
  // Wait for state/layout to settle before scrolling
  requestAnimationFrame(() => {
    setTimeout(() => {
      const el = document.getElementById('analysis-section');
      if (!el) return;
      const headerOffset = 88; // sticky navbar/header buffer
      const top = el.getBoundingClientRect().top + window.pageYOffset - headerOffset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      // Brief highlight pulse for feedback
      el.classList.add('ring-2', 'ring-cyan-400/40', 'rounded-2xl', 'transition-all');
      window.setTimeout(() => {
        el.classList.remove('ring-2', 'ring-cyan-400/40');
      }, 1400);
    }, 150);
  });
}

export default function HospitalPlacementPage() {
  const t = useT();
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('idle');
  const [detectedArea, setDetectedArea] = useState<string | null>(null);
  const [manualLocation, setManualLocation] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [methodOpen, setMethodOpen] = useState(false);

  const selectedAreaData = selectedArea ? AREAS.find((area) => area.id === selectedArea) ?? null : null;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const handleAreaSelect = (areaId: string) => {
    const area = AREAS.find((item) => item.id === areaId);
    setSelectedArea(areaId);
    setLocationStatus('manual');
    setDetectedArea(null);
    if (area) setManualLocation(area.name);
    scrollToAnalysis();
  };

  const applyManualLocation = (value = manualLocation) => {
    const matched = matchManualArea(value) ?? AREAS[0];
    handleAreaSelect(matched.id);
  };

  const handleGPS = async () => {
    if (!('geolocation' in navigator)) {
      setLocationStatus('idle');
      showToast('GPS unavailable — please pick your area below');
      return;
    }

    setLocationStatus('gps-loading');
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 8000,
          enableHighAccuracy: false,
          maximumAge: 60_000,
        }),
      );
      const areaId = matchCoordsToArea(pos.coords.latitude, pos.coords.longitude);
      const area = AREAS.find((item) => item.id === areaId);
      setSelectedArea(areaId);
      setDetectedArea(areaId);
      setLocationStatus('resolved');
      if (area) setManualLocation(area.name);
      scrollToAnalysis();
    } catch {
      setLocationStatus('idle');
      showToast('GPS unavailable — please pick your area below');
    }
  };

  const handleIP = async () => {
    setLocationStatus('ip-loading');
    try {
      const res = await fetch('https://ipapi.co/json/');
      if (!res.ok) throw new Error('IP lookup unavailable');
      const data = await res.json();
      const city = String(data.city || '').toLowerCase();
      const lat = Number(data.latitude);
      const lng = Number(data.longitude);
      const cityMatch = matchManualArea(city);
      const areaId = cityMatch?.id ?? (Number.isFinite(lat) && Number.isFinite(lng) ? matchCoordsToArea(lat, lng) : null);

      if (areaId) {
        const area = AREAS.find((item) => item.id === areaId);
        setSelectedArea(areaId);
        setDetectedArea(areaId);
        setLocationStatus('resolved');
        if (area) setManualLocation(area.name);
        scrollToAnalysis();
      } else {
        setLocationStatus('idle');
        showToast('Location estimated — please confirm your area below');
      }
    } catch {
      setLocationStatus('idle');
      showToast('IP detection unavailable — please pick an area below');
    }
  };

  const handleResult = (area: AreaFactors, result: PlacementResult) => {
    setHistory((prev) => {
      const filtered = prev.filter((entry) => entry.area.id !== area.id);
      return [{ area, result }, ...filtered].slice(0, 3);
    });
  };

  const floodColor =
    selectedAreaData?.floodZone === 'High' ? 'text-red-400' :
    selectedAreaData?.floodZone === 'Moderate' ? 'text-amber-400' : 'text-green-400';

  return (
    <DashboardLayout title={t("nav.placement")}>
      <div className="placement-page space-y-6 rounded-3xl border border-cyan-500/10 p-4 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-on-dark-subtle hover:text-cyan-400 transition-colors mb-3"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
            <p className="text-[11px] uppercase tracking-[0.2em] text-on-dark-muted">SmartLife AI / Smart Planning</p>
            <h1 className="text-2xl md:text-3xl font-bold mt-1 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Smart Hospital Placement
            </h1>
            <p className="text-sm text-on-dark-subtle mt-1">
              AI-assisted decision support for healthcare facility planning in Dhaka
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-full px-3 py-1.5">
              <Info className="h-3.5 w-3.5" />
              {t("plan.howWorks")}
            </span>
            <span className="text-[10px] text-amber-400/70">{t("plan.notAutomated")}</span>
          </div>
        </div>

        <div className="placement-hero relative overflow-hidden rounded-2xl border border-cyan-500/20">
          <div
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(rgba(6,182,212,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.18) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
              maskImage: 'radial-gradient(circle at 50% 50%, black 30%, transparent 80%)',
            }}
          />
          <div className="relative grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6 items-center p-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-cyan-300/80 bg-cyan-500/10 border border-cyan-500/20 rounded-full px-3 py-1 mb-3">
                <Sparkles className="h-3 w-3" /> Live AI Engine
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-on-dark leading-tight">
                Holographic Placement Intelligence
              </h2>
              <p className="text-sm text-on-dark-muted mt-2 max-w-md">
                Real-time multi-factor analysis across population, mobility, environment and healthcare
                coverage — visualized as a rotating decision core.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                {['Population', 'Mobility', 'Climate', 'Coverage'].map((label) => (
                  <span key={label} className="text-[10px] uppercase tracking-wider text-cyan-200/80 bg-white/5 border border-white/10 rounded-md px-2 py-1">
                    {label}
                  </span>
                ))}
              </div>
            </div>
            <HoloCube3D size={200} className="h-[260px] w-[260px] md:h-[280px] md:w-[280px]" />
          </div>
        </div>

        <LocationSelector
          value={manualLocation}
          onChange={setManualLocation}
          onManualSearch={applyManualLocation}
          onAreaSelect={handleAreaSelect}
          onUseGps={handleGPS}
          onUseIp={handleIP}
          locationStatus={locationStatus}
          detectedArea={detectedArea}
          selectedArea={selectedArea}
        />

        <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-2xl p-5">
          <div className="flex items-start gap-3 mb-3">
            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-2.5 shrink-0">
              <Building2 className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-bold text-on-dark">{t("plan.howWorks")}</h3>
              <p className="text-xs text-on-dark-subtle mt-0.5">
                This system analyzes 6 key factors with weighted scoring to generate a suitability recommendation.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { n: '1', t: 'Select Area', d: 'choose a neighborhood or district' },
              { n: '2', t: 'Review Factors', d: 'see environmental + demographic data' },
              { n: '3', t: 'Get Recommendation', d: 'AI scoring with explanation' },
            ].map((step) => (
              <div key={step.n} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                <span className="h-6 w-6 shrink-0 rounded-full bg-cyan-500/20 text-cyan-400 text-xs font-bold flex items-center justify-center">
                  {step.n}
                </span>
                <div>
                  <p className="text-xs font-semibold text-on-dark">{step.t}</p>
                  <p className="text-[10px] text-on-dark-subtle">{step.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6">
          <div className="lg:sticky lg:top-20 lg:self-start">
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6">
              <h2 className="text-sm font-bold text-on-dark mb-4 flex items-center gap-2">
                <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-2">
                  <MapPin className="h-4 w-4 text-cyan-400" />
                </div>
                Area Selection & Factors
              </h2>
              <HospitalPlacement
                selectedAreaId={selectedArea}
                onAreaChange={handleAreaSelect}
                onResult={handleResult}
              />
            </div>
          </div>

          <div className="space-y-6">
            {selectedAreaData ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <StatCard icon={<MapPin className="h-4 w-4 text-cyan-400" />} label="Population" value={selectedAreaData.population} />
                <StatCard icon={<Hospital className="h-4 w-4 text-cyan-400" />} label="Hospitals Nearby" value={String(selectedAreaData.hospitalCount)} />
                <StatCard icon={<MapPin className="h-4 w-4 text-cyan-400" />} label="Nearest Hospital" value={`${selectedAreaData.nearestHospitalKm} km`} />
                <StatCard icon={<Droplets className={`h-4 w-4 ${floodColor}`} />} label="Flood Zone" value={selectedAreaData.floodZone} valueClass={floodColor} />
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm text-on-dark-subtle">
                Select any area above to preview population, hospital access, and flood-zone factors.
              </div>
            )}

            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6">
              <h2 className="text-sm font-bold text-on-dark mb-4">{t("plan.scoreHistory")}</h2>
              {history.length === 0 ? (
                <p className="text-xs text-on-dark-subtle">
                  Analyze an area to begin building comparison history. Up to 3 most recent analyses are shown here.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-[10px] uppercase tracking-wider text-on-dark-muted border-b border-white/10">
                        <th className="text-left py-2 font-semibold">{t("plan.area")}</th>
                        <th className="text-left py-2 font-semibold">{t("plan.score")}</th>
                        <th className="text-left py-2 font-semibold">{t("plan.recommendation")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((entry) => {
                        const active = entry.area.id === selectedArea;
                        return (
                          <tr key={entry.area.id} className={`border-b border-white/5 ${active ? 'bg-cyan-500/5' : ''}`}>
                            <td className="py-3 text-on-dark font-medium">
                              {active && <span className="text-cyan-400 mr-1">▸</span>}
                              {entry.area.name}
                            </td>
                            <td className="py-3 font-bold" style={{ color: entry.result.color }}>{entry.result.score}</td>
                            <td className="py-3 text-xs text-on-dark-muted">{entry.result.recommendation}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl">
              <button
                onClick={() => setMethodOpen((value) => !value)}
                className="w-full p-6 flex items-center justify-between"
              >
                <h2 className="text-sm font-bold text-on-dark">{t("plan.methodology")}</h2>
                <ChevronDown className={`h-4 w-4 text-on-dark-subtle transition-transform ${methodOpen ? 'rotate-180' : ''}`} />
              </button>
              {methodOpen && (
                <div className="px-6 pb-6 space-y-4">
                  <div className="bg-white/5 rounded-xl p-3 border border-white/10 text-xs text-on-dark-muted font-mono leading-relaxed">
                    Score = (PopDensity × 25%) + (RoadAccess × 20%) + (HealthcareGap × 25%) + (WaterQuality × 10%) − (FloodRisk × 12%) − (AirPollution × 8%)
                  </div>
                  <div className="space-y-2">
                    {WEIGHTS.map((weight) => (
                      <div key={weight.label}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-on-dark-muted">{weight.label}</span>
                          <span className={`font-bold ${weight.positive ? 'text-cyan-400' : 'text-red-400'}`}>
                            {weight.positive ? '+' : '−'}{weight.weight}%
                          </span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${weight.positive ? 'bg-cyan-500' : 'bg-red-500'}`}
                            style={{ width: `${weight.weight * 4}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/60 backdrop-blur p-6 md:p-8">
          <SubscriptionPlans />
        </div>

        <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 shrink-0">
              <AlertTriangle className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <h3 className="font-bold text-amber-400 mb-2">Regulatory & Ethical Notice</h3>
              <p className="text-xs text-on-dark-subtle leading-relaxed">
                Hospital placement analysis generated by this tool is based on simulated data and should not be used as the sole basis
                for any real-world infrastructure decision. Engagement with local health authorities (DGHS), city corporations (DSCC/DNCC),
                RAJUK, and environmental agencies is mandatory before any facility construction. Community consultation and Environmental
                Impact Assessment (EIA) are required under Bangladesh law.
              </p>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1a2035] border border-white/15 shadow-xl text-on-dark-muted text-sm font-medium max-w-[calc(100vw-2rem)]"
          style={{ animation: 'fadeInUp 0.3s ease' }}
        >
          <Info className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
          <span className="whitespace-nowrap">{toast}</span>
        </div>
      )}
    </DashboardLayout>
  );
}

interface LocationSelectorProps {
  value: string;
  onChange: (value: string) => void;
  onManualSearch: (value?: string) => void;
  onAreaSelect: (areaId: string) => void;
  onUseGps: () => void;
  onUseIp: () => void;
  locationStatus: LocationStatus;
  detectedArea: string | null;
  selectedArea: string | null;
}

function LocationSelector({
  value,
  onChange,
  onManualSearch,
  onAreaSelect,
  onUseGps,
  onUseIp,
  locationStatus,
  detectedArea,
  selectedArea,
}: LocationSelectorProps) {
  const t = useT();
  const [focused, setFocused] = useState(false);
  const query = value.trim().toLowerCase();
  const suggestions = query
    ? AREAS.filter((area) => {
        if (area.name.toLowerCase().includes(query)) return true;
        const keywords = LOCATION_KEYWORDS[area.id] ?? [];
        return keywords.some((keyword) => keyword.includes(query) || query.includes(keyword));
      }).slice(0, 6)
    : [];
  const detectedName = detectedArea ? AREAS.find((area) => area.id === detectedArea)?.name : null;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
          <MapPin className="w-4 h-4 text-cyan-400" />
        </div>
        <div>
          <h3 className="text-on-dark font-semibold text-sm">{t("plan.selectAnalysisArea")}</h3>
          <p className="text-on-dark-subtle text-xs">{t("plan.chooseNeighborhood")}</p>
        </div>
        {locationStatus === 'resolved' && detectedName && (
          <div className="ml-auto hidden sm:flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 rounded-full px-3 py-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-400 text-xs font-medium">Auto-detected</span>
          </div>
        )}
      </div>

      {locationStatus === 'resolved' && detectedName && (
        <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-3 py-1.5 text-green-400 text-xs font-medium">
          📍 Location detected: {detectedName}
        </div>
      )}

      <div>
        <p className="text-on-dark-muted text-[10px] font-semibold tracking-[0.15em] uppercase mb-2.5">
          Select Your Area
        </p>
        <div className="flex flex-wrap gap-2">
          {AREAS.map((area) => (
            <button
              key={area.id}
              type="button"
              onClick={() => onAreaSelect(area.id)}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 ${
                selectedArea === area.id
                  ? 'bg-cyan-500 text-on-dark border-cyan-400 shadow-[0_0_14px_rgba(6,182,212,0.5)] scale-105 animate-pulse-glow'
                  : 'bg-white/5 text-on-dark-muted border-white/15 hover:bg-white/10 hover:text-on-dark hover:border-white/25 hover:scale-105'
              }`}
            >
              {area.name}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <p className="text-on-dark-subtle text-[10px] font-semibold tracking-[0.15em] uppercase mb-2">
          Search Area Name
        </p>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-on-dark-subtle pointer-events-none" />
            <input
              type="text"
              value={value}
              onChange={(event) => onChange(event.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 150)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  onManualSearch();
                  setFocused(false);
                }
              }}
              placeholder="Search Mirpur, Uttara, Badda…"
              className="w-full rounded-xl bg-white/5 border border-white/10 focus:border-cyan-500/50 pl-9 pr-3 py-2.5 text-sm text-on-dark placeholder:text-on-dark-subtle focus:outline-none"
            />
            {focused && suggestions.length > 0 && (
              <div className="absolute z-20 left-0 right-0 mt-1 bg-[#0b1626] border border-cyan-500/20 rounded-xl shadow-2xl overflow-hidden">
                {suggestions.map((area) => (
                  <button
                    key={area.id}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      onChange(area.name);
                      onAreaSelect(area.id);
                      setFocused(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs text-on-dark-muted hover:bg-cyan-500/10 hover:text-cyan-200"
                  >
                    <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                    <span className="font-semibold">{area.name}</span>
                    <span className="text-on-dark-muted ml-auto">{area.population}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => onManualSearch()}
            disabled={!value.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 disabled:opacity-50"
          >
            <Search className="h-3.5 w-3.5" />
            Search
          </button>
        </div>
      </div>

      <div className="border-t border-white/10 pt-3">
        <p className="text-on-dark-subtle text-[10px] font-semibold tracking-[0.15em] uppercase mb-2">
          Or Auto-Detect (Optional)
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onUseGps}
            disabled={locationStatus === 'gps-loading'}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 text-on-dark-muted text-sm font-medium hover:bg-white/10 hover:text-on-dark transition-all disabled:opacity-50"
          >
            {locationStatus === 'gps-loading' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Detecting…
              </>
            ) : (
              <>
                <MapPin className="w-3.5 h-3.5 text-cyan-400" /> Use GPS
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onUseIp}
            disabled={locationStatus === 'ip-loading'}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 text-on-dark-muted text-sm font-medium hover:bg-white/10 hover:text-on-dark transition-all disabled:opacity-50"
          >
            {locationStatus === 'ip-loading' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Detecting…
              </>
            ) : (
              <>
                <Globe className="w-3.5 h-3.5 text-blue-400" /> Detect by IP
              </>
            )}
          </button>
        </div>
        <p className="text-on-dark-subtle text-[10px] text-center mt-2">
          GPS and IP detection are optional — area buttons above always work
        </p>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, valueClass }: { icon: ReactNode; label: string; value: string; valueClass?: string }) {
  return (
    <div className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-cyan-500/30 transition-colors">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-[10px] uppercase tracking-wider text-on-dark-muted font-semibold">{label}</span>
      </div>
      <p className={`text-lg font-bold ${valueClass ?? 'text-on-dark'}`}>{value}</p>
    </div>
  );
}
