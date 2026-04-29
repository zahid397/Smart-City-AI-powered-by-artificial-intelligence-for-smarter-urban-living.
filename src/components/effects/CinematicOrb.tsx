import { useEffect, useRef } from 'react';

interface Props {
  size?: number;
  color?: 'cyan' | 'purple' | 'blue';
  intensity?: number;
  className?: string;
}

export default function CinematicOrb({ size = 280, color = 'cyan', intensity = 1, className = '' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  const colors = {
    cyan: { primary: '#06B6D4', secondary: '#3B82F6', glow: 'rgba(6,182,212,' },
    purple: { primary: '#8B5CF6', secondary: '#06B6D4', glow: 'rgba(139,92,246,' },
    blue: { primary: '#3B82F6', secondary: '#8B5CF6', glow: 'rgba(59,130,246,' },
  };
  const c = colors[color];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = size;
    canvas.height = size;

    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.32;
    let t = 0;

    const particles: { angle: number; speed: number; radius: number; size: number; opacity: number; color: string }[] = [];
    for (let i = 0; i < 60; i++) {
      particles.push({
        angle: Math.random() * Math.PI * 2,
        speed: (0.005 + Math.random() * 0.015) * (Math.random() > 0.5 ? 1 : -1),
        radius: r * (0.7 + Math.random() * 0.6),
        size: 1 + Math.random() * 2.5,
        opacity: 0.3 + Math.random() * 0.7,
        color: Math.random() > 0.5 ? c.primary : c.secondary,
      });
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, size, size);
      t += 0.016;

      for (let ring = 3; ring >= 1; ring--) {
        const rSize = r * (1 + ring * 0.22);
        const alpha = (0.06 / ring) * intensity;
        const grad = ctx.createRadialGradient(cx, cy, rSize * 0.6, cx, cy, rSize);
        grad.addColorStop(0, c.glow + alpha + ')');
        grad.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(cx, cy, rSize, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      const orbGrad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.05, cx, cy, r);
      orbGrad.addColorStop(0, 'rgba(255,255,255,0.9)');
      orbGrad.addColorStop(0.15, c.primary);
      orbGrad.addColorStop(0.5, c.secondary);
      orbGrad.addColorStop(0.8, 'rgba(3,6,18,0.7)');
      orbGrad.addColorStop(1, 'rgba(3,6,18,0.0)');
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = orbGrad;
      ctx.fill();

      const specGrad = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.4, 0, cx - r * 0.2, cy - r * 0.2, r * 0.5);
      specGrad.addColorStop(0, 'rgba(255,255,255,0.45)');
      specGrad.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = specGrad;
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.4);
      ctx.scale(1, 0.22);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
      ctx.strokeStyle = c.primary;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.5;
      ctx.setLineDash([12, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      ctx.restore();

      particles.forEach((p) => {
        p.angle += p.speed;
        const px = cx + Math.cos(p.angle) * p.radius;
        const py = cy + Math.sin(p.angle) * p.radius * 0.4;
        const pulse = 0.5 + 0.5 * Math.sin(t * 3 + p.angle * 4);
        ctx.beginPath();
        ctx.arc(px, py, p.size * pulse, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity * pulse * intensity;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      const corePulse = 0.6 + 0.4 * Math.sin(t * 2.5);
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.35 * corePulse);
      coreGrad.addColorStop(0, 'rgba(255,255,255,0.95)');
      coreGrad.addColorStop(0.4, c.primary);
      coreGrad.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.35 * corePulse, 0, Math.PI * 2);
      ctx.fillStyle = coreGrad;
      ctx.fill();

      rafRef.current = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [size, color, intensity, c.primary, c.secondary, c.glow]);

  const ringColor = color === 'cyan' ? 'rgba(6,182,212,0.2)' : color === 'purple' ? 'rgba(139,92,246,0.2)' : 'rgba(59,130,246,0.2)';

  return (
    <div className={`relative inline-block ${className}`} style={{ width: size, height: size }}>
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="absolute inset-0 rounded-full border"
          style={{
            borderColor: ringColor,
            transform: `scale(${1 + i * 0.18})`,
            animation: `energyRing ${2 + i * 0.8}s ease-in-out infinite`,
            animationDelay: `${i * 0.4}s`,
          }}
        />
      ))}
      <canvas ref={canvasRef} style={{ width: size, height: size, display: 'block', willChange: 'transform' }} />
    </div>
  );
}
