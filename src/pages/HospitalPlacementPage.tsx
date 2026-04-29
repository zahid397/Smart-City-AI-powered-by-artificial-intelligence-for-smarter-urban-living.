import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Building2, Info, AlertTriangle, ChevronDown, MapPin, Hospital, Droplets,
  LocateFixed, Loader2, ShieldAlert, CheckCircle2, Sparkles, Globe2, Search,
} from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import HospitalPlacement from '@/components/HospitalPlacement';
import { AREAS, type AreaFactors, type PlacementResult } from '@/data/hospitalPlacementData';
import { HoloCube3D } from '@/components/effects';
import { toast } from 'sonner';

interface HistoryEntry {
  area: AreaFactors;
  result: PlacementResult;
}

const WEIGHTS = [
  { label: 'Population Density', weight: 25, positive: true },
  { label: 'Healthcare Gap', weight: 25, positive: true },
  { label: 'Road Accessibility', weight: 20, positive: true },
  { label: 'Flood Risk', weight: 12, positive: false },
  { label: 'Water Quality', weight: 10, positive: true },
  { label: 'Air Pollution', weight: 8, positive: false },
];

// Approx centroids for each preset area in Dhaka — used to suggest the nearest area
// when the user's geolocation succeeds.
const AREA_COORDS: Record<string, { lat: number; lng: number }> = {
  mirpur: { lat: 23.8223, lng: 90.3654 },
  badda: { lat: 23.7806, lng: 90.4253 },
  demra: { lat: 23.7104, lng: 90.4674 },
  shyamoli: { lat: 23.7747, lng: 90.3636 },
  dhanmondi: { lat: 23.7461, lng: 90.3742 },
  uttara: { lat: 23.8759, lng: 90.3795 },
  gazipur: { lat: 23.9999, lng: 90.4203 },
  narayanganj: { lat: 23.6238, lng: 90.5000 },
  savar: { lat: 23.8583, lng: 90.2667 },
  chattogram: { lat: 22.3569, lng: 91.7832 },
  sylhet: { lat: 24.8949, lng: 91.8687 },
  rajshahi: { lat: 24.3745, lng: 88.6042 },
  khulna: { lat: 22.8456, lng: 89.5403 },
  barishal: { lat: 22.7010, lng: 90.3535 },
  rangpur: { lat: 25.7439, lng: 89.2752 },
  mymensingh: { lat: 24.7471, lng: 90.4203 },
};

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

