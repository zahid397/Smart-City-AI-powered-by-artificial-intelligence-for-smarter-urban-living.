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
  type: "Government" | "Private" | "Clinic";
  distance: string;
  phone: string;
  emergency: boolean;
  beds: number;
  rating: number;
}

export const hospitals: Hospital[] = [
  { id: "h1", name: "Dhaka Medical College Hospital", type: "Government", distance: "1.2 km", phone: "+880255165088", emergency: true, beds: 24, rating: 4.3 },
  { id: "h2", name: "Square Hospitals Ltd.", type: "Private", distance: "2.8 km", phone: "+88029658800", emergency: true, beds: 18, rating: 4.7 },
  { id: "h3", name: "United Hospital Ltd.", type: "Private", distance: "4.1 km", phone: "+88028836000", emergency: true, beds: 32, rating: 4.6 },
  { id: "h4", name: "Sir Salimullah Medical College", type: "Government", distance: "3.5 km", phone: "+88027319002", emergency: true, beds: 12, rating: 4.1 },
  { id: "h5", name: "Popular Diagnostic Centre", type: "Clinic", distance: "0.9 km", phone: "+88029669301", emergency: false, beds: 6, rating: 4.4 },
  { id: "h6", name: "Apollo Hospitals Dhaka", type: "Private", distance: "6.3 km", phone: "+88028401661", emergency: true, beds: 28, rating: 4.8 },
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
  { name: "Police", number: "999", icon: Shield, color: "secondary" },
  { name: "Ambulance", number: "199", icon: Activity, color: "destructive" },
  { name: "Fire Service", number: "199", icon: Flame, color: "warning" },
  { name: "DGHS Hotline", number: "16167", icon: Heart, color: "success" },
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
