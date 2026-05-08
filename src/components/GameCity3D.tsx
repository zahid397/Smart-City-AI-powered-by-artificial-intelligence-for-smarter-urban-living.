import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import { motion } from "framer-motion";
import { Sun, Moon, Heart, Building2, GraduationCap, Trophy, Hospital } from "lucide-react";

/* ---------- Deterministic RNG ---------- */
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- Shared procedural "windows" texture ---------- */
function useWindowsTexture(night: boolean) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 256;
    const ctx = c.getContext("2d")!;
    // base wall color
    ctx.fillStyle = night ? "#1F2937" : "#475569";
    ctx.fillRect(0, 0, c.width, c.height);
    // window grid
    const cols = 4, rows = 10;
    const wW = 16, wH = 16;
    const gx = (c.width - cols * wW) / (cols + 1);
    const gy = (c.height - rows * wH) / (rows + 1);
    const rng = mulberry32(7);
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const lit = night ? rng() > 0.35 : rng() > 0.15;
        ctx.fillStyle = lit
          ? (night ? "#FDE68A" : "#FEF3C7")
          : (night ? "#0F172A" : "#1E293B");
        const x = gx + col * (wW + gx);
        const y = gy + r * (wH + gy);
        ctx.fillRect(x, y, wW, wH);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }, [night]);
}

/* ---------- Buildings ---------- */
type Bld = { x: number; z: number; w: number; d: number; h: number; rotY: number };

function buildBuildings(): Bld[] {
  const rng = mulberry32(11);
  const out: Bld[] = [];
  const grid = 7;
  const spacing = 3.2;
  for (let gx = 0; gx < grid; gx++) {
    for (let gz = 0; gz < grid; gz++) {
      // leave the central plaza for stadium
      const cx = gx - (grid - 1) / 2;
      const cz = gz - (grid - 1) / 2;
      if (Math.abs(cx) < 1.2 && Math.abs(cz) < 1.2) continue;
      if (rng() < 0.18) continue;
      const w = 1.4 + rng() * 0.7;
      const d = 1.4 + rng() * 0.7;
      const dist = Math.hypot(cx, cz);
      const h = 1.6 + rng() * 2.4 + Math.max(0, 1 - dist / 4) * 4.5;
      out.push({
        x: cx * spacing + (rng() - 0.5) * 0.4,
        z: cz * spacing + (rng() - 0.5) * 0.4,
        w, d, h,
        rotY: 0,
      });
    }
  }
  return out;
}

