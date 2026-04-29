import { useEffect, useRef, RefObject } from 'react';

type Direction = 'up' | 'left' | 'right' | 'none';

interface Options {
  threshold?: number;
  delay?: number;
  direction?: Direction;
  once?: boolean;
}

export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(options: Options = {}): RefObject<T> {
  const { threshold = 0.15, delay = 0, direction = 'up', once = true } = options;
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const classMap: Record<Direction, string> = {
      up: 'reveal',
      left: 'reveal-left',
      right: 'reveal-right',
      none: 'reveal',
    };
    el.classList.add(classMap[direction]);
    if (delay) el.style.transitionDelay = `${delay}ms`;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('visible');
          if (once) obs.disconnect();
        } else if (!once) {
          el.classList.remove('visible');
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold, delay, direction, once]);

  return ref;
}
