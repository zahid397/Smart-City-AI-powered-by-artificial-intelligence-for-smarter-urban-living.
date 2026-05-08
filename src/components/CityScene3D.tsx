import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "framer-motion";
import { Building2 } from "lucide-react";

/* Deterministic pseudo-random so the city is stable across renders */
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Building = {
  x: number; z: number; w: number; d: number; h: number;
  color: string; topColor: string; lit: boolean;
};

function useBuildings(count = 64): Building[] {
  return useMemo(() => {
    const rng = mulberry32(42);
    const palette = ["#6366F1", "#8B5CF6", "#A855F7", "#06B6D4", "#4F46E5", "#7C3AED"];
    const tops = ["#F59E0B", "#10B981", "#06B6D4", "#A855F7", "#EC4899"];
    const out: Building[] = [];
    const grid = 8; // 8x8 plot
    const spacing = 1.4;
    for (let gx = 0; gx < grid; gx++) {
      for (let gz = 0; gz < grid; gz++) {
        if (out.length >= count) break;
        // skip a few plots for parks / streets
        if (rng() < 0.18) continue;
        const jitterX = (rng() - 0.5) * 0.25;
        const jitterZ = (rng() - 0.5) * 0.25;
        const w = 0.55 + rng() * 0.45;
        const d = 0.55 + rng() * 0.45;
        const distFromCenter = Math.hypot(gx - grid / 2, gz - grid / 2);
        const heightBoost = Math.max(0, 1 - distFromCenter / (grid / 1.6));
        const h = 0.4 + rng() * 1.4 + heightBoost * 2.2;
        out.push({
          x: (gx - grid / 2) * spacing + jitterX,
          z: (gz - grid / 2) * spacing + jitterZ,
          w, d, h,
          color: palette[Math.floor(rng() * palette.length)],
          topColor: tops[Math.floor(rng() * tops.length)],
          lit: rng() > 0.35,
        });
      }
    }
    return out;
  }, [count]);
}

function BuildingMesh({ b }: { b: Building }) {
  return (
    <group position={[b.x, b.h / 2, b.z]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[b.w, b.h, b.d]} />
        <meshStandardMaterial
          color={b.color}
          emissive={b.color}
          emissiveIntensity={0.18}
          metalness={0.4}
          roughness={0.45}
        />
      </mesh>
      {/* glowing rooftop beacon */}
      {b.lit && (
        <mesh position={[0, b.h / 2 + 0.05, 0]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial
            color={b.topColor}
            emissive={b.topColor}
            emissiveIntensity={2}
          />
        </mesh>
      )}
    </group>
  );
}

function Streets() {
  // simple cross of bright streets
  return (
    <group position={[0, 0.011, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 0.5]} />
        <meshStandardMaterial color="#A855F7" emissive="#A855F7" emissiveIntensity={0.6} transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <planeGeometry args={[14, 0.5]} />
        <meshStandardMaterial color="#06B6D4" emissive="#06B6D4" emissiveIntensity={0.6} transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

function Drone({ radius, speed, height, color }: { radius: number; speed: number; height: number; color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed;
    ref.current.position.set(Math.cos(t) * radius, height + Math.sin(t * 2) * 0.15, Math.sin(t) * radius);
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.08, 12, 12]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.5} />
    </mesh>
  );
}

function CityGroup() {
  const ref = useRef<THREE.Group>(null);
  const buildings = useBuildings(56);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.08;
  });
  return (
    <group ref={ref}>
      {/* Ground plate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#0F172A" metalness={0.3} roughness={0.8} />
      </mesh>
      {/* Subtle grid lines via emissive ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <ringGeometry args={[6.5, 6.8, 64]} />
        <meshStandardMaterial color="#6366F1" emissive="#6366F1" emissiveIntensity={1.2} transparent opacity={0.45} />
      </mesh>
      <Streets />
      {buildings.map((b, i) => (
        <BuildingMesh key={i} b={b} />
      ))}
      <Drone radius={5.5} speed={0.5} height={3.2} color="#06B6D4" />
      <Drone radius={6.2} speed={-0.35} height={2.6} color="#F59E0B" />
      <Drone radius={4.8} speed={0.7} height={3.8} color="#A855F7" />
    </group>
  );
}

export default function CityScene3D() {
  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8 py-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-10"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-indigo-600 font-semibold mb-3 flex items-center justify-center gap-2">
          <Building2 className="h-3.5 w-3.5" /> Live 3D City Model
        </p>
        <h2 className="text-4xl md:text-5xl font-bold gradient-heading">
          A Smart City, in motion
        </h2>
        <p className="mt-3 text-slate-600 max-w-2xl mx-auto">
          An interactive 3D visualization of the connected urban network powered by SmartLife AI.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative rounded-3xl overflow-hidden border border-indigo-200/50 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 shadow-[0_20px_80px_rgba(79,70,229,0.25)]"
        style={{ height: "clamp(360px, 55vw, 560px)" }}
      >
        <Canvas
          camera={{ position: [8, 6, 9], fov: 45 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          dpr={[1, 2]}
          shadows
        >
          <Suspense fallback={null}>
            <fog attach="fog" args={["#0F172A", 14, 26]} />
            <ambientLight intensity={0.4} />
            <directionalLight position={[6, 10, 4]} intensity={1.2} color="#8B5CF6" castShadow />
            <pointLight position={[-6, 4, -4]} intensity={1.4} color="#06B6D4" />
            <pointLight position={[5, 3, 5]} intensity={1} color="#F59E0B" />
            <CityGroup />
          </Suspense>
        </Canvas>

        {/* Overlay HUD */}
        <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between text-[10px] uppercase tracking-[0.25em] font-semibold">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur border border-cyan-400/30 text-cyan-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live · Dhaka Sector 7
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur border border-violet-400/30 text-violet-200">
            56 Sensors · 3 Drones
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.25em] font-semibold">
          {[
            { l: "AQI", v: "82", c: "text-amber-300 border-amber-400/30" },
            { l: "Traffic", v: "Smooth", c: "text-emerald-300 border-emerald-400/30" },
            { l: "Power", v: "Stable", c: "text-cyan-300 border-cyan-400/30" },
            { l: "Alerts", v: "0", c: "text-indigo-300 border-indigo-400/30" },
          ].map((s) => (
            <div key={s.l} className={`flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur border ${s.c}`}>
              <span className="opacity-70">{s.l}</span>
              <span className="opacity-100">{s.v}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
