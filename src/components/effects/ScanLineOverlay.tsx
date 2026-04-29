interface Props {
  opacity?: number;
  speed?: number; // seconds for full sweep
  className?: string;
}

export default function ScanLineOverlay({ opacity = 0.025, speed = 6, className = '' }: Props) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(6,182,212,1) 0px, rgba(6,182,212,1) 1px, transparent 1px, transparent 4px)',
          opacity,
          animation: 'gridPulse 4s ease-in-out infinite',
        }}
      />
      <div
        className="absolute left-0 right-0 h-[2px]"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(6,182,212,0.35), transparent)',
          boxShadow: '0 0 12px rgba(6,182,212,0.5)',
          animation: `scanLine ${speed}s linear infinite`,
        }}
      />
    </div>
  );
}
