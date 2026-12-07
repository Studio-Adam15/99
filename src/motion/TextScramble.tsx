import {useEffect, useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const GLYPHS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ·';

interface TextScrambleProps {
  text: string;
  trigger?: 'view' | 'hover' | 'mount';
  durationMs?: number;
  className?: string;
}

export function TextScramble({
  text,
  trigger = 'view',
  durationMs = 520,
  className = '',
}: TextScrambleProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<number>(0);

  const runScramble = () => {
    const el = spanRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = text;
      return;
    }

    cancelAnimationFrame(frameRef.current);
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const revealedCount = Math.floor(progress * text.length);

      let out = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === ' ' || ch === '.' || ch === '-' || ch === '–') {
          out += ch;
        } else if (i < revealedCount || progress >= 1) {
          out += ch;
        } else {
          out += GLYPHS[(Math.floor(now / 36) + i * 7) % GLYPHS.length];
        }
      }
      el.textContent = out;

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step);
      } else {
        el.textContent = text;
      }
    };

    frameRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    el.textContent = text;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    if (trigger === 'mount') {
      runScramble();
      return () => cancelAnimationFrame(frameRef.current);
    }

    if (trigger === 'view') {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: () => runScramble(),
      });
      return () => {
        st.kill();
        cancelAnimationFrame(frameRef.current);
      };
    }

    return () => cancelAnimationFrame(frameRef.current);
  }, [text, trigger, durationMs]);

  return (
    <span
      ref={spanRef}
      onMouseEnter={trigger === 'hover' ? runScramble : undefined}
      className={className}
    >
      {text}
    </span>
  );
}
