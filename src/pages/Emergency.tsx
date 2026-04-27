import { useState } from "react";
import { Siren, Activity, Heart, Droplets } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import EmergencyBanner from "@/components/EmergencyBanner";
import HospitalCard from "@/components/HospitalCard";
import { hospitals, emergencyContacts } from "@/data/mockData";
import { cn } from "@/lib/utils";

const filters = ["All", "Government", "Private", "Emergency Only"] as const;
type Filter = typeof filters[number];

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

export default function Emergency() {
  const [filter, setFilter] = useState<Filter>("All");

  const filtered =
    filter === "All"
      ? hospitals
      : filter === "Emergency Only"
      ? hospitals.filter((h) => h.emergency)
      : hospitals.filter((h) => h.type === filter);

  return (
    <DashboardLayout title="Emergency Help">
      <div className="space-y-6">
        <div className="flex items-center gap-3 animate-fade-in-up">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-destructive/20 to-destructive/5 text-destructive flex items-center justify-center animate-pulse-glow">
            <Siren className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Emergency Help</h1>
            <p className="text-sm text-muted-foreground">Hotlines, hospitals, and life-saving guides</p>
          </div>
        </div>

        <EmergencyBanner />

        {/* Contact grid */}
        <div>
          <h3 className="font-semibold mb-3">Emergency Contacts</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {emergencyContacts.map((c, i) => (
              <a
                key={c.name}
                href={`tel:${c.number}`}
                className={cn(
                  "glass-card glass-card-hover p-5 bg-gradient-to-br animate-fade-in-up",
                  colorMap[c.color]
                )}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="h-10 w-10 rounded-xl bg-background/40 flex items-center justify-center mb-3">
                  <c.icon className="h-5 w-5" />
                </div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">{c.name}</p>
                <p className="text-2xl font-bold mt-1">{c.number}</p>
              </a>
            ))}
          </div>
        </div>

        {/* Hospitals */}
        <div>
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <h3 className="font-semibold">Nearby Hospitals</h3>
            <div className="flex flex-wrap items-center gap-2">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium border transition-all",
                    filter === f
                      ? "bg-gradient-primary text-primary-foreground border-transparent"
                      : "border-white/10 text-muted-foreground hover:border-white/20"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((h) => (
              <HospitalCard key={h.id} hospital={h} />
            ))}
          </div>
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
              colorMap[color]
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
