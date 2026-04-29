interface Props { label?: string; size?: 'sm' | 'md' | 'lg'; }

export default function AIThinkingWave({ label = 'AI is analyzing…', size = 'md' }: Props) {
  const heights = [12, 20, 28, 20, 16, 24, 18, 28, 14, 22];
  const w = size === 'sm' ? 2 : size === 'lg' ? 5 : 3;
  const gap = size === 'sm' ? 2 : 3;
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-end" style={{ gap, height: 32 }}>
        {heights.map((h, i) => (
          <div
            key={i}
            className="think-bar rounded-full"
            style={{
              width: w,
              height: h,
              background: `hsl(${190 + i * 5}, 85%, ${55 + i * 2}%)`,
              animationDelay: `${i * 0.08}s`,
            }}
          />
        ))}
      </div>
      <span className="text-white/60 text-sm">{label}</span>
    </div>
  );
}
