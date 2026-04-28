export interface AreaFactors {
  id: string;
  name: string;
  populationDensity: number;
  roadAccessibility: number;
  floodRisk: number;
  airPollution: number;
  existingHospitalCoverage: number;
  waterQuality: number;
  nearestHospitalKm: number;
  population: string;
  avgAQI: number;
  floodZone: 'High' | 'Moderate' | 'Low';
  hospitalCount: number;
  description: string;
}

export const AREAS: AreaFactors[] = [
  {
    id: 'mirpur',
    name: 'Mirpur',
    populationDensity: 82,
    roadAccessibility: 74,
    floodRisk: 45,
    airPollution: 55,
    existingHospitalCoverage: 38,
    waterQuality: 68,
    nearestHospitalKm: 3.2,
    population: '1,450,000',
    avgAQI: 142,
    floodZone: 'Moderate',
    hospitalCount: 6,
    description: 'Densely populated residential and commercial area with growing healthcare demand.',
  },
  {
    id: 'badda',
    name: 'Badda',
    populationDensity: 76,
    roadAccessibility: 62,
    floodRisk: 60,
    airPollution: 68,
    existingHospitalCoverage: 25,
    waterQuality: 55,
    nearestHospitalKm: 4.8,
    population: '920,000',
    avgAQI: 178,
    floodZone: 'Moderate',
    hospitalCount: 3,
    description: 'Rapidly developing area with limited healthcare infrastructure and high unmet demand.',
  },
  {
    id: 'demra',
    name: 'Demra',
    populationDensity: 68,
    roadAccessibility: 50,
    floodRisk: 80,
    airPollution: 72,
    existingHospitalCoverage: 18,
    waterQuality: 42,
    nearestHospitalKm: 6.5,
    population: '710,000',
    avgAQI: 195,
    floodZone: 'High',
    hospitalCount: 2,
    description: 'Industrial zone with high flood vulnerability and very limited medical access.',
  },
  {
    id: 'shyamoli',
    name: 'Shyamoli',
    populationDensity: 88,
    roadAccessibility: 85,
    floodRisk: 20,
    airPollution: 40,
    existingHospitalCoverage: 72,
    waterQuality: 82,
    nearestHospitalKm: 1.1,
    population: '680,000',
    avgAQI: 108,
    floodZone: 'Low',
    hospitalCount: 14,
    description: 'Well-connected area with strong existing hospital network — low unmet demand.',
  },
  {
    id: 'dhanmondi',
    name: 'Dhanmondi',
    populationDensity: 72,
    roadAccessibility: 88,
    floodRisk: 15,
    airPollution: 38,
    existingHospitalCoverage: 78,
    waterQuality: 88,
    nearestHospitalKm: 0.8,
    population: '590,000',
    avgAQI: 98,
    floodZone: 'Low',
    hospitalCount: 18,
    description: 'Established medical hub — well served by private and public healthcare providers.',
  },
  {
    id: 'uttara',
    name: 'Uttara',
    populationDensity: 65,
    roadAccessibility: 90,
    floodRisk: 22,
    airPollution: 32,
    existingHospitalCoverage: 45,
    waterQuality: 78,
    nearestHospitalKm: 2.4,
    population: '820,000',
    avgAQI: 112,
    floodZone: 'Low',
    hospitalCount: 9,
    description: 'Planned residential area with good infrastructure and moderate healthcare coverage.',
  },
];

export interface PlacementResult {
  score: number;
  recommendation: 'Strongly Recommended' | 'Recommended with Conditions' | 'Needs Further Review' | 'Not Recommended';
  color: string;
  bgColor: string;
  borderColor: string;
  badge: string;
  explanation: string;
  reasons: string[];
  risks: string[];
  factorScores: {
    label: string;
    value: number;
    weight: number;
    weightedScore: number;
    positive: boolean;
    icon: string;
  }[];
}

