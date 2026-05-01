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
      {/* Inner solid faint sphere for depth */}
      <mesh>
        <sphereGeometry args={[1.48, 48, 48]} />
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.05} />
      </mesh>
      {/* Wireframe globe */}
      <mesh ref={ref}>
        <sphereGeometry args={[1.5, 32, 32]} />
        <meshBasicMaterial color="#06b6d4" wireframe transparent opacity={0.55} />
      </mesh>
      {/* Outer glow */}
      <mesh>
        <sphereGeometry args={[1.62, 32, 32]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.08} />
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
      <sphereGeometry args={[0.07, 16, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} />
    </mesh>
  );
}

function ParticleField({ count = 220 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 14;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    return arr;
  }, [count]);

  useFrame(() => {
    const points = ref.current;
    if (!points) return;
    const arr = (points.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i = 1; i < arr.length; i += 3) {
      arr[i] += 0.005;
      if (arr[i] > 5) arr[i] = -5;
    }
    (points.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial color="#06b6d4" size={0.025} transparent opacity={0.55} sizeAttenuation />
    </points>
  );
}

function OrbitRing({ radius, color, opacity = 0.25 }: { radius: number; color: string; opacity?: number }) {
  const points = useMemo(() => {
    const segs = 128;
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

function Scene() {
  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={1.2} color="#06b6d4" />
      <pointLight position={[-5, -5, 5]} intensity={1} color="#3b82f6" />
      <pointLight position={[0, 5, -5]} intensity={0.6} color="#8b5cf6" />

      <WireGlobe />

      <OrbitRing radius={2.2} color="#06b6d4" opacity={0.35} />
      <OrbitRing radius={2.6} color="#3b82f6" opacity={0.22} />

      <Node orbitRadius={2.2} speed={0.5} phase={0} color="#06b6d4" yTilt={0} />
      <Node orbitRadius={2.2} speed={0.5} phase={Math.PI / 2} color="#3b82f6" yTilt={1} />
      <Node orbitRadius={2.2} speed={0.5} phase={Math.PI} color="#10b981" yTilt={2} />
      <Node orbitRadius={2.2} speed={0.5} phase={Math.PI * 1.5} color="#f59e0b" yTilt={3} />
      <Node orbitRadius={2.6} speed={0.35} phase={0.5} color="#8b5cf6" yTilt={1.2} />
      <Node orbitRadius={2.6} speed={0.35} phase={Math.PI + 0.5} color="#ef4444" yTilt={2.2} />
      <Node orbitRadius={2.6} speed={0.35} phase={Math.PI / 3} color="#06b6d4" yTilt={0.5} />
      <Node orbitRadius={2.6} speed={0.35} phase={(Math.PI * 4) / 3} color="#3b82f6" yTilt={2.8} />

      <ParticleField count={220} />
    </>
  );
}

/** CSS-only fallback rendered if WebGL fails or is unavailable. */
function CSSFallback() {
  return (
    <div className="relative h-full w-full flex items-center justify-center">
      {/* Concentric rings */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="absolute rounded-full border border-cyan-500/20"
          style={{
            width: `${260 + i * 90}px`,
            height: `${260 + i * 90}px`,
            transform: `rotateX(70deg) rotateZ(${i * 30}deg)`,
            animation: `spin ${20 + i * 8}s linear infinite`,
          }}
        />
      ))}
      <div className="relative h-44 w-44 rounded-full bg-gradient-to-br from-cyan-500/40 via-blue-500/30 to-purple-500/30 blur-md animate-pulse" />
      <div className="absolute h-32 w-32 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 glow-cyan" />
    </div>
  );
}

export default function HeroScene3D() {
  // Detect WebGL support
  const supportsWebGL = useMemo(() => {
    try {
      const canvas = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")));
    } catch {
      return false;
    }
  }, []);

  // Wrapper used for: (1) IntersectionObserver to pause render when off-screen,
  // (2) scroll-linked parallax via translate3d/scale (GPU only, no layout thrash).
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

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!wrapRef.current) return;
        const rect = wrapRef.current.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        // -1 (fully above) → 0 (centered) → 1 (fully below)
        const center = rect.top + rect.height / 2;
        const t = Math.max(-1, Math.min(1, (center - vh / 2) / vh));
        const translateY = t * -28; // gentle parallax
        const scale = 1 - Math.abs(t) * 0.04;
        const opacity = 1 - Math.abs(t) * 0.25;
        wrapRef.current.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
        wrapRef.current.style.opacity = String(opacity);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  if (!supportsWebGL) {
    return (
      <div ref={wrapRef} className="absolute inset-0 will-change-transform">
        <CSSFallback />
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0 will-change-transform"
      style={{ transition: "opacity 0.4s ease", contain: "layout paint" }}
    >
      <Canvas
        camera={{ position: [0, 0.5, 5], fov: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent", display: "block" }}
        dpr={[1, 2]}
        frameloop={inView ? "always" : "demand"}
        resize={{ debounce: 120 }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}
