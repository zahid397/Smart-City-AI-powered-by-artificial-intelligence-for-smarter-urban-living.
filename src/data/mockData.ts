import { Heart, Wind, Droplets, Building2, AlertTriangle, Flame, Shield, Activity } from "lucide-react";

export const airQuality = {
  index: 142,
  status: "Unhealthy",
  pm25: 68,
  pm10: 112,
  co2: 420,
  color: "orange" as const,
};

export const floodRisk = {
  level: "Moderate" as const,
  percentage: 58,
  affectedAreas: ["Mirpur", "Demra", "Badda", "Jatrabari"],
};

export const weeklyRiskChart = [
  { day: "Mon", airQuality: 120, floodRisk: 40, healthAlerts: 2 },
  { day: "Tue", airQuality: 135, floodRisk: 45, healthAlerts: 3 },
  { day: "Wed", airQuality: 158, floodRisk: 52, healthAlerts: 4 },
  { day: "Thu", airQuality: 165, floodRisk: 60, healthAlerts: 5 },
  { day: "Fri", airQuality: 142, floodRisk: 58, healthAlerts: 3 },
  { day: "Sat", airQuality: 128, floodRisk: 50, healthAlerts: 2 },
  { day: "Sun", airQuality: 118, floodRisk: 48, healthAlerts: 2 },
];

export const reportCategories = [
  { name: "Road Damage", value: 32, color: "hsl(var(--primary))" },
  { name: "Waste", value: 24, color: "hsl(var(--success))" },
  { name: "Waterlogging", value: 18, color: "hsl(var(--secondary))" },
  { name: "Safety", value: 14, color: "hsl(var(--warning))" },
  { name: "Other", value: 12, color: "hsl(var(--destructive))" },
];

export interface Hospital {
  id: string;
  name: string;
  type: "Government" | "Private" | "Clinic" | "Veterinarian";
  distance: string;
  phone: string;
  emergency: boolean;
  beds: number;
  rating: number;
  /** District / city the hospital is located in */
  district: string;
  /** Latitude (WGS84) — used for map and Directions */
  lat: number;
  /** Longitude (WGS84) */
  lng: number;
  /** Human-readable address */
  address: string;
  /** Approximate treatment budget per visit/admission, in BDT (৳) */
  avgBudget?: number;
}

/** Default approx budgets in BDT by type (used when avgBudget not set). */
export const defaultBudgetByType: Record<Hospital["type"], number> = {
  Government: 1500,
  Clinic: 5000,
  Private: 25000,
  Veterinarian: 3500,
};

export const getHospitalBudget = (h: Hospital): number =>
  typeof h.avgBudget === "number" ? h.avgBudget : defaultBudgetByType[h.type];