export function analyzePlacement(area: AreaFactors): PlacementResult {
  const positiveScore =
    (area.populationDensity * 0.25) +
    (area.roadAccessibility * 0.20) +
    ((100 - area.existingHospitalCoverage) * 0.25) +
    (area.waterQuality * 0.10);

  const negativeScore =
    (area.floodRisk * 0.12) +
    (area.airPollution * 0.08);

  const raw = positiveScore - negativeScore;
  const score = Math.max(0, Math.min(100, Math.round(raw)));

  const factorScores = [
    { label: 'Population Density', value: area.populationDensity, weight: 25, weightedScore: Math.round(area.populationDensity * 0.25), positive: true, icon: '👥' },
    { label: 'Road Accessibility', value: area.roadAccessibility, weight: 20, weightedScore: Math.round(area.roadAccessibility * 0.20), positive: true, icon: '🛣️' },
    { label: 'Healthcare Gap', value: 100 - area.existingHospitalCoverage, weight: 25, weightedScore: Math.round((100 - area.existingHospitalCoverage) * 0.25), positive: true, icon: '🏥' },
    { label: 'Water Quality', value: area.waterQuality, weight: 10, weightedScore: Math.round(area.waterQuality * 0.10), positive: true, icon: '💧' },
    { label: 'Flood Risk', value: area.floodRisk, weight: 12, weightedScore: Math.round(area.floodRisk * 0.12), positive: false, icon: '🌊' },
    { label: 'Air Pollution', value: area.airPollution, weight: 8, weightedScore: Math.round(area.airPollution * 0.08), positive: false, icon: '🌫️' },
  ];

  let recommendation: PlacementResult['recommendation'];
  let color: string;
  let bgColor: string;
  let borderColor: string;
  let badge: string;
  if (score >= 75) {
    recommendation = 'Strongly Recommended';
    color = '#10B981'; bgColor = 'rgba(16,185,129,0.1)'; borderColor = 'rgba(16,185,129,0.3)'; badge = '✅';
  } else if (score >= 55) {
    recommendation = 'Recommended with Conditions';
    color = '#06B6D4'; bgColor = 'rgba(6,182,212,0.1)'; borderColor = 'rgba(6,182,212,0.3)'; badge = '🔵';
  } else if (score >= 35) {
    recommendation = 'Needs Further Review';
    color = '#F59E0B'; bgColor = 'rgba(245,158,11,0.1)'; borderColor = 'rgba(245,158,11,0.3)'; badge = '⚠️';
  } else {
    recommendation = 'Not Recommended';
    color = '#EF4444'; bgColor = 'rgba(239,68,68,0.1)'; borderColor = 'rgba(239,68,68,0.3)'; badge = '❌';
  }

  const explanation = buildExplanation(area, score, recommendation);
  const { reasons, risks } = buildReasons(area);

  return { score, recommendation, color, bgColor, borderColor, badge, explanation, reasons, risks, factorScores };
}

function buildExplanation(area: AreaFactors, score: number, rec: PlacementResult['recommendation']): string {
  const gap = area.existingHospitalCoverage < 40
    ? 'significant gap in healthcare coverage'
    : area.existingHospitalCoverage < 65
    ? 'moderate healthcare coverage gap'
    : 'relatively strong existing healthcare coverage';

  const flood = area.floodRisk > 60
    ? 'High flood risk is a serious concern requiring major drainage infrastructure investment.'
    : area.floodRisk > 35
    ? 'Moderate flood risk means drainage planning should be part of site design.'
    : 'Low flood risk provides a stable construction environment.';

  const access = area.roadAccessibility > 75
    ? 'Excellent road connectivity ensures patient accessibility.'
    : area.roadAccessibility > 55
    ? 'Adequate road access supports patient flow with some improvement needed.'
    : 'Limited road accessibility poses a challenge for emergency response.';

  return `${area.name} has a ${gap}, with a population of approximately ${area.population} residents and ${area.hospitalCount} existing facilities. ${access} ${flood} Overall suitability score of ${score}/100 suggests this area is ${rec.toLowerCase()}.`;
}

function buildReasons(area: AreaFactors): { reasons: string[]; risks: string[] } {
  const reasons: string[] = [];
  const risks: string[] = [];

  if (area.populationDensity > 70) reasons.push(`High population density (${area.populationDensity}/100) creates strong healthcare demand`);
  if (area.roadAccessibility > 70) reasons.push(`Strong road accessibility (${area.roadAccessibility}/100) supports emergency and routine access`);
  if (area.existingHospitalCoverage < 40) reasons.push(`Low existing coverage (${area.existingHospitalCoverage}%) — ${area.nearestHospitalKm}km to nearest hospital indicates critical gap`);
  if (area.waterQuality > 70) reasons.push(`Good water quality (pH score ${area.waterQuality}/100) suitable for medical facility operations`);
  if (area.airPollution < 45) reasons.push(`Relatively clean air (AQI ${area.avgAQI}) — favorable for patient recovery environment`);

  if (area.floodRisk > 60) risks.push(`High flood zone classification — major drainage and flood-proofing required (risk score: ${area.floodRisk}/100)`);
  if (area.airPollution > 65) risks.push(`High air pollution (AQI ${area.avgAQI}) may affect outdoor patient areas and HVAC costs`);
  if (area.roadAccessibility < 55) risks.push(`Limited road network may delay emergency response — infrastructure upgrade recommended`);
  if (area.waterQuality < 55) risks.push(`Water quality concerns (score: ${area.waterQuality}/100) — advanced filtration systems required`);
  if (area.existingHospitalCoverage > 65) risks.push(`High existing hospital coverage — additional facility may face low occupancy rates`);

  return { reasons, risks };
}
