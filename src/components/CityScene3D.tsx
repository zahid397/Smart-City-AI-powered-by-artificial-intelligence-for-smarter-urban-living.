import { Suspense, useEffect, useMemo, useRef, useState } from "react";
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
  color: THREE.Color; lit: boolean; topColor: THREE.Color;
};

function buildBuildings(count: number): Building[] {
  const rng = mulberry32(42);
  // Light, airy palette — soft pastels for "daytime city"
  const palette = ["#E0E7FF", "#EDE9FE", "#FCE7F3", "#CFFAFE", "#FEF3C7", "#FFFFFF"]
    .map((c) => new THREE.Color(c));
  const tops = ["#6366F1", "#8B5CF6", "#06B6D4", "#10B981", "#F59E0B"]
    .map((c) => new THREE.Color(c));
  const out: Building[] = [];
  const grid = Math.ceil(Math.sqrt(count * 1.4));
  const spacing = 1.4;
  for (let gx = 0; gx < grid; gx++) {
    for (let gz = 0; gz < grid; gz++) {
      if (out.length >= count) break;
      if (rng() < 0.18) continue;
      const w = 0.55 + rng() * 0.45;
      const d = 0.55 + rng() * 0.45;
      const distFromCenter = Math.hypot(gx - grid / 2, gz - grid / 2);
      const heightBoost = Math.max(0, 1 - distFromCenter / (grid / 1.6));
      const h = 0.4 + rng() * 1.4 + heightBoost * 2.2;
      out.push({
        x: (gx - grid / 2) * spacing + (rng() - 0.5) * 0.25,
        z: (gz - grid / 2) * spacing + (rng() - 0.5) * 0.25,
        w, d, h,
        color: palette[Math.floor(rng() * palette.length)],
        topColor: tops[Math.floor(rng() * tops.length)],
        lit: rng() > 0.4,
      });
    }
  }
  return out;
}

/** All buildings rendered as a single InstancedMesh — one draw call. */
function InstancedCity({ count }: { count: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const beaconsRef = useRef<THREE.InstancedMesh>(null);

  const { buildings, beaconCount } = useMemo(() => {
    const b = buildBuildings(count);
    return { buildings: b, beaconCount: b.filter((x) => x.lit).length };
  }, [count]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const mesh = meshRef.current;
    if (mesh) {
      buildings.forEach((b, i) => {
        dummy.position.set(b.x, b.h / 2, b.z);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, b.color);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    const beacons = beaconsRef.current;
    if (beacons) {
      let i = 0;
      buildings.forEach((b) => {
        if (!b.lit) return;
        dummy.position.set(b.x, b.h + 0.05, b.z);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        beacons.setMatrixAt(i, dummy.matrix);
        beacons.setColorAt(i, b.topColor);
        i++;
      });
      beacons.instanceMatrix.needsUpdate = true;
      if (beacons.instanceColor) beacons.instanceColor.needsUpdate = true;
    }
  }, [buildings]);

  return (
    <>
      <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshLambertMaterial vertexColors />
      </instancedMesh>
      <instancedMesh ref={beaconsRef} args={[undefined, undefined, beaconCount]}>
        <sphereGeometry args={[0.06, 6, 6]} />
        <meshBasicMaterial vertexColors />
      </instancedMesh>
    </>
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
      <sphereGeometry args={[0.08, 8, 8]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

function CityGroup({ count }: { count: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.08;
  });
  return (
    <group ref={ref}>
      {/* Light ground plate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshBasicMaterial color="#F1F5FB" />
      </mesh>
      {/* Streets — soft pastel cross */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, 0]}>
        <planeGeometry args={[14, 0.5]} />
        <meshBasicMaterial color="#C7D2FE" transparent opacity={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.011, 0]}>
        <planeGeometry args={[14, 0.5]} />
        <meshBasicMaterial color="#A5F3FC" transparent opacity={0.85} />
      </mesh>
      <InstancedCity count={count} />
      <Drone radius={5.5} speed={0.5} height={3.2} color="#4F46E5" />
      <Drone radius={6.2} speed={-0.35} height={2.6} color="#F59E0B" />
    </group>
  );
}

export default function CityScene3D() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);

  // Detect mobile + reduced motion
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
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const h = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener?.("change", h);
    return () => mq.removeEventListener?.("change", h);
  }, []);

  // Lazy-mount only when scrolled near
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

  const buildingCount = isMobile ? 28 : 56;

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
        ref={wrapRef}
        initial={{ opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative rounded-3xl overflow-hidden border border-indigo-200/60 bg-gradient-to-br from-sky-50 via-indigo-50 to-violet-50 shadow-[0_20px_80px_rgba(79,70,229,0.18)]"
        style={{ height: "clamp(320px, 55vw, 540px)" }}
      >
        {supportsWebGL && inView ? (
          <Canvas
            camera={{ position: [8, 6, 9], fov: 45 }}
            gl={{
              antialias: !isMobile,
              alpha: true,
              powerPreference: "high-performance",
              stencil: false,
              depth: true,
            }}
            dpr={isMobile ? [1, 1.25] : [1, 1.75]}
            frameloop={reduced ? "demand" : "always"}
            performance={{ min: 0.5 }}
          >
            <Suspense fallback={null}>
              <color attach="background" args={["#F5F7FF"]} />
              <ambientLight intensity={1.1} />
              <directionalLight position={[6, 10, 4]} intensity={1.0} color="#FFFFFF" />
              {!isMobile && <pointLight position={[-6, 4, -4]} intensity={0.5} color="#A5B4FC" />}
              <CityGroup count={buildingCount} />
            </Suspense>
          </Canvas>
        ) : (
          // Lightweight gradient placeholder while off-screen / no WebGL
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-slate-300">
              <div className="h-16 w-16 mx-auto rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-2xl shadow-indigo-500/40 animate-pulse">
                <Building2 className="h-7 w-7 text-white" />
              </div>
              <p className="mt-3 text-xs uppercase tracking-widest text-slate-400">Loading 3D City…</p>
            </div>
          </div>
        )}

        {/* Overlay HUD — light theme chips */}
        <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between text-[10px] uppercase tracking-[0.25em] font-semibold">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur border border-indigo-200 text-indigo-700 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live · Dhaka Sector 7
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur border border-violet-200 text-violet-700 shadow-sm">
            {buildingCount} Sensors · 2 Drones
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.25em] font-semibold">
          {[
            { l: "AQI", v: "82", c: "text-amber-700 border-amber-200" },
            { l: "Traffic", v: "Smooth", c: "text-emerald-700 border-emerald-200" },
            { l: "Power", v: "Stable", c: "text-cyan-700 border-cyan-200" },
            { l: "Alerts", v: "0", c: "text-indigo-700 border-indigo-200" },
          ].map((s) => (
            <div key={s.l} className={`flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur border ${s.c} shadow-sm`}>
              <span className="opacity-60">{s.l}</span>
              <span>{s.v}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
