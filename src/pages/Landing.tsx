import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import {
  Cpu, Sparkles, ArrowRight, Heart, Wind, Building2, AlertTriangle,
  Activity, BarChart3, Shield, Brain, Stethoscope, Zap, Star, ChevronDown,
} from "lucide-react";
import AmbientBackground from "@/components/AmbientBackground";
import { Button } from "@/components/ui/button";
import { QuantumGrid, ParticleVortex, ScanLineOverlay, TypewriterText, CinematicOrb } from "@/components/effects";
import smartCityHero from "@/assets/smart-city-hero.png";

const HeroScene3D = lazy(() => import("@/components/HeroScene3D"));

function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const dur = 1600;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      setVal(Math.floor(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, to]);
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

const features = [
  { icon: Heart, color: "from-pink-500 to-rose-500", title: "Health AI", desc: "Real-time symptom analysis powered by Gemini." },
  { icon: Wind, color: "from-cyan-500 to-blue-500", title: "Env Monitor", desc: "Live AQI, flood, and pollution intelligence." },
  { icon: Building2, color: "from-blue-500 to-indigo-500", title: "City Reports", desc: "AI-triaged community issue tracking." },
  { icon: AlertTriangle, color: "from-red-500 to-orange-500", title: "Emergency", desc: "Instant SOS hotlines and hospital finder." },
  { icon: Activity, color: "from-amber-500 to-yellow-500", title: "Smart Alerts", desc: "Severity-ranked warnings, never miss a critical event." },
  { icon: BarChart3, color: "from-purple-500 to-pink-500", title: "Analytics", desc: "Trend dashboards across health & environment." },
];

const problems = [
  { icon: Stethoscope, color: "text-red-400", bg: "bg-red-500/10", title: "Healthcare Access", desc: "Millions can't reach a doctor in time. Symptom triage shouldn't require a hospital visit." },
  { icon: Wind, color: "text-amber-400", bg: "bg-amber-500/10", title: "Environmental Blindness", desc: "Air, water, and flood risks change hourly — but most cities have no real-time visibility." },
  { icon: Building2, color: "text-blue-400", bg: "bg-blue-500/10", title: "City Inefficiency", desc: "Reported issues vanish into queues. Communities deserve transparent, AI-prioritized response." },
];

const steps = [
  { n: "01", icon: Brain, title: "Describe", desc: "Tell SmartLife AI your symptoms, location, or city issue in plain language." },
  { n: "02", icon: Zap, title: "Analyze", desc: "Our AI engine processes context, severity, and urgency in real-time." },
  { n: "03", icon: Shield, title: "Act", desc: "Get culturally-aware recommendations, hospital routes, and live alerts." },
];