function Buildings({ night }: { night: boolean }) {
  const buildings = useMemo(() => buildBuildings(), []);
  const tex = useWindowsTexture(night);
  return (
    <group>
      {buildings.map((b, i) => {
        // clone texture so each building can have its own UV repeat
        const t = useMemo(() => {
          const tt = tex.clone();
          tt.needsUpdate = true;
          tt.repeat.set(Math.max(1, Math.round(b.w)), Math.max(2, Math.round(b.h * 0.9)));
          return tt;
        }, [tex, b.w, b.h]);
        return (
          <group key={i} position={[b.x, b.h / 2, b.z]}>
            {/* main body — windows on the 4 sides */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[b.w, b.h, b.d]} />
              <meshStandardMaterial
                map={t}
                emissiveMap={night ? t : undefined}
                emissive={night ? new THREE.Color("#FDE68A") : new THREE.Color("#000")}
                emissiveIntensity={night ? 0.6 : 0}
                roughness={0.8}
                metalness={0.1}
              />
            </mesh>
            {/* rooftop */}
            <mesh position={[0, b.h / 2 + 0.05, 0]}>
              <boxGeometry args={[b.w * 0.95, 0.1, b.d * 0.95]} />
              <meshStandardMaterial color={night ? "#0F172A" : "#334155"} roughness={0.9} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/* ---------- Trees (instanced) ---------- */
function Trees({ count = 80, night }: { count?: number; night: boolean }) {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const leaves = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => {
    const rng = mulberry32(23);
    const arr: { x: number; z: number; s: number }[] = [];
    for (let i = 0; i < count; i++) {
      // Avoid central area & on streets (roughly)
      let x = 0, z = 0, s = 0;
      for (let tries = 0; tries < 8; tries++) {
        x = (rng() - 0.5) * 22;
        z = (rng() - 0.5) * 22;
        s = 0.5 + rng() * 0.7;
        // avoid building plaza
        if (Math.hypot(x, z) > 2.5) break;
      }
      arr.push({ x, z, s });
    }
    return arr;
  }, [count]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (trunks.current) {
      data.forEach((t, i) => {
        dummy.position.set(t.x, 0.25 * t.s, t.z);
        dummy.scale.set(t.s, t.s, t.s);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        trunks.current!.setMatrixAt(i, dummy.matrix);
      });
      trunks.current.instanceMatrix.needsUpdate = true;
    }
    if (leaves.current) {
      data.forEach((t, i) => {
        dummy.position.set(t.x, 0.85 * t.s, t.z);
        dummy.scale.set(t.s, t.s, t.s);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        leaves.current!.setMatrixAt(i, dummy.matrix);
      });
      leaves.current.instanceMatrix.needsUpdate = true;
    }
  }, [data]);

  return (
    <group>
      <instancedMesh ref={trunks} args={[undefined, undefined, count]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 0.5, 6]} />
        <meshStandardMaterial color={night ? "#3E2723" : "#6D4C41"} roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={leaves} args={[undefined, undefined, count]} castShadow>
        <coneGeometry args={[0.45, 1.1, 8]} />
        <meshStandardMaterial color={night ? "#14532D" : "#22C55E"} roughness={0.7} />
      </instancedMesh>
    </group>
  );
}

/* ---------- Streets ---------- */
function Streets({ night }: { night: boolean }) {
  const roadColor = night ? "#1F2937" : "#374151";
  const laneColor = night ? "#FBBF24" : "#FACC15";
  return (
    <group position={[0, 0.01, 0]}>
      {/* main cross */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 1.6]} />
        <meshStandardMaterial color={roadColor} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <planeGeometry args={[26, 1.6]} />
        <meshStandardMaterial color={roadColor} roughness={1} />
      </mesh>
      {/* lane markers */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={`hx${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[-11 + i * 2, 0.005, 0]}>
          <planeGeometry args={[0.8, 0.08]} />
          <meshStandardMaterial color={laneColor} />
        </mesh>
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={`vz${i}`} rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.005, -11 + i * 2]}>
          <planeGeometry args={[0.8, 0.08]} />
          <meshStandardMaterial color={laneColor} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Stadium arch in the central plaza ---------- */
function Stadium() {
  return (
    <group position={[0, 0, 0]}>
      {/* arch */}
      <mesh position={[0, 1.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.2, 0.18, 16, 32, Math.PI]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.6} metalness={0.2} />
      </mesh>
      {/* field circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.55, 0.7, 32]} />
        <meshStandardMaterial color="#86EFAC" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[0.55, 32]} />
        <meshStandardMaterial color="#BBF7D0" />
      </mesh>
    </group>
  );
}

/* ---------- Animated drone ---------- */
function Drone({ radius, speed, height, color }: { radius: number; speed: number; height: number; color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed;
    ref.current.position.set(Math.cos(t) * radius, height + Math.sin(t * 2) * 0.2, Math.sin(t) * radius);
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.12, 10, 10]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} />
    </mesh>
  );
}

/* ---------- Map markers (HTML overlay via drei) ---------- */
type Marker = {
  id: string;
  pos: [number, number, number];
  label: string;
  color: string;
  bg: string;
  Icon: typeof Heart;
  pinColor: string;
};

const MARKERS: Marker[] = [
  { id: "health",   pos: [-1.6, 4.2,  1.2], label: "Live City Health", color: "text-pink-700",    bg: "bg-white",         Icon: Heart,           pinColor: "#EC4899" },
  { id: "hospital", pos: [ 3.2, 3.0, -2.4], label: "Hospital",         color: "text-white",       bg: "bg-rose-500",      Icon: Hospital,        pinColor: "#EF4444" },
  { id: "cityhall", pos: [ 2.0, 2.5,  2.6], label: "City Hall",        color: "text-amber-900",   bg: "bg-amber-300",     Icon: Building2,       pinColor: "#F59E0B" },
  { id: "school",   pos: [-2.6, 2.2, -2.2], label: "School",           color: "text-white",       bg: "bg-blue-500",      Icon: GraduationCap,   pinColor: "#3B82F6" },
  { id: "stadium",  pos: [ 0.0, 2.4,  0.0], label: "Stadium",          color: "text-white",       bg: "bg-emerald-600",   Icon: Trophy,          pinColor: "#10B981" },
];

function Markers() {
  return (
    <group>
      {MARKERS.map((m) => (
        <group key={m.id} position={m.pos}>
          {/* small 3D pin sphere */}
          <mesh>
            <sphereGeometry args={[0.18, 14, 14]} />
            <meshStandardMaterial color={m.pinColor} emissive={m.pinColor} emissiveIntensity={0.7} />
          </mesh>
          {/* HTML label */}
          <Html
            center
            distanceFactor={9}
            position={[0, 0.55, 0]}
            zIndexRange={[100, 0]}
          >
            <div
              className={`pointer-events-none flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold shadow-md ${m.bg} ${m.color}`}
              style={{ whiteSpace: "nowrap" }}
            >
              <m.Icon className="h-2.5 w-2.5" />
              {m.label}
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}

/* ---------- Scene ---------- */
function Scene({ night }: { night: boolean }) {
  return (
    <>
      <color attach="background" args={[night ? "#0B1220" : "#EEF2FF"]} />
      <fog attach="fog" args={[night ? "#0B1220" : "#EEF2FF", 22, 42]} />

      <ambientLight intensity={night ? 0.35 : 0.85} />
      <directionalLight
        position={[10, 14, 6]}
        intensity={night ? 0.5 : 1.2}
        color={night ? "#93C5FD" : "#FFFFFF"}
        castShadow
      />
      {night && <pointLight position={[0, 6, 0]} intensity={1.2} color="#FBBF24" distance={14} />}

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color={night ? "#1E293B" : "#CBD5E1"} roughness={1} />
      </mesh>

      <Streets night={night} />
      <Stadium />
      <Buildings night={night} />
      <Trees count={70} night={night} />

      <Drone radius={6.5} speed={0.5} height={5} color={night ? "#FCD34D" : "#06B6D4"} />
      <Drone radius={7.2} speed={-0.4} height={4.2} color={night ? "#A78BFA" : "#8B5CF6"} />

      <Markers />
    </>
  );
}

/* ---------- Public component ---------- */
export default function GameCity3D() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [night, setNight] = useState(false);

  const isMobile = useMemo(
    () => typeof window !== "undefined" && (window.innerWidth < 768 || matchMedia("(pointer: coarse)").matches),
    []
  );
  const supportsWebGL = useMemo(() => {
    if (typeof window === "undefined") return false;
    try {
      const c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch { return false; }
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView((prev) => prev || entry.isIntersecting),
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8 py-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-8"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-indigo-600 font-semibold mb-3">
          Interactive 3D Smart City
        </p>
        <h2 className="text-4xl md:text-5xl font-bold gradient-heading">
          Explore the City in 3D
        </h2>
        <p className="mt-3 text-slate-600 max-w-2xl mx-auto text-sm">
          Drag to rotate · Scroll to zoom · Hover the markers for live indicators.
        </p>
      </motion.div>

      <motion.div
        ref={wrapRef}
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative rounded-3xl overflow-hidden border border-indigo-200/60 bg-gradient-to-br from-sky-50 via-indigo-50 to-violet-50 shadow-[0_20px_80px_rgba(79,70,229,0.18)]"
        style={{ height: "clamp(380px, 65vw, 600px)" }}
      >
        {supportsWebGL && inView ? (
          <Canvas
            camera={{ position: [10, 8, 12], fov: 45 }}
            gl={{ antialias: !isMobile, alpha: false, powerPreference: "high-performance", stencil: false }}
            dpr={isMobile ? [1, 1.25] : [1, 1.75]}
            shadows={!isMobile}
          >
            <Suspense fallback={null}>
              <Scene night={night} />
              <OrbitControls
                enablePan={false}
                minDistance={6}
                maxDistance={22}
                minPolarAngle={Math.PI / 6}
                maxPolarAngle={Math.PI / 2.2}
                enableDamping
                dampingFactor={0.08}
                autoRotate
                autoRotateSpeed={0.4}
              />
            </Suspense>
          </Canvas>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm">
            Loading 3D City…
          </div>
        )}

        {/* Day/Night toggle */}
        <button
          onClick={() => setNight((n) => !n)}
          className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 border border-slate-200 text-slate-700 text-xs font-bold shadow-md hover:shadow-lg transition-all"
          aria-label="Toggle day/night"
        >
          {night ? <Sun className="h-3.5 w-3.5 text-amber-500" /> : <Moon className="h-3.5 w-3.5 text-indigo-600" />}
          {night ? "Day" : "Night"}
        </button>

        {/* Hint chip */}
        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur border border-indigo-200 text-[10px] uppercase tracking-[0.25em] font-bold text-indigo-700 shadow-sm">
          Drag · Zoom · Explore
        </div>
      </motion.div>
    </section>
  );
}
