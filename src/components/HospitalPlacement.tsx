import { useEffect, useState } from 'react';
import {
  Building2, ChevronDown, AlertTriangle, CheckCircle, Info, BarChart3, Loader2,
  Users, Navigation, Droplets, Wind, Copy, Save, Sliders, FileDown, Share2,
} from 'lucide-react';
import { generateReportPdf, shareReportPdf, type ReportPdfData } from '@/utils/reportPdf';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AREAS, analyzePlacement, type AreaFactors, type PlacementResult } from '@/data/hospitalPlacementData';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { notificationsStore } from '@/utils/notificationsStore';

interface Props {
  onResult?: (area: AreaFactors, result: PlacementResult) => void;
  selectedAreaId?: string | null;
  onAreaChange?: (id: string) => void;
}

function pillColor(value: number, inverted = false, neutralLow = 40, neutralHigh = 70) {
  // For inverted (higher=worse): red if >upper, amber middle, green if <lower
  if (inverted) {
    if (value > neutralHigh) return 'text-red-400 bg-red-500/10 border-red-500/30';
    if (value > neutralLow) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    return 'text-green-400 bg-green-500/10 border-green-500/30';
  }
  if (value > neutralHigh) return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30';
  if (value >= neutralLow) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
  return 'text-red-400 bg-red-500/10 border-red-500/30';
}

const FactorTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-[#020817]/95 backdrop-blur border border-white/10 rounded-lg p-3 text-xs space-y-1 shadow-xl">
      <p className="font-semibold text-on-dark">{d.label}</p>
      <p className="text-on-dark-subtle">Value: <span className="text-on-dark font-semibold">{d.value}/100</span></p>
      <p className="text-on-dark-subtle">Weight: <span className="text-on-dark font-semibold">{d.weight}%</span></p>
      <p className="text-on-dark-subtle">Contribution: <span className="text-on-dark font-semibold">{d.weightedScore}</span></p>
    </div>
  );
};

