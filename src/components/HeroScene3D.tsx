import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function WireGlobe() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (ref.current) {
      ref.current.rotation.y += 0.003;
      ref.current.rotation.x += 0.0008;
    }
  });
  return (
    <group>
      {/* Inner soft indigo core for contrast on white */}
      <mesh>
        <sphereGeometry args={[1.48, 32, 32]} />
        <meshBasicMaterial color="#4F46E5" transparent opacity={0.10} />
      </mesh>
      {/* Indigo wireframe — strong enough to read on white */}
      <mesh ref={ref}>
        <sphereGeometry args={[1.5, 24, 24]} />
        <meshBasicMaterial color="#4F46E5" wireframe transparent opacity={0.75} />
      </mesh>
      {/* Outer violet halo */}
      <mesh>
        <sphereGeometry args={[1.62, 24, 24]} />
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.12} />
      </mesh>
    </group>
  );
}

function Node({ orbitRadius, speed, phase, color, yTilt }: { orbitRadius: number; speed: number; phase: number; color: string; yTilt: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed + phase;
    ref.current.position.set(
      Math.cos(t) * orbitRadius,
      Math.sin(t * 0.7 + yTilt) * 0.6,
      Math.sin(t) * orbitRadius
    );
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.07, 12, 12]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} />
    </mesh>
  );
}

function OrbitRing({ radius, color, opacity = 0.25 }: { radius: number; color: string; opacity?: number }) {
  const points = useMemo(() => {
    const segs = 96;
    const arr: THREE.Vector3[] = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      arr.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    return arr;
  }, [radius]);
  const geom = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);
  const material = useMemo(
    () => new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
    [color, opacity]
  );
  const lineObj = useMemo(() => new THREE.LineLoop(geom, material), [geom, material]);
  lineObj.rotation.set(Math.PI / 2.4, 0, 0);
  return <primitive object={lineObj} />;
}

function Scene({ isMobile }: { isMobile: boolean }) {
  return (
    <>
      <ambientLight intensity={0.55} />
      <pointLight position={[5, 5, 5]} intensity={1.2} color="#6366F1" />
      <pointLight position={[-5, -5, 5]} intensity={1} color="#8B5CF6" />
      {!isMobile && <pointLight position={[0, 5, -5]} intensity={0.6} color="#A855F7" />}

      <WireGlobe />

      <OrbitRing radius={2.2} color="#4F46E5" opacity={0.45} />
      {!isMobile && <OrbitRing radius={2.6} color="#8B5CF6" opacity={0.32} />}

      <Node orbitRadius={2.2} speed={0.5} phase={0} color="#4F46E5" yTilt={0} />
      <Node orbitRadius={2.2} speed={0.5} phase={Math.PI / 2} color="#6366F1" yTilt={1} />
      <Node orbitRadius={2.2} speed={0.5} phase={Math.PI} color="#10B981" yTilt={2} />
      <Node orbitRadius={2.2} speed={0.5} phase={Math.PI * 1.5} color="#06B6D4" yTilt={3} />
      {!isMobile && (
        <>
          <Node orbitRadius={2.6} speed={0.35} phase={0.5} color="#8B5CF6" yTilt={1.2} />
          <Node orbitRadius={2.6} speed={0.35} phase={Math.PI + 0.5} color="#A855F7" yTilt={2.2} />
          <Node orbitRadius={2.6} speed={0.35} phase={Math.PI / 3} color="#4F46E5" yTilt={0.5} />
          <Node orbitRadius={2.6} speed={0.35} phase={(Math.PI * 4) / 3} color="#7C3AED" yTilt={2.8} />
        </>
      )}
    </>
  );
}

/** CSS-only fallback rendered if WebGL fails or is unavailable. */
function CSSFallback() {
  return (
    <div className="relative h-full w-full flex items-center justify-center">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="absolute rounded-full border border-indigo-500/30"
          style={{
            width: `${260 + i * 90}px`,
            height: `${260 + i * 90}px`,
            transform: `rotateX(70deg) rotateZ(${i * 30}deg)`,
            animation: `spin ${20 + i * 8}s linear infinite`,
          }}
        />
      ))}
      <div className="relative h-44 w-44 rounded-full bg-gradient-to-br from-indigo-500/30 via-violet-500/25 to-fuchsia-500/25 blur-md animate-pulse" />
      <div className="absolute h-32 w-32 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 shadow-[0_0_60px_rgba(79,70,229,0.45)]" />
    </div>
  );
}

export default function HeroScene3D() {
  const supportsWebGL = useMemo(() => {
    try {
      const canvas = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")));
    } catch {
      return false;
    }
  }, []);

  const isMobile = useMemo(
    () => typeof window !== "undefined" && window.innerWidth < 768,
    []
  );

  const wrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!supportsWebGL) {
    return (
      <div ref={wrapRef} className="absolute inset-0">
        <CSSFallback />
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0"
      style={{ contain: "layout paint" }}
    >
      <Canvas
        camera={{ position: [0, 0.5, 5], fov: 60 }}
        gl={{ antialias: !isMobile, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent", display: "block" }}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        frameloop={inView ? "always" : "demand"}
        resize={{ debounce: 200 }}
      >
        <Suspense fallback={null}>
          <Scene isMobile={isMobile} />
        </Suspense>
      </Canvas>
    </div>
  );
}
