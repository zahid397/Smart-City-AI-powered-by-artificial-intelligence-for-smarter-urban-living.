import { forwardRef, useState, useEffect, useRef } from 'react';

interface Props {
  text: string;
  speed?: number;
  className?: string;
  showCursor?: boolean;
  onDone?: () => void;
}

const TypewriterText = forwardRef<HTMLSpanElement, Props>(function TypewriterText(
  { text, speed = 28, className = '', showCursor = true, onDone },
  ref,
) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  const indexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    indexRef.current = 0;
    setDisplayed('');
    setDone(false);
    function step() {
      if (indexRef.current < text.length) {
        setDisplayed(text.slice(0, indexRef.current + 1));
        indexRef.current++;
        timerRef.current = setTimeout(step, speed + Math.random() * 20);
      } else {
        setDone(true);
        onDone?.();
      }
    }
    timerRef.current = setTimeout(step, 300);
    return () => clearTimeout(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed]);

  return (
    <span ref={ref} className={`${className} ${showCursor && !done ? 'typing-cursor' : ''}`}>
      {displayed}
    </span>
  );
});

export default TypewriterText;