export const hospitals: Hospital[] = [
  // ─── Dhaka ───
  { id: "h1", name: "Dhaka Medical College Hospital", type: "Government", distance: "1.2 km", phone: "+880255165088", emergency: true, beds: 24, rating: 4.3,
    district: "Dhaka", lat: 23.7257, lng: 90.3975, address: "Bakshi Bazar, Dhaka 1000" },
  { id: "h2", name: "Square Hospitals Ltd.", type: "Private", distance: "2.8 km", phone: "+88029658800", emergency: true, beds: 18, rating: 4.7,
    district: "Dhaka", lat: 23.7521, lng: 90.3782, address: "18/F West Panthapath, Dhaka 1205" },
  { id: "h3", name: "United Hospital Ltd.", type: "Private", distance: "4.1 km", phone: "+88028836000", emergency: true, beds: 32, rating: 4.6,
    district: "Dhaka", lat: 23.8041, lng: 90.4152, address: "Plot 15, Road 71, Gulshan, Dhaka 1212" },
  { id: "h4", name: "Sir Salimullah Medical College", type: "Government", distance: "3.5 km", phone: "+88027319002", emergency: true, beds: 12, rating: 4.1,
    district: "Dhaka", lat: 23.7104, lng: 90.4074, address: "Mitford Rd, Dhaka 1100" },
  { id: "h5", name: "Popular Diagnostic Centre", type: "Clinic", distance: "0.9 km", phone: "+88029669301", emergency: false, beds: 6, rating: 4.4,
    district: "Dhaka", lat: 23.7461, lng: 90.3742, address: "House 16, Road 2, Dhanmondi, Dhaka 1205" },
  { id: "h6", name: "Apollo Hospitals Dhaka (Evercare)", type: "Private", distance: "6.3 km", phone: "+88028401661", emergency: true, beds: 28, rating: 4.8,
    district: "Dhaka", lat: 23.8129, lng: 90.4267, address: "Plot 81, Block E, Bashundhara R/A, Dhaka 1229" },
  { id: "h7", name: "BIRDEM General Hospital", type: "Private", distance: "2.1 km", phone: "+88029661551", emergency: true, beds: 20, rating: 4.5,
    district: "Dhaka", lat: 23.7384, lng: 90.3915, address: "122 Kazi Nazrul Islam Ave, Shahbagh, Dhaka 1000" },
  { id: "h8", name: "Holy Family Red Crescent Hospital", type: "Private", distance: "3.0 km", phone: "+88029351722", emergency: true, beds: 15, rating: 4.2,
    district: "Dhaka", lat: 23.7458, lng: 90.4045, address: "1 Eskaton Garden Rd, Dhaka 1217" },

  // ─── Chattogram ───
  { id: "h9", name: "Chittagong Medical College Hospital", type: "Government", distance: "—", phone: "+880312502057", emergency: true, beds: 30, rating: 4.2,
    district: "Chattogram", lat: 22.3596, lng: 91.8316, address: "K B Fazlul Kader Rd, Chattogram 4203" },
  { id: "h10", name: "Chevron Clinical Laboratory", type: "Clinic", distance: "—", phone: "+880312856613", emergency: false, beds: 8, rating: 4.3,
    district: "Chattogram", lat: 22.3569, lng: 91.8137, address: "GEC Circle, Chattogram" },
  { id: "h11", name: "Imperial Hospital Ltd.", type: "Private", distance: "—", phone: "+880961126000", emergency: true, beds: 22, rating: 4.6,
    district: "Chattogram", lat: 22.3766, lng: 91.8135, address: "Zakir Hossain Rd, Pahartali, Chattogram" },

  // ─── Sylhet ───
  { id: "h12", name: "Sylhet MAG Osmani Medical College Hospital", type: "Government", distance: "—", phone: "+880821713667", emergency: true, beds: 18, rating: 4.0,
    district: "Sylhet", lat: 24.9042, lng: 91.8328, address: "Medical Rd, Sylhet 3100" },
  { id: "h13", name: "Mount Adora Hospital", type: "Private", distance: "—", phone: "+880821719090", emergency: true, beds: 14, rating: 4.4,
    district: "Sylhet", lat: 24.8949, lng: 91.8687, address: "Akhalia, Sylhet 3100" },

  // ─── Rajshahi ───
  { id: "h14", name: "Rajshahi Medical College Hospital", type: "Government", distance: "—", phone: "+880721772150", emergency: true, beds: 20, rating: 4.1,
    district: "Rajshahi", lat: 24.3686, lng: 88.6024, address: "Laxmipur, Rajshahi 6000" },
  { id: "h15", name: "Islami Bank Medical College Hospital", type: "Private", distance: "—", phone: "+880721750038", emergency: true, beds: 12, rating: 4.2,
    district: "Rajshahi", lat: 24.3744, lng: 88.6042, address: "Naodapara, Rajshahi" },

  // ─── Khulna ───
  { id: "h16", name: "Khulna Medical College Hospital", type: "Government", distance: "—", phone: "+880417212146", emergency: true, beds: 16, rating: 4.0,
    district: "Khulna", lat: 22.8081, lng: 89.5403, address: "Boyra Main Rd, Khulna 9000" },
  { id: "h17", name: "Gazi Medical College Hospital", type: "Private", distance: "—", phone: "+880417253000", emergency: true, beds: 18, rating: 4.3,
    district: "Khulna", lat: 22.8193, lng: 89.5547, address: "Khulna 9100" },

  // ─── Veterinarian / Pet hospitals ───
  { id: "h18", name: "Dhaka Pet and Animal Hospital", type: "Veterinarian", distance: "1.8 km", phone: "+8801711234567", emergency: true, beds: 8, rating: 4.7,
    district: "Dhaka", lat: 23.8067, lng: 90.3686, address: "Mirpur 10, Dhaka" },
  { id: "h19", name: "City Vet Clinic and Animal Care", type: "Veterinarian", distance: "2.4 km", phone: "+8801822345678", emergency: true, beds: 6, rating: 4.6,
    district: "Dhaka", lat: 23.7461, lng: 90.3742, address: "Dhanmondi, Dhaka" },
  { id: "h20", name: "Green Paws Veterinary Center", type: "Veterinarian", distance: "3.1 km", phone: "+8801933456789", emergency: false, beds: 5, rating: 4.4,
    district: "Dhaka", lat: 23.8759, lng: 90.3795, address: "Uttara, Dhaka" },
  { id: "h21", name: "Animal Care Hospital BD", type: "Veterinarian", distance: "4.2 km", phone: "+8801644567890", emergency: true, beds: 10, rating: 4.5,
    district: "Dhaka", lat: 23.7925, lng: 90.4078, address: "Gulshan, Dhaka" },
];

