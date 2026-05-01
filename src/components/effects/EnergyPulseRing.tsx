import { forwardRef, useEffect, useState, ReactNode } from 'react';

interface Props {
  trigger: boolean;
  color?: string;
  className?: string;
  children: ReactNode;
}

const EnergyPulseRing = forwardRef<HTMLDivElement, Props>(function EnergyPulseRing(
  { trigger, color = '#06B6D4', className = '', children },
  ref,
) {
  const [burst, setBurst] = useState(false);
  useEffect(() => {
    if (trigger) {
      setBurst(true);
      const t = setTimeout(() => setBurst(false), 800);
      return () => clearTimeout(t);
    }
  }, [trigger]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      {burst &&
        [1, 2, 3].map((i) => (
          <div
            key={i}
            className="absolute inset-0 rounded-2xl border-2 pointer-events-none"
            style={{
              borderColor: color,
              animation: `energyRing ${0.5 + i * 0.15}s ease-out forwards`,
              animationDelay: `${i * 0.08}s`,
              opacity: 0,
            }}
          />
        ))}
      <div className={burst ? 'animate-energy-burst' : ''}>{children}</div>
    </div>
  );
});

export default EnergyPulseRing;