export default function HospitalPlacement({ onResult, selectedAreaId, onAreaChange }: Props) {
  const [internalId, setInternalId] = useState<string>(AREAS[0].id);
  const activeId = selectedAreaId === null ? '' : selectedAreaId ?? internalId;
  const presetArea = AREAS.find((a) => a.id === activeId) ?? AREAS[0];
  const [customMode, setCustomMode] = useState(false);
  const [customArea, setCustomArea] = useState<AreaFactors>(() => ({ ...presetArea, id: 'custom', name: 'Custom Area', description: 'User-defined inputs for ad-hoc placement analysis.' }));
  const area = customMode ? customArea : presetArea;
  const [result, setResult] = useState<PlacementResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const isControlled = selectedAreaId !== undefined;
  const hasSelectedArea = customMode || (isControlled ? Boolean(selectedAreaId) : Boolean(internalId));

  useEffect(() => {
    if (!customMode && result && hasSelectedArea) {
      const r = analyzePlacement(area);
      setResult(r);
      onResult?.(area, r);
    }
  }, [activeId]);

  const handleAreaChange = (id: string) => {
    if (onAreaChange) onAreaChange(id);
    else setInternalId(id);
  };

  const updateCustom = (k: keyof AreaFactors, v: number) => {
    setCustomArea((c) => ({ ...c, [k]: v }));
    setResult(null);
  };

  const handleAnalyze = () => {
    if (!hasSelectedArea) return;
    setLoading(true);
    setResult(null);
    setTimeout(() => {
      const r = analyzePlacement(area);
      setResult(r);
      setLoading(false);
      onResult?.(area, r);
    }, 1200);
  };

  const buildReportText = (r: PlacementResult) => {
    const lines = [
      `Smart Hospital Placement Recommendation`,
      `Area: ${area.name}`,
      `Score: ${r.score}/100 — ${r.recommendation}`,
      ``,
      `Inputs:`,
      `• Population density: ${area.populationDensity}/100`,
      `• Road accessibility: ${area.roadAccessibility}/100`,
      `• Flood risk: ${area.floodRisk}/100`,
      `• Air pollution: ${area.airPollution}/100`,
      `• Existing hospital coverage: ${area.existingHospitalCoverage}%`,
      `• Water quality: ${area.waterQuality}/100`,
      ``,
      `Summary: ${r.explanation}`,
      ``,
      `Supporting factors:`,
      ...r.reasons.map((x) => `  - ${x}`),
      ``,
      `Risks:`,
      ...r.risks.map((x) => `  - ${x}`),
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(buildReportText(result));
      toast.success('Recommendation copied to clipboard');
    } catch {
      toast.error('Could not access clipboard');
    }
  };

  const buildPdfData = (): ReportPdfData | null => {
    if (!result) return null;
    return {
      title: `Hospital Placement: ${area.name}`,
      category: 'Smart Planning',
      priority: result.score >= 75 ? 'High' : result.score >= 55 ? 'Medium' : 'Low',
      location: area.name,
      status: result.recommendation,
      description: area.description,
      aiResponse: `Score ${result.score}/100. ${result.explanation}`,
      actions: [
        ...result.reasons.map((x) => `Strength: ${x}`),
        ...result.risks.map((x) => `Risk: ${x}`),
      ],
      date: new Date().toLocaleString(),
      id: `placement-${area.id}`,
      reportPath: `/placement?area=${area.id}`,
      extraSections: [
        {
          heading: 'Input Factors',
          lines: [
            `Population density: ${area.populationDensity}/100`,
            `Road accessibility: ${area.roadAccessibility}/100`,
            `Flood risk: ${area.floodRisk}/100`,
            `Air pollution: ${area.airPollution}/100`,
            `Existing hospital coverage: ${area.existingHospitalCoverage}%`,
            `Water quality: ${area.waterQuality}/100`,
          ],
        },
      ],
    };
  };

  const [pdfBusy, setPdfBusy] = useState<'download' | 'share' | null>(null);
  const handleDownloadPdf = async () => {
    const data = buildPdfData();
    if (!data || pdfBusy) return;
    setPdfBusy('download');
    try {
      await generateReportPdf(data);
      toast.success('PDF downloaded');
    } catch (e) {
      console.error(e);
      toast.error("Couldn't generate PDF");
    } finally {
      setTimeout(() => setPdfBusy(null), 600);
    }
  };
  const handleSharePdf = async () => {
    const data = buildPdfData();
    if (!data || pdfBusy) return;
    setPdfBusy('share');
    try {
      const r = await shareReportPdf(data);
      if (r === 'shared' || r === 'shared-link') toast.success('Shared');
      else if (r === 'copied') toast.success('Link copied to clipboard');
      else toast.success('PDF downloaded');
    } catch (e) {
      console.error(e);
      toast.error("Couldn't share");
    } finally {
      setTimeout(() => setPdfBusy(null), 600);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    if (authLoading) {
      toast.message('Checking your session…');
      return;
    }
    if (!user) {
      toast.error('Sign in required to save report', {
        description: 'Reports are tied to your account.',
        action: { label: 'Sign in', onClick: () => navigate('/auth') },
      });
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.from('city_reports').insert({
        user_id: user.id,
        title: `Hospital placement: ${area.name}`,
        category: 'Smart Planning',
        location: area.name,
        priority: result.score >= 75 ? 'High' : result.score >= 55 ? 'Medium' : 'Low',
        description: buildReportText(result),
        status: 'Under Review',
        ai_response: `${result.recommendation} (score ${result.score}/100). ${result.explanation}`,
      });
      if (error) throw error;
      toast.success('Saved to your reports');
      notificationsStore.add(user.id, {
        type: 'city',
        title: `Placement saved: ${area.name}`,
        message: `${result.recommendation} — score ${result.score}/100`,
      });
    } catch (e: any) {
      toast.error(e?.message || 'Failed to save report');
    } finally {
      setSaving(false);
    }
  };

  // Score ring math
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const offset = result ? circumference - (result.score / 100) * circumference : circumference;

  const factorCards = [
    { label: 'Population Density', value: area.populationDensity, suffix: '/100', icon: Users, color: pillColor(area.populationDensity) },
    { label: 'Road Accessibility', value: area.roadAccessibility, suffix: '/100', icon: Navigation, color: pillColor(area.roadAccessibility) },
    { label: 'Flood Risk', value: area.floodRisk, suffix: '/100', icon: Droplets, color: pillColor(area.floodRisk, true, 35, 60) },
    { label: 'Air Pollution', value: area.airPollution, suffix: '/100', icon: Wind, color: pillColor(area.airPollution, true, 40, 65) },
    { label: 'Hospital Coverage', value: area.existingHospitalCoverage, suffix: '%', icon: Building2, color: pillColor(area.existingHospitalCoverage, false, 40, 65) },
    { label: 'Water Quality', value: area.waterQuality, suffix: '/100', icon: Droplets, color: pillColor(area.waterQuality) },
  ];

  return (
    <div id="analysis-section" className="space-y-5 scroll-mt-20">
      {/* Mode toggle */}
      <div className="inline-flex p-1 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold">
        <button
          type="button"
          onClick={() => { setCustomMode(false); setResult(null); }}
          className={`px-3 py-1.5 rounded-lg transition-colors ${!customMode ? 'bg-cyan-500/20 text-cyan-300' : 'text-on-dark-subtle hover:text-on-dark'}`}
        >
          Preset Areas
        </button>
        <button
          type="button"
          onClick={() => { setCustomMode(true); setResult(null); setCustomArea({ ...presetArea, id: 'custom', name: 'Custom Area', description: 'User-defined inputs for ad-hoc placement analysis.' }); }}
          className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${customMode ? 'bg-cyan-500/20 text-cyan-300' : 'text-on-dark-subtle hover:text-on-dark'}`}
        >
          <Sliders className="h-3 w-3" /> Custom Inputs
        </button>
      </div>

      {/* Section A — Selector or custom inputs */}
      {!customMode ? (
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-on-dark-subtle font-semibold mb-2 block">
            Select Area for Analysis
          </label>
          <div className="relative">
            <select
              value={activeId}
              onChange={(e) => handleAreaChange(e.target.value)}
              className="w-full appearance-none bg-white/5 backdrop-blur border border-white/10 rounded-xl px-4 py-3 pr-10 text-on-dark text-sm font-medium focus:outline-none focus:border-cyan-500/50 transition-colors"
            >
              {isControlled && !selectedAreaId && (
                <option value="" disabled className="bg-[#020817] text-on-dark-subtle">
                  Select an area first
                </option>
              )}
              {AREAS.map((a) => (
                <option key={a.id} value={a.id} className="bg-[#020817] text-on-dark">
                  {a.name} — {a.population} residents
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-on-dark-subtle pointer-events-none" />
          </div>
          {hasSelectedArea && <p className="text-xs text-on-dark-subtle mt-2">{area.description}</p>}
          <p className="text-[11px] text-cyan-400/70 mt-1">Select a Dhaka neighborhood to begin AI-assisted analysis</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-[11px] text-cyan-400/70">Adjust the inputs below to model a hypothetical area.</p>
          {[
            { key: 'populationDensity' as const, label: 'Population Density', hint: '0 = sparse · 100 = very dense' },
            { key: 'roadAccessibility' as const, label: 'Road Accessibility', hint: '0 = poor · 100 = excellent' },
            { key: 'floodRisk' as const, label: 'Flood Risk', hint: '0 = none · 100 = severe' },
            { key: 'airPollution' as const, label: 'Air Pollution', hint: '0 = clean · 100 = hazardous' },
            { key: 'existingHospitalCoverage' as const, label: 'Existing Hospital Coverage (%)', hint: '0% = none · 100% = saturated' },
            { key: 'waterQuality' as const, label: 'Water Quality', hint: '0 = poor · 100 = excellent' },
          ].map((s) => (
            <div key={s.key}>
              <div className="flex items-center justify-between text-xs mb-1">
                <label className="text-on-dark-muted font-medium">{s.label}</label>
                <span className="text-cyan-300 font-bold tabular-nums">{customArea[s.key] as number}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={customArea[s.key] as number}
                onChange={(e) => updateCustom(s.key, Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
              <p className="text-[10px] text-on-dark-subtle">{s.hint}</p>
            </div>
          ))}
        </div>
      )}

      {/* Section B — Empty state or factor cards */}
      {!hasSelectedArea && !customMode ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-6 h-6 text-cyan-400/60" />
          </div>
          <h3 className="text-on-dark-subtle font-semibold mb-2">No Area Selected</h3>
          <p className="text-on-dark-subtle text-sm leading-relaxed max-w-xs mx-auto">
            Pick any Dhaka neighborhood above to see its hospital placement suitability analysis.
          </p>
          <div className="flex flex-wrap gap-2 justify-center mt-4">
            {AREAS.slice(0, 3).map((tryArea) => (
              <button
                key={tryArea.id}
                type="button"
                onClick={() => handleAreaChange(tryArea.id)}
                className="px-3 py-1.5 rounded-full text-xs bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20 transition-all"
              >
                Try {tryArea.name}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {factorCards.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.label} className="bg-white/5 backdrop-blur border border-white/10 rounded-xl p-3 hover:border-cyan-500/30 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-1.5">
                    <Icon className="h-3.5 w-3.5 text-cyan-400" />
                  </div>
                  <span className="text-[11px] text-on-dark-subtle font-medium leading-tight">{f.label}</span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-xl font-bold text-on-dark">{f.value}<span className="text-xs text-on-dark-subtle">{f.suffix}</span></span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${f.color} font-semibold`}>
                    {f.value}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Section C — Analyze button */}
      <button
        onClick={handleAnalyze}
        disabled={!hasSelectedArea || loading}
        title={!hasSelectedArea ? 'Please select an area first' : ''}
        className={`w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
          hasSelectedArea
            ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-on-dark hover:from-cyan-400 hover:to-blue-500 hover:scale-[1.01] shadow-[0_0_30px_rgba(6,182,212,0.3)] disabled:opacity-70'
            : 'bg-white/5 text-on-dark-subtle border border-white/10 cursor-not-allowed'
        }`}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Analyzing…</span>
          </>
        ) : !hasSelectedArea ? (
          <>
            <BarChart3 className="h-4 w-4" />
            <span>Select an area to analyze</span>
          </>
        ) : (
          <>
            <BarChart3 className="h-4 w-4" />
            <span>Analyze {area.name}</span>
          </>
        )}
      </button>

      {/* Section D — Result */}
      {result && (
        <div
          className="space-y-4 animate-in"
          style={{ animation: 'fadeSlideIn 500ms ease-out' }}
        >
          <style>{`@keyframes fadeSlideIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }`}</style>

          {/* D1 — Score ring */}
          <div
            className="rounded-2xl p-6 border flex flex-col items-center"
            style={{ background: result.bgColor, borderColor: result.borderColor }}
          >
            <div className="relative h-36 w-36">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140">
                <circle cx="70" cy="70" r={radius} stroke="rgba(255,255,255,0.08)" strokeWidth="10" fill="none" />
                <circle
                  cx="70" cy="70" r={radius}
                  stroke={result.color} strokeWidth="10" fill="none" strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-on-dark">{result.score}</span>
                <span className="text-xs text-on-dark-subtle">/ 100</span>
              </div>
            </div>
            <div className="mt-3 text-center">
              <div className="text-2xl mb-1">{result.badge}</div>
              <p className="font-bold text-base" style={{ color: result.color }}>{result.recommendation}</p>
            </div>
          </div>

          {/* D1b — Actions */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-cyan-500/30 text-on-dark text-xs font-semibold transition-colors"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy to clipboard
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-on-dark text-xs font-bold transition-colors disabled:opacity-60"
              title={!user && !authLoading ? 'Sign in required' : 'Save to your reports'}
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              {saving ? 'Saving…' : 'Save report'}
            </button>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={pdfBusy === 'download'}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 text-on-dark text-xs font-bold shadow-[0_0_20px_rgba(6,182,212,0.35)] hover:shadow-[0_0_30px_rgba(139,92,246,0.5)] hover:scale-[1.01] active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {pdfBusy === 'download' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
              📄 Download PDF
            </button>
            <button
              type="button"
              onClick={handleSharePdf}
              disabled={pdfBusy === 'share'}
              aria-label="Share report"
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-cyan-500/40 bg-white/5 text-cyan-200 text-xs font-semibold hover:bg-cyan-500/15 hover:border-cyan-400 active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {pdfBusy === 'share' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Share2 className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
          {!authLoading && !user && (
            <p className="text-[11px] text-amber-300/80 -mt-2">
              Sign in to save this recommendation to your reports.
            </p>
          )}

          <div className="bg-white/5 backdrop-blur border border-white/10 rounded-xl p-4">
            <h4 className="text-sm font-semibold text-on-dark mb-3">Factor Analysis Breakdown</h4>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={result.factorScores} margin={{ top: 10, right: 10, left: -20, bottom: 40 }}>
                <XAxis
                  dataKey="label"
                  stroke="rgba(255,255,255,0.4)"
                  fontSize={10}
                  angle={-30}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={10} domain={[0, 100]} />
                <Tooltip content={<FactorTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {result.factorScores.map((f, i) => (
                    <Cell key={i} fill={f.positive ? '#06B6D4' : '#EF4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* D3 — Explanation */}
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <h4 className="text-sm font-semibold text-on-dark mb-2 flex items-center gap-2">
              <Info className="h-4 w-4 text-cyan-400" />
              AI Analysis Summary
            </h4>
            <p className="text-sm text-on-dark-muted leading-relaxed">{result.explanation}</p>
          </div>

          {/* D4 — Reasons */}
          {result.reasons.length > 0 && (
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <h4 className="text-sm font-semibold text-on-dark mb-3">Supporting Factors</h4>
              <ul className="space-y-2">
                {result.reasons.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-on-dark-muted">
                    <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* D5 — Risks */}
          {result.risks.length > 0 && (
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <h4 className="text-sm font-semibold text-on-dark mb-3">Risk Factors to Address</h4>
              <ul className="space-y-2">
                {result.risks.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-on-dark-muted">
                    <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* D6 — Disclaimer */}
          <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-bold text-amber-400 mb-1">Important Disclaimer</p>
                <p className="text-xs text-on-dark-subtle leading-relaxed">
                  This is an AI-assisted recommendation system based on simulated environmental and demographic data.
                  Final hospital placement decisions must be made by qualified urban planners, healthcare authorities,
                  environmental experts, and relevant government bodies. This tool is intended for preliminary planning support only.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