export interface Alert {
  id: string;
  type: "health" | "environment" | "city";
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  message: string;
  time: string;
  icon: typeof Heart;
}

export const alerts: Alert[] = [
  { id: "a1", type: "environment", severity: "high", title: "Air Quality Alert", message: "PM2.5 levels exceed safe thresholds in Mirpur area. Limit outdoor activity.", time: "12 min ago", icon: Wind },
  { id: "a2", type: "environment", severity: "medium", title: "Flood Risk Update", message: "Moderate flood risk in low-lying areas due to continued rainfall.", time: "1 hr ago", icon: Droplets },
  { id: "a3", type: "health", severity: "critical", title: "Dengue Outbreak", message: "Increased dengue cases reported. Use mosquito nets and remove stagnant water.", time: "3 hr ago", icon: Heart },
  { id: "a4", type: "city", severity: "low", title: "Road Closure", message: "Gulshan Avenue closed for repair work until tomorrow.", time: "5 hr ago", icon: Building2 },
  { id: "a5", type: "environment", severity: "high", title: "Heatwave Warning", message: "Temperature expected to reach 38°C tomorrow. Stay hydrated.", time: "8 hr ago", icon: Flame },
];

export const emergencyContacts = [
  { name: "Ambulance", number: "999", icon: Activity, color: "destructive" },
  { name: "Police", number: "999", icon: Shield, color: "secondary" },
  { name: "Fire Service", number: "199", icon: Flame, color: "warning" },
  { name: "Intl. Emergency", number: "112", icon: AlertTriangle, color: "secondary" },
  { name: "Pet Emergency", number: "+8801800738537", icon: Heart, color: "success" },
];

export const stats = [
  { label: "Active Users", value: "10K+", icon: "users" },
  { label: "Cities Covered", value: "50+", icon: "map" },
  { label: "Reports Filed", value: "25K+", icon: "file" },
  { label: "System Uptime", value: "99.9%", icon: "zap" },
];

export const testimonials = [
  { name: "Rahima Khatun", role: "Resident, Mirpur", quote: "SmartLife AI helped me identify dengue symptoms early. The hospital finder saved precious time during emergency.", avatar: "RK" },
  { name: "Dr. Karim Ahmed", role: "Public Health Official", quote: "An indispensable tool for community health monitoring. The data accuracy is impressive.", avatar: "KA" },
  { name: "Tanvir Hassan", role: "City Planner, Dhaka", quote: "Citizen reports through SmartLife AI streamlined our response to urban issues by over 60%.", avatar: "TH" },
];

export const healthTips = [
  { title: "Stay Hydrated", desc: "Drink at least 8 glasses of water daily, especially in hot weather." },
  { title: "Hand Hygiene", desc: "Wash hands frequently with soap for at least 20 seconds." },
  { title: "Balanced Diet", desc: "Include fruits, vegetables, and protein in every meal." },
  { title: "Regular Exercise", desc: "Aim for 30 minutes of physical activity 5 days a week." },
  { title: "Quality Sleep", desc: "Get 7-9 hours of sleep nightly for optimal health." },
];

export const airQualityTrend = [
  { day: "Mon", aqi: 120 },
  { day: "Tue", aqi: 135 },
  { day: "Wed", aqi: 158 },
  { day: "Thu", aqi: 165 },
  { day: "Fri", aqi: 142 },
  { day: "Sat", aqi: 128 },
  { day: "Sun", aqi: 118 },
];

export interface CityReport {
  id: string;
  title: string;
  category: string;
  location: string;
  priority: "Low" | "Medium" | "High";
  description: string;
  status: string;
  createdAt: string;
  aiResponse: string;
}
