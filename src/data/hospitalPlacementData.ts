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
  {
    id: 'gazipur',
    name: 'Gazipur',
    populationDensity: 84,
    roadAccessibility: 66,
    floodRisk: 38,
    airPollution: 74,
    existingHospitalCoverage: 30,
    waterQuality: 58,
    nearestHospitalKm: 5.7,
    population: '2,670,000',
    avgAQI: 184,
    floodZone: 'Moderate',
    hospitalCount: 8,
    description: 'Industrial and fast-growing district with heavy worker population and increasing healthcare pressure.',
  },
  {
    id: 'narayanganj',
    name: 'Narayanganj',
    populationDensity: 86,
    roadAccessibility: 70,
    floodRisk: 58,
    airPollution: 72,
    existingHospitalCoverage: 34,
    waterQuality: 50,
    nearestHospitalKm: 4.2,
    population: '2,950,000',
    avgAQI: 188,
    floodZone: 'Moderate',
    hospitalCount: 10,
    description: 'High-density river-adjacent district with strong emergency care demand and flood planning needs.',
  },
  {
    id: 'savar',
    name: 'Savar / Ashulia',
    populationDensity: 79,
    roadAccessibility: 64,
    floodRisk: 42,
    airPollution: 66,
    existingHospitalCoverage: 28,
    waterQuality: 60,
    nearestHospitalKm: 5.4,
    population: '1,390,000',
    avgAQI: 171,
    floodZone: 'Moderate',
    hospitalCount: 5,
    description: 'Large peri-urban and garment-industry belt where hospital access gaps remain significant.',
  },
  {
    id: 'chattogram',
    name: 'Chattogram',
    populationDensity: 74,
    roadAccessibility: 76,
    floodRisk: 52,
    airPollution: 62,
    existingHospitalCoverage: 52,
    waterQuality: 57,
    nearestHospitalKm: 2.9,
    population: '5,200,000',
    avgAQI: 158,
    floodZone: 'Moderate',
    hospitalCount: 24,
    description: 'Major port city with strong regional demand, congestion, hill drainage, and coastal resilience concerns.',
  },
  {
    id: 'sylhet',
    name: 'Sylhet',
    populationDensity: 58,
    roadAccessibility: 68,
    floodRisk: 64,
    airPollution: 34,
    existingHospitalCoverage: 44,
    waterQuality: 72,
    nearestHospitalKm: 3.6,
    population: '700,000',
    avgAQI: 92,
    floodZone: 'High',
    hospitalCount: 8,
    description: 'Regional city with cleaner air but recurring flood exposure requiring resilient medical infrastructure.',
  },
  {
    id: 'rajshahi',
    name: 'Rajshahi',
    populationDensity: 55,
    roadAccessibility: 78,
    floodRisk: 28,
    airPollution: 36,
    existingHospitalCoverage: 48,
    waterQuality: 76,
    nearestHospitalKm: 2.8,
    population: '950,000',
    avgAQI: 96,
    floodZone: 'Low',
    hospitalCount: 11,
    description: 'Well-connected divisional city with comparatively lower environmental risk and moderate coverage gaps.',
  },
  {
    id: 'khulna',
    name: 'Khulna',
    populationDensity: 61,
    roadAccessibility: 70,
    floodRisk: 68,
    airPollution: 49,
    existingHospitalCoverage: 46,
    waterQuality: 45,
    nearestHospitalKm: 3.9,
    population: '1,500,000',
    avgAQI: 124,
    floodZone: 'High',
    hospitalCount: 12,
    description: 'Southwestern urban center where cyclone, salinity, and water resilience should guide site selection.',
  },
  {
    id: 'barishal',
    name: 'Barishal',
    populationDensity: 54,
    roadAccessibility: 60,
    floodRisk: 70,
    airPollution: 38,
    existingHospitalCoverage: 42,
    waterQuality: 52,
    nearestHospitalKm: 4.4,
    population: '650,000',
    avgAQI: 102,
    floodZone: 'High',
    hospitalCount: 7,
    description: 'Riverine city where healthcare expansion must account for flood-safe access and evacuation routes.',
  },
  {
    id: 'rangpur',
    name: 'Rangpur',
    populationDensity: 50,
    roadAccessibility: 63,
    floodRisk: 36,
    airPollution: 41,
    existingHospitalCoverage: 36,
    waterQuality: 66,
    nearestHospitalKm: 4.1,
    population: '900,000',
    avgAQI: 110,
    floodZone: 'Moderate',
    hospitalCount: 8,
    description: 'Northern divisional hub with moderate infrastructure and important catchment-area healthcare needs.',
  },
  {
    id: 'mymensingh',
    name: 'Mymensingh',
    populationDensity: 57,
    roadAccessibility: 65,
    floodRisk: 46,
    airPollution: 43,
    existingHospitalCoverage: 40,
    waterQuality: 63,
    nearestHospitalKm: 3.7,
    population: '850,000',
    avgAQI: 116,
    floodZone: 'Moderate',
    hospitalCount: 9,
    description: 'Growing divisional city serving surrounding districts with balanced but expandable medical coverage.',
  },
];

export const AREA_COORDS: Record<string, { lat: number; lng: number; areaId: string }> = {
  mirpur: { lat: 23.8223, lng: 90.3654, areaId: 'mirpur' },
  badda: { lat: 23.7806, lng: 90.4329, areaId: 'badda' },
  demra: { lat: 23.7245, lng: 90.4705, areaId: 'demra' },
  shyamoli: { lat: 23.7731, lng: 90.3584, areaId: 'shyamoli' },
  dhanmondi: { lat: 23.7461, lng: 90.3742, areaId: 'dhanmondi' },
  uttara: { lat: 23.8759, lng: 90.3795, areaId: 'uttara' },
  gazipur: { lat: 23.9999, lng: 90.4203, areaId: 'gazipur' },
  narayanganj: { lat: 23.6238, lng: 90.5000, areaId: 'narayanganj' },
  savar: { lat: 23.8583, lng: 90.2667, areaId: 'savar' },
  chattogram: { lat: 22.3569, lng: 91.7832, areaId: 'chattogram' },
  sylhet: { lat: 24.8949, lng: 91.8687, areaId: 'sylhet' },
  rajshahi: { lat: 24.3745, lng: 88.6042, areaId: 'rajshahi' },
  khulna: { lat: 22.8456, lng: 89.5403, areaId: 'khulna' },
  barishal: { lat: 22.7010, lng: 90.3535, areaId: 'barishal' },
  rangpur: { lat: 25.7439, lng: 89.2752, areaId: 'rangpur' },
  mymensingh: { lat: 24.7471, lng: 90.4203, areaId: 'mymensingh' },
};

export function matchCoordsToArea(lat: number, lng: number): string {
  let bestMatch = 'mirpur';
  let minDist = Infinity;

  Object.values(AREA_COORDS).forEach((coord) => {
    const dist = Math.hypot(lat - coord.lat, lng - coord.lng);
    if (dist < minDist) {
      minDist = dist;
      bestMatch = coord.areaId;
    }
  });

  return bestMatch;
}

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
