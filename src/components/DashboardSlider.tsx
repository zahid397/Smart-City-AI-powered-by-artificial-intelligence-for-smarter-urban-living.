import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";

interface Slide {
  src: string;
  title: string;
  subtitle: string;
}

const slides: Slide[] = [
  {
    src: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1400&q=70",
    title: "Smart City Insights",
    subtitle: "AI-driven urban intelligence in real time",
  },
  {
    src: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1400&q=70",
    title: "Health & Wellness",
    subtitle: "Monitor city health metrics and alerts",
  },
  {
    src: "https://images.unsplash.com/photo-1532601224476-15c79f2f7a51?auto=format&fit=crop&w=1400&q=70",
    title: "Environment Watch",
    subtitle: "Air quality, water and weather forecasts",
  },
  {
    src: "https://images.unsplash.com/photo-1587613864521-9ef8dfe617cc?auto=format&fit=crop&w=1400&q=70",
    title: "Emergency Response",
    subtitle: "Faster action, smarter coordination",
  },
];

const INTERVAL_MS = 4500;

export default function DashboardSlider() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const { vibrate } = useSettings();

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, INTERVAL_MS);
    return () => clearInterval(id);
  }, [playing]);

  const go = (next: number) => {
    vibrate(15);
    setIndex((next + slides.length) % slides.length);
  };

  return (
    <section className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
      <div className="relative aspect-[16/7] sm:aspect-[16/6] w-full overflow-hidden bg-slate-100">
        {slides.map((s, i) => (
          <div
            key={s.src}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              i === index ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
            aria-hidden={i !== index}
          >
            <img
              src={s.src}
              alt={s.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-white">
              <h3 className="text-lg sm:text-2xl font-bold">{s.title}</h3>
              <p className="text-xs sm:text-sm text-white/80 mt-1">{s.subtitle}</p>
            </div>
          </div>
        ))}

        {/* Prev / next */}
        <button
          onClick={() => go(index - 1)}
          aria-label="Previous slide"
          className="absolute left-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/80 hover:bg-white text-slate-700 backdrop-blur flex items-center justify-center shadow"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={() => go(index + 1)}
          aria-label="Next slide"
          className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/80 hover:bg-white text-slate-700 backdrop-blur flex items-center justify-center shadow"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Dots */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-6 bg-white" : "w-2 bg-white/60 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white">
        <p className="text-xs text-slate-500">
          Slide <span className="font-semibold text-slate-700">{index + 1}</span> of {slides.length}
        </p>
        <button
          onClick={() => {
            vibrate(20);
            setPlaying((p) => !p);
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold rounded-xl px-4 py-2 bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow hover:shadow-md hover:scale-[1.02] transition-all"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {playing ? "Pause Slider" : "Play Slider"}
        </button>
      </div>
    </section>
  );
}