function matchManualArea(input: string) {
  const q = input.trim().toLowerCase();
  if (!q) return null;
  const direct = AREAS.find((a) => q.includes(a.name.toLowerCase()));
  if (direct) return direct;
  const match = Object.entries(LOCATION_KEYWORDS).find(([, words]) => words.some((word) => q.includes(word)));
  return match ? AREAS.find((a) => a.id === match[0]) ?? null : null;
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

function nearestArea(point: { lat: number; lng: number }) {
  let best = AREAS[0];
  let bestKm = Infinity;
  for (const a of AREAS) {
    const c = AREA_COORDS[a.id];
    if (!c) continue;
    const km = haversineKm(point, c);
    if (km < bestKm) { bestKm = km; best = a; }
  }
  return { area: best, km: bestKm };
}

export default function HospitalPlacementPage() {
  const [selectedId, setSelectedId] = useState<string>(AREAS[0].id);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [methodOpen, setMethodOpen] = useState(false);

  type LocState = 'idle' | 'requesting' | 'granted' | 'manual' | 'denied' | 'unsupported';
  const [locState, setLocState] = useState<LocState>('idle');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [manualLocation, setManualLocation] = useState('');
  const [nearest, setNearest] = useState<{ area: AreaFactors; km: number } | null>(null);
  const [ipLoading, setIpLoading] = useState(false);

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setLocState('unsupported');
      return;
    }
    const anyNav = navigator as any;
    if (anyNav.permissions?.query) {
      anyNav.permissions
        .query({ name: 'geolocation' })
        .then((p: PermissionStatus) => {
          if (p.state === 'denied') setLocState('denied');
          else if (p.state === 'granted') setLocState('granted');
          // Re-evaluate when the user changes the permission later
          p.onchange = () => {
            if (p.state === 'denied') setLocState('denied');
            else if (p.state === 'granted') setLocState('granted');
            else setLocState('idle');
          };
        })
        .catch(() => {});
    }
  }, []);

  const applyCoords = (lat: number, lng: number, source: 'gps' | 'ip') => {
    setCoords({ lat, lng });
    setLocState('granted');
    const n = nearestArea({ lat, lng });
    setNearest(n);
    setSelectedId(n.area.id);
    toast.success(
      source === 'gps' ? 'Location detected' : 'Approximate location detected',
      { description: `Nearest preset area: ${n.area.name} (~${n.km.toFixed(1)} km). Switched analysis to it.` },
    );
  };

  const applyManualLocation = (value = manualLocation) => {
    const matched = matchManualArea(value);
    if (!matched) {
      toast.error('Location not matched', {
        description: 'Try a known area or district like Mirpur, Gazipur, Narayanganj, Chattogram, Sylhet, Rajshahi, Khulna, Barishal, Rangpur, or Mymensingh.',
      });
      return;
    }
    setSelectedId(matched.id);
    if (AREA_COORDS[matched.id]) setCoords(AREA_COORDS[matched.id]);
    setNearest({ area: matched, km: 0 });
    setLocState('manual');
    toast.success('Manual location applied', {
      description: `Smart planning switched to ${matched.name} for AI recommendation help.`,
    });
  };

  const requestLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocState('unsupported');
      return;
    }
    // If page is not on https/localhost, geolocation will silently fail in most browsers
    if (typeof window !== 'undefined' && window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
      toast.error('Location requires HTTPS', {
        description: 'Open the published HTTPS URL or use the manual / IP fallback below.',
      });
    }
    setLocState('requesting');
    navigator.geolocation.getCurrentPosition(
      (pos) => applyCoords(pos.coords.latitude, pos.coords.longitude, 'gps'),
      (err) => {
        setLocState(err.code === err.PERMISSION_DENIED ? 'denied' : 'denied');
        toast.error("Couldn't get your location", {
          description:
            err.code === err.PERMISSION_DENIED
              ? 'Permission was denied. Use "Detect by IP" or pick an area manually.'
              : err?.message || 'Try again, use IP detection, or pick an area manually.',
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60_000 },
    );
  };

  const detectByIP = async () => {
    setIpLoading(true);
    try {
      // Free, no key, CORS-enabled
      const res = await fetch('https://ipapi.co/json/');
      if (!res.ok) throw new Error('IP lookup failed');
      const data = await res.json();
      const lat = Number(data.latitude);
      const lng = Number(data.longitude);
      if (!isFinite(lat) || !isFinite(lng)) throw new Error('Invalid IP location');
      if (data.city) setManualLocation(`${data.city}${data.region ? ', ' + data.region : ''}`);
      applyCoords(lat, lng, 'ip');
    } catch (e: any) {
      toast.error('IP-based location failed', {
        description: 'Pick a Dhaka area manually below to continue.',
      });
    } finally {
      setIpLoading(false);
    }
  };

  const selectedArea = AREAS.find((a) => a.id === selectedId) ?? AREAS[0];
  const current = history.find((h) => h.area.id === selectedId);

  const handleResult = (area: AreaFactors, result: PlacementResult) => {
    setHistory((prev) => {
      const filtered = prev.filter((h) => h.area.id !== area.id);
      return [{ area, result }, ...filtered].slice(0, 3);
    });
  };

  const floodColor =
    selectedArea.floodZone === 'High' ? 'text-red-400' :
    selectedArea.floodZone === 'Moderate' ? 'text-amber-400' : 'text-green-400';

  return (
    <DashboardLayout title="Smart Hospital Placement">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-cyan-400 transition-colors mb-3"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
            <p className="text-[11px] uppercase tracking-[0.2em] text-white/40">SmartLife AI / Smart Planning</p>
            <h1 className="text-2xl md:text-3xl font-bold mt-1 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Smart Hospital Placement
            </h1>
            <p className="text-sm text-white/60 mt-1">
              AI-assisted decision support for healthcare facility planning in Dhaka
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-full px-3 py-1.5">
              <Info className="h-3.5 w-3.5" />
              Decision Support Tool
            </span>
            <span className="text-[10px] text-amber-400/70">Not an automated decision system</span>
          </div>
        </div>

        {/* 3D Holo Hero */}
        <div className="relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-[#020817] via-[#06121F] to-[#020817]">
          <div className="absolute inset-0 opacity-30 pointer-events-none"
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
              <h2 className="text-xl md:text-2xl font-bold text-white leading-tight">
                Holographic Placement Intelligence
              </h2>
              <p className="text-sm text-white/60 mt-2 max-w-md">
                Real-time multi-factor analysis across population, mobility, environment and healthcare
                coverage — visualized as a rotating decision core.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                {['Population', 'Mobility', 'Climate', 'Coverage'].map((t) => (
                  <span key={t} className="text-[10px] uppercase tracking-wider text-cyan-200/80 bg-white/5 border border-white/10 rounded-md px-2 py-1">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <HoloCube3D size={200} className="h-[260px] w-[260px] md:h-[280px] md:w-[280px]" />
          </div>
        </div>

        {/* Info banner */}
        <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-2xl p-5">
          <div className="flex items-start gap-3 mb-3">
            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-2.5 shrink-0">
              <Building2 className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-bold text-white">How This Works</h3>
              <p className="text-xs text-white/60 mt-0.5">
                This system analyzes 6 key factors with weighted scoring to generate a suitability recommendation.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { n: '1', t: 'Select Area', d: 'choose a Dhaka neighborhood' },
              { n: '2', t: 'Review Factors', d: 'see environmental + demographic data' },
              { n: '3', t: 'Get Recommendation', d: 'AI scoring with explanation' },
            ].map((s) => (
              <div key={s.n} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                <span className="h-6 w-6 shrink-0 rounded-full bg-cyan-500/20 text-cyan-400 text-xs font-bold flex items-center justify-center">
                  {s.n}
                </span>
                <div>
                  <p className="text-xs font-semibold text-white">{s.t}</p>
                  <p className="text-[10px] text-white/50">{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* GPS-powered search bar */}
        <GpsSearchBar
          value={manualLocation}
          onChange={setManualLocation}
          onSearch={applyManualLocation}
          onUseGps={requestLocation}
          onUseIp={detectByIP}
          locState={locState}
          ipLoading={ipLoading}
          nearest={nearest}
          coords={coords}
        />

        {/* Location permission card */}
        <LocationPermissionCard
          state={locState}
          coords={coords}
          manualLocation={manualLocation}
          onManualChange={setManualLocation}
          onRequest={requestLocation}
          onDetectByIP={detectByIP}
          onApplyManual={applyManualLocation}
          ipLoading={ipLoading}
          nearest={nearest}
        />


        {/* Two column */}
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6">
          {/* Left */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6">
              <h2 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-2">
                  <MapPin className="h-4 w-4 text-cyan-400" />
                </div>
                Area Selection & Factors
              </h2>
              <HospitalPlacement
                selectedAreaId={selectedId}
                onAreaChange={setSelectedId}
                onResult={handleResult}
              />
            </div>
          </div>

          {/* Right */}
          <div className="space-y-6">
            {/* Quick stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatCard icon={<MapPin className="h-4 w-4 text-cyan-400" />} label="Population" value={selectedArea.population} />
              <StatCard icon={<Hospital className="h-4 w-4 text-cyan-400" />} label="Hospitals Nearby" value={String(selectedArea.hospitalCount)} />
              <StatCard icon={<MapPin className="h-4 w-4 text-cyan-400" />} label="Nearest Hospital" value={`${selectedArea.nearestHospitalKm} km`} />
              <StatCard icon={<Droplets className={`h-4 w-4 ${floodColor}`} />} label="Flood Zone" value={selectedArea.floodZone} valueClass={floodColor} />
            </div>

            {/* History */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6">
              <h2 className="text-sm font-bold text-white mb-4">Placement Score History</h2>
              {history.length === 0 ? (
                <p className="text-xs text-white/50">
                  Analyze an area to begin building comparison history. Up to 3 most recent analyses are shown here.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-[10px] uppercase tracking-wider text-white/40 border-b border-white/10">
                        <th className="text-left py-2 font-semibold">Area</th>
                        <th className="text-left py-2 font-semibold">Score</th>
                        <th className="text-left py-2 font-semibold">Recommendation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((h) => {
                        const active = h.area.id === selectedId;
                        return (
                          <tr
                            key={h.area.id}
                            className={`border-b border-white/5 ${active ? 'bg-cyan-500/5' : ''}`}
                          >
                            <td className="py-3 text-white font-medium">
                              {active && <span className="text-cyan-400 mr-1">▸</span>}
                              {h.area.name}
                            </td>
                            <td className="py-3 font-bold" style={{ color: h.result.color }}>{h.result.score}</td>
                            <td className="py-3 text-xs text-white/70">{h.result.recommendation}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Methodology accordion */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl">
              <button
                onClick={() => setMethodOpen((v) => !v)}
                className="w-full p-6 flex items-center justify-between"
              >
                <h2 className="text-sm font-bold text-white">Methodology</h2>
                <ChevronDown className={`h-4 w-4 text-white/60 transition-transform ${methodOpen ? 'rotate-180' : ''}`} />
              </button>
              {methodOpen && (
                <div className="px-6 pb-6 space-y-4">
                  <div className="bg-white/5 rounded-xl p-3 border border-white/10 text-xs text-white/70 font-mono leading-relaxed">
                    Score = (PopDensity × 25%) + (RoadAccess × 20%) + (HealthcareGap × 25%) + (WaterQuality × 10%) − (FloodRisk × 12%) − (AirPollution × 8%)
                  </div>
                  <div className="space-y-2">
                    {WEIGHTS.map((w) => (
                      <div key={w.label}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-white/70">{w.label}</span>
                          <span className={`font-bold ${w.positive ? 'text-cyan-400' : 'text-red-400'}`}>
                            {w.positive ? '+' : '−'}{w.weight}%
                          </span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${w.positive ? 'bg-cyan-500' : 'bg-red-500'}`}
                            style={{ width: `${w.weight * 4}%` }}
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

        {/* Bottom disclaimer */}
        <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 shrink-0">
              <AlertTriangle className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <h3 className="font-bold text-amber-400 mb-2">Regulatory & Ethical Notice</h3>
              <p className="text-xs text-white/60 leading-relaxed">
                Hospital placement analysis generated by this tool is based on simulated data and should not be used as the sole basis
                for any real-world infrastructure decision. Engagement with local health authorities (DGHS), city corporations (DSCC/DNCC),
                RAJUK, and environmental agencies is mandatory before any facility construction. Community consultation and Environmental
                Impact Assessment (EIA) are required under Bangladesh law.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

interface GpsSearchBarProps {
  value: string;
  onChange: (v: string) => void;
  onSearch: (v?: string) => void;
  onUseGps: () => void;
  onUseIp: () => void;
  locState: 'idle' | 'requesting' | 'granted' | 'manual' | 'denied' | 'unsupported';
  ipLoading: boolean;
  nearest: { area: AreaFactors; km: number } | null;
  coords: { lat: number; lng: number } | null;
}

function GpsSearchBar({
  value, onChange, onSearch, onUseGps, onUseIp, locState, ipLoading, nearest, coords,
}: GpsSearchBarProps) {
  const [focused, setFocused] = useState(false);
  const q = value.trim().toLowerCase();
  const suggestions = q
    ? AREAS.filter((a) => {
        if (a.name.toLowerCase().includes(q)) return true;
        const kw = LOCATION_KEYWORDS[a.id] ?? [];
        return kw.some((k) => k.includes(q) || q.includes(k));
      }).slice(0, 6)
    : [];

  const gpsBusy = locState === 'requesting';
  const gpsActive = locState === 'granted';

  return (
    <div className="bg-gradient-to-br from-cyan-500/10 via-blue-500/5 to-transparent border border-cyan-500/20 rounded-2xl p-4 md:p-5">
      <div className="flex items-center gap-2 mb-2">
        <Search className="h-4 w-4 text-cyan-400" />
        <h3 className="text-sm font-bold text-white">GPS Search</h3>
        {gpsActive && nearest && (
          <span className="ml-auto text-[10px] uppercase tracking-wider text-green-300 bg-green-500/10 border border-green-500/30 rounded-full px-2 py-0.5">
            ● Locked: {nearest.area.name}
          </span>
        )}
      </div>
      <p className="text-[11px] text-white/50 mb-3">
        Search any Dhaka area or district, or use GPS to auto-detect the nearest medical planning zone.
      </p>

      <div className="relative">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 pointer-events-none" />
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 150)}
              onKeyDown={(e) => { if (e.key === 'Enter') { onSearch(); setFocused(false); } }}
              placeholder="Search Mirpur, Uttara, Chattogram, Sylhet…"
              className="w-full rounded-xl bg-black/40 border border-white/10 focus:border-cyan-500/50 pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none"
            />
            {focused && suggestions.length > 0 && (
              <div className="absolute z-20 left-0 right-0 mt-1 bg-[#0b1626] border border-cyan-500/20 rounded-xl shadow-2xl overflow-hidden">
                {suggestions.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => { onChange(a.name); onSearch(a.name); setFocused(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs text-white/80 hover:bg-cyan-500/10 hover:text-cyan-200"
                  >
                    <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                    <span className="font-semibold">{a.name}</span>
                    <span className="text-white/40 ml-auto">{a.population}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSearch()}
            disabled={!value.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 disabled:opacity-50"
          >
            <Search className="h-3.5 w-3.5" />
            Search
          </button>

          <button
            type="button"
            onClick={onUseGps}
            disabled={gpsBusy}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold border disabled:opacity-60 transition-colors ${
              gpsActive
                ? 'border-green-500/40 bg-green-500/10 hover:bg-green-500/20 text-green-200'
                : 'border-cyan-500/40 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 text-white'
            }`}
            title="Use GPS to find the nearest medical planning area"
          >
            {gpsBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LocateFixed className="h-3.5 w-3.5" />}
            {gpsBusy ? 'Locating…' : gpsActive ? 'GPS On' : 'Use GPS'}
          </button>

          <button
            type="button"
            onClick={onUseIp}
            disabled={ipLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-200 disabled:opacity-60"
            title="Approximate location from IP — no permission required"
          >
            {ipLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Globe2 className="h-3.5 w-3.5" />}
            IP
          </button>
        </div>
      </div>

      {gpsActive && coords && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-white/60">
          <span className="inline-flex items-center gap-1 bg-white/5 border border-white/10 rounded-full px-2.5 py-1">
            <MapPin className="h-3 w-3 text-cyan-400" />
            {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
          </span>
          {nearest && (
            <span className="inline-flex items-center gap-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-200 rounded-full px-2.5 py-1">
              Nearest: <strong>{nearest.area.name}</strong> · {nearest.km.toFixed(1)} km
            </span>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="text-[10px] uppercase tracking-wider text-white/40 self-center mr-1">Quick:</span>
        {AREAS.slice(0, 8).map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => { onChange(a.name); onSearch(a.name); }}
            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/70 hover:border-cyan-500/30 hover:text-cyan-200"
          >
            {a.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function StatCardPlaceholder() { return null; }
function _StatCardOriginal({ icon, label, value, valueClass }: { icon: React.ReactNode; label: string; value: string; valueClass?: string }) {

function StatCard({ icon, label, value, valueClass }: { icon: React.ReactNode; label: string; value: string; valueClass?: string }) {
  return (
    <div className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-cyan-500/30 transition-colors">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-[10px] uppercase tracking-wider text-white/40 font-semibold">{label}</span>
      </div>
      <p className={`text-lg font-bold ${valueClass ?? 'text-white'}`}>{value}</p>
    </div>
  );
}

interface LocationCardProps {
  state: 'idle' | 'requesting' | 'granted' | 'manual' | 'denied' | 'unsupported';
  coords: { lat: number; lng: number } | null;
  manualLocation: string;
  onManualChange: (v: string) => void;
  onRequest: () => void;
  onDetectByIP: () => void;
  onApplyManual: (value?: string) => void;
  ipLoading: boolean;
  nearest: { area: AreaFactors; km: number } | null;
}

function LocationPermissionCard({
  state, coords, manualLocation, onManualChange, onRequest, onDetectByIP, onApplyManual, ipLoading, nearest,
}: LocationCardProps) {
  const variants = {
    idle: { color: 'cyan', icon: <LocateFixed className="h-5 w-5 text-cyan-400" />, title: 'Find nearest medical area for you', desc: 'Allow location to auto-suggest the closest Dhaka neighborhood for hospital placement analysis.' },
    requesting: { color: 'cyan', icon: <Loader2 className="h-5 w-5 text-cyan-400 animate-spin" />, title: 'Requesting your location…', desc: 'Please respond to the browser permission prompt at the top of your screen.' },
    granted: {
      color: 'green',
      icon: <CheckCircle2 className="h-5 w-5 text-green-400" />,
      title: nearest ? `Nearest area: ${nearest.area.name}` : 'Location granted',
      desc: coords
        ? `Detected ~${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}${nearest ? ` · ${nearest.km.toFixed(1)} km from ${nearest.area.name}` : ''}.`
        : 'Location available.',
    },
    manual: {
      color: 'green',
      icon: <CheckCircle2 className="h-5 w-5 text-green-400" />,
      title: nearest ? `AI location set: ${nearest.area.name}` : 'Manual location applied',
      desc: nearest
        ? `GPS was blocked, so Smart Planning is using ${nearest.area.name} as the medical center planning profile.`
        : 'GPS was blocked, but the manual fallback is active for AI recommendations.',
    },
    denied: { color: 'amber', icon: <ShieldAlert className="h-5 w-5 text-amber-400" />, title: 'Location permission denied', desc: 'No problem — use IP-based detection, type a location, or pick an area below. To re-enable: tap the lock icon in the address bar → Site settings → Location → Allow.' },
    unsupported: { color: 'amber', icon: <ShieldAlert className="h-5 w-5 text-amber-400" />, title: 'Geolocation not supported', desc: 'Use IP-based detection or pick a Dhaka neighborhood manually below.' },
  } as const;
  const v = variants[state];
  const ring =
    v.color === 'green' ? 'border-green-500/30 bg-green-500/5'
    : v.color === 'amber' ? 'border-amber-500/30 bg-amber-500/5'
    : 'border-cyan-500/20 bg-cyan-500/5';
  const showFallback = state === 'denied' || state === 'unsupported' || state === 'idle' || state === 'manual';

  return (
    <div className={`rounded-2xl border p-5 ${ring}`}>
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 shrink-0">{v.icon}</div>
          <div>
            <h3 className="font-bold text-white text-sm">{v.title}</h3>
            <p className="text-xs text-white/60 mt-0.5">{v.desc}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          {state !== 'unsupported' && (
            <button
              type="button"
              onClick={onRequest}
              disabled={state === 'requesting'}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 disabled:opacity-60"
            >
              {state === 'requesting' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LocateFixed className="h-3.5 w-3.5" />}
              {state === 'granted' || state === 'manual' ? 'Re-locate' : state === 'denied' ? 'Try again' : 'Use my location'}
            </button>
          )}
          <button
            type="button"
            onClick={onDetectByIP}
            disabled={ipLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-200 disabled:opacity-60"
            title="Detect approximate location from your IP address — no permission needed"
          >
            {ipLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Globe2 className="h-3.5 w-3.5" />}
            Detect by IP
          </button>
        </div>
      </div>

      {state === 'denied' && (
        <div className="mt-4 pt-4 border-t border-white/10 text-[11px] text-white/60 leading-relaxed">
          <p className="text-white/80 font-semibold mb-1">How to re-enable location:</p>
          <ul className="list-disc pl-4 space-y-0.5">
            <li><span className="text-cyan-300">Chrome / Edge:</span> click the 🔒 icon left of the URL → Site settings → Location → Allow → reload.</li>
            <li><span className="text-cyan-300">Android:</span> Chrome menu ⋮ → Settings → Site settings → Location → find this site → Allow.</li>
            <li><span className="text-cyan-300">iOS Safari:</span> Settings app → Safari → Location → Ask / Allow.</li>
          </ul>
        </div>
      )}

      {showFallback && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <label className="text-[11px] uppercase tracking-wider text-white/50 font-semibold mb-1.5 block">
            Manual location (fallback)
          </label>
          <input
            type="text"
            value={manualLocation}
            onChange={(e) => onManualChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onApplyManual();
            }}
            placeholder="e.g. Mirpur 10, Dhaka"
            className="w-full rounded-xl bg-white/5 border border-white/10 focus:border-cyan-500/50 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onApplyManual()}
              disabled={!manualLocation.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 disabled:opacity-50"
            >
              <Search className="h-3.5 w-3.5" />
              Help AI with this location
            </button>
            {AREAS.slice(0, 6).map((area) => (
              <button
                key={area.id}
                type="button"
                onClick={() => {
                  onManualChange(area.name);
                  onApplyManual(area.name);
                }}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white/70 hover:border-cyan-500/30 hover:text-cyan-200"
              >
                {area.name}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-white/40 mt-1.5">
            GPS blocked? Type any supported Bangladesh area/district and the AI will switch to the closest planning profile.
          </p>
        </div>
      )}
    </div>
  );
}
