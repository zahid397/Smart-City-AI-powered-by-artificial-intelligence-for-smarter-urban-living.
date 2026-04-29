import { useEffect, useRef } from 'react';

interface Props {
  className?: string;
  particleCount?: number;
}

export default function ParticleVortex({ className = '', particleCount = 60 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? Math.min(30, particleCount) : particleCount;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    interface Particle {
      x: number; y: number;
      vx: number; vy: number;
      angle: number; radius: number; speed: number;
      size: number; opacity: number; color: string; type: 'vortex' | 'float';
    }

    const COLORS = ['#06B6D4', '#3B82F6', '#8B5CF6', '#10B981', '#FFFFFF'];

    function makeParticle(w: number, h: number): Particle {
      const type = Math.random() > 0.4 ? 'vortex' : 'float';
      if (type === 'vortex') {
        return {
          x: w / 2, y: h / 2,
          vx: 0, vy: 0,
          angle: Math.random() * Math.PI * 2,
          radius: 40 + Math.random() * Math.min(w, h) * 0.38,
          speed: 0.003 + Math.random() * 0.012,
          size: 0.8 + Math.random() * 2.5,
          opacity: 0.2 + Math.random() * 0.65,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          type: 'vortex',
        };
      }
      return {
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -0.1 - Math.random() * 0.4,
        angle: 0, radius: 0, speed: 0,
        size: 0.5 + Math.random() * 1.8,
        opacity: 0.1 + Math.random() * 0.4,
        color: COLORS[Math.floor(Math.random() * 3)],
        type: 'float',
      };
    }

    let particles: Particle[] = Array.from({ length: count }, () => makeParticle(canvas.width, canvas.height));
    let t = 0;

    function draw() {
      if (!ctx || !canvas) return;
      const w = canvas.width; const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2; const cy = h / 2;
      const grd = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.min(w, h) * 0.4);
      grd.addColorStop(0, 'rgba(6,182,212,0.04)');
      grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, w, h);

      particles.forEach((p, i) => {
        if (p.type === 'vortex') {
          p.angle += p.speed;
          const drift = Math.sin(t * 0.3 + i) * 8;
          p.x = cx + Math.cos(p.angle) * (p.radius + drift);
          p.y = cy + Math.sin(p.angle) * (p.radius + drift) * 0.55;
        } else {
          p.x += p.vx; p.y += p.vy;
          if (p.y < -10 || p.x < -10 || p.x > w + 10) {
            Object.assign(p, makeParticle(w, h));
            p.y = h + 10;
          }
        }

        const pulse = 0.7 + 0.3 * Math.sin(t * 2 + i * 0.5);
        const sz = p.size * pulse;

        if (p.type === 'vortex') {
          const trailX = cx + Math.cos(p.angle - p.speed * 8) * p.radius;
          const trailY = cy + Math.sin(p.angle - p.speed * 8) * (p.radius * 0.55);
          const lg = ctx.createLinearGradient(trailX, trailY, p.x, p.y);
          lg.addColorStop(0, 'transparent');
          lg.addColorStop(1, p.color);
          ctx.beginPath();
          ctx.moveTo(trailX, trailY);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = lg;
          ctx.lineWidth = sz * 0.6;
          ctx.globalAlpha = p.opacity * 0.4 * pulse;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity * pulse;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      t += 0.016;
      rafRef.current = requestAnimationFrame(draw);
    }

    draw();
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [particleCount]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', willChange: 'transform' }}
      aria-hidden="true"
    />
  );
}
