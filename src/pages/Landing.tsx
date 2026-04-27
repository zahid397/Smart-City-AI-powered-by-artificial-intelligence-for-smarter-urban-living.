import { Link } from "react-router-dom";
import {
  Sparkles, ArrowRight, HeartPulse, Globe2, FileWarning, Siren,
  Bell, Activity, Users, MapPin, FileText, Zap, ShieldAlert,
  AlertTriangle, Cpu, BarChart3, Quote, CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import FeatureCard from "@/components/FeatureCard";
import StatBadge from "@/components/StatBadge";
import { stats, testimonials } from "@/data/mockData";

const features = [
  { icon: HeartPulse, title: "AI Health Assistant", desc: "Get instant symptom analysis and recommendations from our AI doctor.", color: "destructive" as const },
  { icon: Globe2, title: "Environmental Monitor", desc: "Real-time air quality, flood risk, and pollution data for your area.", color: "success" as const },
  { icon: FileWarning, title: "City Reports", desc: "Report road damage, waste, and hazards directly to authorities.", color: "warning" as const },
  { icon: Siren, title: "Emergency Help", desc: "One-tap access to nearby hospitals and emergency hotlines.", color: "destructive" as const },
  { icon: Bell, title: "Smart Alerts", desc: "Personalized warnings about health, weather, and local emergencies.", color: "secondary" as const },
  { icon: BarChart3, title: "Real-time Data", desc: "Live dashboards with charts, trends, and predictive analytics.", color: "primary" as const },
];

const problems = [
  { icon: AlertTriangle, title: "Healthcare Access Gap", desc: "Millions lack timely access to medical guidance, leading to preventable deaths." },
  { icon: ShieldAlert, title: "Environmental Hazards", desc: "Air pollution and flooding affect 70% of urban populations in developing regions." },
  { icon: FileWarning, title: "Slow City Response", desc: "Citizens have no easy way to report issues, leaving infrastructure problems unresolved." },
];

const steps = [
  { num: "01", icon: Cpu, title: "Connect & Configure", desc: "Sign up in seconds and set your location for personalized insights." },
  { num: "02", icon: Activity, title: "AI Analyzes Risks", desc: "Our smart engine processes health, environment & city data in real time." },
  { num: "03", icon: CheckCircle2, title: "Take Action", desc: "Receive recommendations, file reports & access emergency resources." },
];

const statIcons = { users: Users, map: MapPin, file: FileText, zap: Zap };

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero animate-gradient" />
        <div className="absolute top-20 left-10 h-72 w-72 rounded-full bg-primary/20 blur-3xl animate-float" />
        <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-secondary/20 blur-3xl animate-float animation-delay-300" />

        <div className="container relative pt-20 pb-32 md:pt-32 md:pb-40">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card text-xs font-medium animate-fade-in-up">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Now powering 50+ cities worldwide</span>
            </div>

            <h1 className="mt-6 text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight animate-fade-in-up animation-delay-100">
              <span className="block">AI-Powered</span>
              <span className="block gradient-text">Smart City Platform</span>
            </h1>

            <p className="mt-6 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto animate-fade-in-up animation-delay-200">
              Solving healthcare, environmental risk, and urban challenges in developing regions —
              one intelligent insight at a time. Built for communities, powered by AI.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-in-up animation-delay-300">
              <Link to="/dashboard">
                <Button size="lg" className="bg-gradient-primary text-primary-foreground font-semibold gap-2 h-12 px-7 rounded-xl glow">
                  Open Dashboard <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="outline" className="border-white/10 h-12 px-7 rounded-xl">
                  Explore Features
                </Button>
              </a>
            </div>

            {/* Floating stat badges */}
            <div className="mt-14 flex flex-wrap items-center justify-center gap-4 animate-fade-in-up animation-delay-500">
              <StatBadge icon={Users} value="10K+" label="Active Users" delay={0} />
              <StatBadge icon={MapPin} value="50+" label="Cities" delay={200} />
              <StatBadge icon={Zap} value="99.9%" label="Uptime" delay={400} />
            </div>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="border-y border-white/5 bg-card/30">
        <div className="container py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s, i) => {
              const Icon = statIcons[s.icon as keyof typeof statIcons];
              return (
                <div key={s.label} className="text-center animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary mb-2">
                    <Icon className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <p className="text-3xl font-bold gradient-text">{s.value}</p>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{s.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PROBLEMS */}
      <section className="container py-20 md:py-28">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-primary font-semibold mb-3">The Problem</p>
          <h2 className="text-3xl md:text-4xl font-bold">Communities deserve better tools</h2>
          <p className="mt-3 text-muted-foreground">Three critical gaps make daily life harder than it should be.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {problems.map((p, i) => (
            <div key={p.title} className="glass-card p-6 border-destructive/20 animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/15 text-destructive mb-4">
                <p.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{p.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="container py-20 md:py-28">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-primary font-semibold mb-3">How It Works</p>
          <h2 className="text-3xl md:text-4xl font-bold">From signal to solution in seconds</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {steps.map((s, i) => (
            <div key={s.num} className="glass-card glass-card-hover p-6 relative animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
              <span className="absolute top-4 right-5 text-5xl font-black text-white/5">{s.num}</span>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-primary mb-4">
                <s.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{s.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="container py-20 md:py-28">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-primary font-semibold mb-3">Features</p>
          <h2 className="text-3xl md:text-4xl font-bold">Everything your city needs</h2>
          <p className="mt-3 text-muted-foreground">Six powerful modules unified into one beautiful experience.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <FeatureCard key={f.title} {...f} delay={i * 80} />
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="container py-20 md:py-28">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-primary font-semibold mb-3">Voices</p>
          <h2 className="text-3xl md:text-4xl font-bold">Trusted by people like you</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <div key={t.name} className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
              <Quote className="h-7 w-7 text-primary/60 mb-3" />
              <p className="text-sm leading-relaxed mb-5">"{t.quote}"</p>
              <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                <div className="h-10 w-10 rounded-full bg-gradient-primary flex items-center justify-center text-sm font-bold text-primary-foreground">
                  {t.avatar}
                </div>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container py-20">
        <div className="glass-card relative overflow-hidden p-10 md:p-16 text-center">
          <div className="absolute inset-0 gradient-hero opacity-50" />
          <div className="absolute -top-20 -right-20 h-80 w-80 rounded-full bg-primary/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-secondary/30 blur-3xl" />
          <div className="relative">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Start <span className="gradient-text">Protecting</span> Your Community
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto mb-8">
              Join thousands using SmartLife AI to keep their families and neighborhoods safe.
            </p>
            <Link to="/dashboard">
              <Button size="lg" className="bg-gradient-primary text-primary-foreground gap-2 h-12 px-8 rounded-xl glow">
                Open Dashboard <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5 mt-10">
        <div className="container py-10 grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold">
                SmartLife <span className="gradient-text">AI</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              Empowering communities with AI-driven health, environmental, and city tools.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold mb-3">Platform</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/dashboard" className="hover:text-foreground">Dashboard</Link></li>
              <li><Link to="/health" className="hover:text-foreground">Health</Link></li>
              <li><Link to="/environment" className="hover:text-foreground">Environment</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold mb-3">Resources</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/reports" className="hover:text-foreground">City Reports</Link></li>
              <li><Link to="/emergency" className="hover:text-foreground">Emergency</Link></li>
              <li><a href="#features" className="hover:text-foreground">Features</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/5">
          <div className="container py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <p>© 2026 SmartLife AI. Built for communities.</p>
            <p>All AI insights are illustrative and not medical advice.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