const testimonials = [
  { initials: "RK", name: "Rahima Khatun", role: "Resident · Mirpur", quote: "SmartLife AI flagged my dengue symptoms early. The hospital finder saved hours during the emergency.", rating: 5 },
  { initials: "KA", name: "Dr. Karim Ahmed", role: "Public Health Officer", quote: "An indispensable tool for community monitoring. The data accuracy is genuinely impressive.", rating: 5 },
  { initials: "TH", name: "Tanvir Hassan", role: "City Planner · Dhaka", quote: "Citizen reports through SmartLife AI cut our response times by 60%.", rating: 5 },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      <AmbientBackground />

      {/* Cinematic layered effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <QuantumGrid className="absolute inset-0 opacity-60" nodeCount={28} animated={true} />
        <ParticleVortex className="absolute inset-0 opacity-50" particleCount={55} />
        <ScanLineOverlay opacity={0.025} speed={8} />
      </div>

      {/* NAV */}
      <nav className="relative z-20 mx-auto max-w-7xl px-4 lg:px-8 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="relative h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-500 flex items-center justify-center glow-cyan">
            <Cpu className="h-5 w-5 text-white" />
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-cyan-400 animate-pulse" />
          </div>
          <span className="text-lg font-bold gradient-heading">SmartLife AI</span>
        </Link>
        <div className="hidden md:flex items-center gap-7 text-sm text-slate-400">
          <a href="#features" className="hover:text-cyan-300 transition-colors">Features</a>
          <a href="#how" className="hover:text-cyan-300 transition-colors">How It Works</a>
          <a href="#stats" className="hover:text-cyan-300 transition-colors">About</a>
        </div>
        <Link to="/dashboard">
          <Button className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:shadow-[0_0_24px_rgba(6,182,212,0.5)] transition-all">
            Launch Dashboard
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </Link>
      </nav>

      {/* HERO */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8 pt-8 pb-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[80vh]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-400 font-semibold mb-5 flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5" /> AI-Powered Smart City Platform
          </p>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight">
            <span className="gradient-heading">
              <TypewriterText text="The Future" speed={45} showCursor={false} />
            </span>
            <br />
            <span className="text-slate-100">of Urban</span>{" "}
            <span className="gradient-heading">Intelligence</span>
          </h1>
          <p className="mt-6 text-lg text-slate-400 max-w-xl leading-relaxed">
            Real-time AI monitoring for health, environment, and city services — built for communities that need it most.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/dashboard">
              <Button size="lg" className="h-12 px-6 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 text-white text-base hover:shadow-[0_0_32px_rgba(6,182,212,0.55)] transition-all">
                Explore Dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <a href="#how">
              <Button size="lg" variant="outline" className="h-12 px-6 border-white/10 bg-white/[0.03] backdrop-blur-xl hover:border-cyan-500/40 hover:text-cyan-300">
                See How It Works
              </Button>
            </a>
          </div>

          {/* Floating stat badges */}
          <div className="mt-10 flex flex-wrap gap-3">
            {[
              { v: "98%", l: "Accuracy" },
              { v: "10K+", l: "Users" },
              { v: "50+", l: "Cities" },
            ].map((s, i) => (
              <motion.div
                key={s.l}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.12 }}
                className="neon-card px-4 py-2.5 flex items-center gap-2.5"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-lg font-bold gradient-heading">{s.v}</span>
                <span className="text-[10px] uppercase tracking-widest text-slate-500">{s.l}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 3D scene */}
        <div className="relative h-[420px] md:h-[520px] lg:h-[600px]">
          {/* Cinematic orb halo behind 3D scene */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-70">
            <CinematicOrb size={320} color="cyan" intensity={1.05} className="animate-float-slow" />
          </div>
          <Suspense fallback={
            <div className="h-full w-full flex items-center justify-center">
              <div className="h-32 w-32 rounded-full bg-gradient-to-br from-cyan-500/40 via-blue-500/30 to-purple-500/30 blur-md animate-pulse" />
            </div>
          }>
            <HeroScene3D />
          </Suspense>
          {/* Floating icon labels */}
          {[
            { icon: Heart, label: "Health", color: "text-pink-400 bg-pink-500/10", pos: "top-6 left-4" },
            { icon: Wind, label: "Air", color: "text-cyan-400 bg-cyan-500/10", pos: "top-12 right-4" },
            { icon: Building2, label: "City", color: "text-blue-400 bg-blue-500/10", pos: "bottom-16 left-2" },
            { icon: AlertTriangle, label: "Alerts", color: "text-amber-400 bg-amber-500/10", pos: "bottom-8 right-6" },
          ].map(({ icon: Icon, label, color, pos }, i) => (
            <motion.div
              key={label}
              animate={{ y: [-8, 8, -8] }}
              transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}
              className={`absolute ${pos} pointer-events-none`}
            >
              <div className="neon-card px-3 py-2 flex items-center gap-2">
                <div className={`h-7 w-7 rounded-lg flex items-center justify-center ${color}`}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <span className="text-[11px] font-medium text-slate-300">{label}</span>
              </div>
            </motion.div>
          ))}
        </div>

        <a href="#problem" className="absolute bottom-4 left-1/2 -translate-x-1/2 text-slate-600 hover:text-cyan-400 transition-colors animate-bounce">
          <ChevronDown className="h-5 w-5" />
        </a>
      </section>

      {/* CITY SHOWCASE BANNER */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative rounded-3xl overflow-hidden border border-cyan-500/20 shadow-[0_0_60px_rgba(6,182,212,0.18)] group"
        >
          <img
            src={smartCityHero}
            alt="Futuristic smart city skyline at night with AI network connections, holographic data overlays, and live monitoring dashboards"
            loading="lazy"
            className="w-full h-auto block transition-transform duration-[1400ms] ease-out group-hover:scale-[1.02]"
          />
          {/* Cinematic overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/40 via-transparent to-background/30 pointer-events-none" />

          {/* Floating glow */}
          <div className="absolute -top-20 -right-20 w-72 h-72 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none animate-pulse" />

          {/* Caption */}
          <div className="absolute bottom-0 left-0 right-0 p-5 md:p-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-cyan-300/90 font-semibold mb-2 flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" /> Live City Intelligence
              </p>
              <h3 className="text-2xl md:text-4xl font-black gradient-heading max-w-2xl leading-tight">
                One unified view of your entire city
              </h3>
              <p className="text-sm text-slate-300/80 max-w-xl mt-2">
                Traffic, air quality, energy, public safety, and waste — streamed in real time, analyzed by AI.
              </p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-[11px] font-semibold backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
                <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              LIVE
            </div>
          </div>
        </motion.div>
      </section>


      {/* PROBLEM */}
      <section id="problem" className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8 py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-red-400 font-semibold mb-3">The Problem</p>
          <h2 className="text-4xl md:text-5xl font-bold gradient-heading">Cities are flying blind</h2>
        </motion.div>
        <motion.div
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={{ animate: { transition: { staggerChildren: 0.12 } } }}
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {problems.map((p) => (
            <motion.div
              key={p.title}
              variants={{ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 } }}
              className="neon-card neon-card-hover p-7"
            >
              <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${p.bg} ${p.color} mb-4`}>
                <p.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-100 mb-2">{p.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{p.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8 py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-400 font-semibold mb-3">The Solution</p>
          <h2 className="text-4xl md:text-5xl font-bold gradient-heading">From signal to action in seconds</h2>
        </motion.div>
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-8 left-[16%] right-[16%] h-px bg-gradient-to-r from-cyan-500/40 via-blue-500/40 to-purple-500/40" />
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative text-center"
            >
              <div className="relative mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-500 flex items-center justify-center glow-cyan mb-5">
                <s.icon className="h-7 w-7 text-white" />
                <span className="absolute -top-2 -right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/80 border border-cyan-500/40 text-cyan-300">
                  {s.n}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-100 mb-2">{s.title}</h3>
              <p className="text-sm text-slate-400 max-w-xs mx-auto">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8 py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-purple-400 font-semibold mb-3">Capabilities</p>
          <h2 className="text-4xl md:text-5xl font-bold gradient-heading">Six modules. One brain.</h2>
        </motion.div>
        <motion.div
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={{ animate: { transition: { staggerChildren: 0.08 } } }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {features.map((f) => (
            <motion.div
              key={f.title}
              variants={{ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 } }}
              whileHover={{ y: -4 }}
              className="neon-card neon-card-hover p-6 relative overflow-hidden group"
            >
              <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r ${f.color}`} />
              <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                <f.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-slate-100 mb-1.5">{f.title}</h3>
              <p className="text-sm text-slate-400">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* STATS */}
      <section id="stats" className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8 py-20">
        <div className="neon-card p-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { v: 10000, s: "+", l: "Active Users" },
            { v: 50, s: "+", l: "Cities Covered" },
            { v: 98, s: "%", l: "AI Accuracy" },
            { v: 24, s: "/7", l: "Live Monitoring" },
          ].map((stat) => (
            <div key={stat.l} className="text-center">
              <p className="text-4xl md:text-5xl font-black gradient-heading">
                <CountUp to={stat.v} suffix={stat.s} />
              </p>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500 mt-2">{stat.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8 py-24">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-400 font-semibold mb-3">Trusted by Communities</p>
          <h2 className="text-4xl md:text-5xl font-bold gradient-heading">Real stories. Real impact.</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="neon-card neon-card-hover p-6"
            >
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: t.rating }).map((_, k) => (
                  <Star key={k} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed mb-5">"{t.quote}"</p>
              <div className="flex items-center gap-3 pt-4 border-t border-white/[0.06]">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-100">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative neon-card p-12 md:p-16 text-center overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-purple-500/10" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
          <div className="relative">
            <h2 className="text-3xl md:text-5xl font-black gradient-heading mb-4">
              Start Protecting Your Community Today
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto mb-8">
              Join thousands monitoring health, environment, and city services in real-time.
            </p>
            <Link to="/dashboard">
              <Button size="lg" className="h-12 px-8 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 text-white text-base hover:shadow-[0_0_40px_rgba(6,182,212,0.6)] transition-all">
                Launch SmartLife AI <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      <footer className="relative z-10 border-t border-white/[0.06] py-8 text-center text-xs text-slate-600">
        © 2026 SmartLife AI — Built for the cities of tomorrow.
      </footer>
    </div>
  );
}
