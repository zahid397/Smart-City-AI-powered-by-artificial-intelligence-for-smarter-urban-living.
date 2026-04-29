import { useEffect, useRef } from 'react';

interface Props {
  className?: string;
  nodeCount?: number;
  animated?: boolean;
}

const HEX: Record<string, string> = {
  '#06B6D4': '6,182,212',
  '#3B82F6': '59,130,246',
  '#8B5CF6': '139,92,246',
};

export default function QuantumGrid({ className = '', nodeCount = 28, animated = true }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? Math.min(14, nodeCount) : nodeCount;
    const MAX_DIST = isMobile ? 140 : 200;

    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    interface Node {
      x: number; y: number;
      vx: number; vy: number;
      size: number; opacity: number; color: string; pulse: number; pulseSpeed: number;
    }

    const COLORS = ['#06B6D4', '#3B82F6', '#8B5CF6'];
    function makeNode(): Node {
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * (animated ? 0.25 : 0),
        vy: (Math.random() - 0.5) * (animated ? 0.25 : 0),
        size: 2 + Math.random() * 3,
        opacity: 0.4 + Math.random() * 0.6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.04,
      };
    }

    const nodes: Node[] = Array.from({ length: count }, makeNode);

    interface Packet { from: number; to: number; progress: number; speed: number; color: string; }
    let packets: Packet[] = [];
    function spawnPacket() {
      if (packets.length >= 8) return;
      const from = Math.floor(Math.random() * nodes.length);
      let minD = Infinity; let to = -1;
      nodes.forEach((n, i) => {
        if (i === from) return;
        const d = Math.hypot(n.x - nodes[from].x, n.y - nodes[from].y);
        if (d < MAX_DIST && d < minD) { minD = d; to = i; }
      });
      if (to === -1) return;
      packets.push({ from, to, progress: 0, speed: 0.008 + Math.random() * 0.015, color: nodes[from].color });
    }

    function draw() {
      if (!ctx || !canvas) return;
      const w = canvas.width; const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      nodes.forEach((n) => {
        if (animated) { n.x += n.vx; n.y += n.vy; }
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        n.pulse += n.pulseSpeed;
      });

      nodes.forEach((a, i) => {
        nodes.forEach((b, j) => {
          if (j <= i) return;
          const dist = Math.hypot(b.x - a.x, b.y - a.y);
          if (dist > MAX_DIST) return;
          const alpha = (1 - dist / MAX_DIST) * 0.18;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = a.color;
          ctx.lineWidth = 0.7;
          ctx.globalAlpha = alpha;
          ctx.stroke();
          ctx.globalAlpha = 1;
        });
      });

      if (animated && Math.random() < 0.04) spawnPacket();
      packets = packets.filter((p) => {
        p.progress += p.speed;
        if (p.progress >= 1) return false;
        const a = nodes[p.from]; const b = nodes[p.to];
        if (!a || !b) return false;
        const px = a.x + (b.x - a.x) * p.progress;
        const py = a.y + (b.y - a.y) * p.progress;
        const rgb = HEX[p.color] || '6,182,212';
        const grd = ctx.createRadialGradient(px, py, 0, px, py, 8);
        grd.addColorStop(0, `rgba(${rgb},0.5)`);
        grd.addColorStop(1, 'transparent');
        ctx.fillStyle = grd;
        ctx.globalAlpha = 0.6;
        ctx.fillRect(px - 8, py - 8, 16, 16);
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.9;
        ctx.fill();
        ctx.globalAlpha = 1;
        return true;
      });

      nodes.forEach((n) => {
        const pulseScale = 0.85 + 0.15 * Math.sin(n.pulse);
        const rgb = HEX[n.color] || '6,182,212';
        const grd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.size * 4 * pulseScale);
        grd.addColorStop(0, `rgba(${rgb},0.3)`);
        grd.addColorStop(1, 'transparent');
        ctx.fillStyle = grd;
        ctx.globalAlpha = n.opacity;
        ctx.fillRect(n.x - n.size * 4, n.y - n.size * 4, n.size * 8, n.size * 8);

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.size * pulseScale, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.globalAlpha = n.opacity;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      rafRef.current = requestAnimationFrame(draw);
    }

    draw();
    return () => { cancelAnimationFrame(rafRef.current); window.removeEventListener('resize', resize); };
  }, [nodeCount, animated]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', willChange: 'transform' }}
      aria-hidden="true"
    />
  );
}
