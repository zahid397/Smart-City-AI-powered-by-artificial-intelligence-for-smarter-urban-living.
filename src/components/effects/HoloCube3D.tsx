import { useEffect, useRef } from 'react';

interface Props {
  className?: string;
  size?: number;
  /** Auto-rotate speed in deg/s */
  speed?: number;
}

/**
 * HoloCube3D — pure CSS 3D rotating holographic cube with orbiting rings,
 * floating particles, and glowing scanlines. Light medical (indigo/violet)
 * palette so it reads on white surfaces.
 */
export default function HoloCube3D({ className = '', size = 220, speed = 18 }: Props) {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    let rx = -22;
    let ry = 0;
    let raf = 0;
    let last = performance.now();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!reduce) {
        ry += speed * dt;
        rx = -22 + Math.sin(now / 1800) * 6;
      }
      el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speed]);

  const half = size / 2;
  const faces = [
    { t: `translateZ(${half}px)` },
    { t: `rotateY(180deg) translateZ(${half}px)` },
    { t: `rotateY(90deg) translateZ(${half}px)` },
    { t: `rotateY(-90deg) translateZ(${half}px)` },
    { t: `rotateX(90deg) translateZ(${half}px)` },
    { t: `rotateX(-90deg) translateZ(${half}px)` },
  ];

  // Floating data nodes inside the cube
  const dotPositions = [
    { x: '25%', y: '30%' },
    { x: '70%', y: '25%' },
    { x: '50%', y: '50%' },
    { x: '20%', y: '70%' },
    { x: '75%', y: '65%' },
    { x: '55%', y: '80%' },
  ];

  return (
    <div
      className={`relative grid place-items-center overflow-hidden ${className}`}
      style={{ perspective: '1200px' }}
      aria-hidden="true"
    >
      {/* Soft indigo/violet halo */}
      <div
        className="absolute rounded-full blur-3xl opacity-60"
        style={{
          width: size * 1.5,
          height: size * 1.5,
          background:
            'radial-gradient(circle, rgba(79,70,229,0.30) 0%, rgba(139,92,246,0.18) 40%, transparent 70%)',
        }}
      />

      {/* Orbiting rings */}
      <div
        className="absolute rounded-full"
        style={{
          width: size * 1.35,
          height: size * 1.35,
          border: '1px solid rgba(79,70,229,0.35)',
          animation: 'holo-spin 14s linear infinite',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: size * 1.65,
          height: size * 1.65,
          border: '1px solid rgba(139,92,246,0.25)',
          animation: 'holo-spin-rev 22s linear infinite',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: size * 1.95,
          height: size * 1.95,
          border: '1px solid rgba(168,85,247,0.15)',
          animation: 'holo-spin 36s linear infinite',
        }}
      />

      {/* The 3D cube */}
      <div
        ref={sceneRef}
        className="relative will-change-transform"
        style={{ width: size, height: size, transformStyle: 'preserve-3d' }}
      >
        {faces.map((f, i) => (
          <div
            key={i}
            className="absolute inset-0 flex items-center justify-center font-bold tracking-[0.4em] text-xs"
            style={{
              transform: f.t,
              color: '#4F46E5',
              background:
                'linear-gradient(135deg, rgba(79,70,229,0.18) 0%, rgba(99,102,241,0.10) 50%, rgba(139,92,246,0.18) 100%)',
              border: '1px solid rgba(79,70,229,0.45)',
              boxShadow:
                'inset 0 0 30px rgba(79,70,229,0.20), 0 0 25px rgba(139,92,246,0.15)',
              backdropFilter: 'blur(2px)',
            }}
          >
            {/* grid pattern */}
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(79,70,229,0.40) 1px, transparent 1px), linear-gradient(90deg, rgba(79,70,229,0.40) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            />
            {/* scanline */}
            <div
              className="absolute left-0 right-0 h-px"
              style={{
                background: 'rgba(139,92,246,0.75)',
                animation: `holo-scan ${2 + i * 0.25}s linear infinite`,
                boxShadow: '0 0 8px #8B5CF6',
              }}
            />
          </div>
        ))}

        {/* Pulsing data nodes inside the cube */}
        {dotPositions.map((p, i) => (
          <span
            key={`node-${i}`}
            className="absolute rounded-full"
            style={{
              width: 8,
              height: 8,
              left: p.x,
              top: p.y,
              background: 'rgba(99,102,241,0.6)',
              boxShadow: '0 0 12px rgba(99,102,241,0.8)',
              transform: `translateZ(${(i - 2) * 20}px)`,
              animation: `holo-node-pulse 2s ease-in-out ${i * 0.3}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Floating sparks */}
      {Array.from({ length: 14 }).map((_, i) => (
        <span
          key={i}
          className="absolute h-1 w-1 rounded-full"
          style={{
            background: '#6366F1',
            top: `${10 + (i * 37) % 80}%`,
            left: `${(i * 53) % 90 + 5}%`,
            animation: `holo-float ${3 + (i % 5)}s ease-in-out ${i * 0.2}s infinite`,
            boxShadow: '0 0 8px #6366F1',
            opacity: 0.75,
          }}
        />
      ))}

      <style>{`
        @keyframes holo-spin { to { transform: rotate(360deg); } }
        @keyframes holo-spin-rev { to { transform: rotate(-360deg); } }
        @keyframes holo-scan { 0% { top: 0%; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { top: 100%; opacity: 0; } }
        @keyframes holo-float {
          0%, 100% { transform: translateY(0) scale(1); opacity: 0.4; }
          50% { transform: translateY(-18px) scale(1.4); opacity: 1; }
        }
        @keyframes holo-node-pulse {
          0%, 100% { transform: scale(0.8); opacity: 0.4; }
          50% { transform: scale(1.6); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          [aria-hidden="true"] * { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
