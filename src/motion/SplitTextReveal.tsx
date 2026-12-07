import {useRef} from 'react';
import gsap from 'gsap';
import {SplitText} from 'gsap/SplitText';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';

gsap.registerPlugin(SplitText, ScrollTrigger);

export type SplitTextVariant = 'mask-lines' | 'mask-words' | 'rotate-chars' | 'scrub-scale';

interface SplitTextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div' | 'span';
  variant?: SplitTextVariant;
  triggerOnScroll?: boolean;
  ready?: boolean;
  delay?: number;
  duration?: number;
  stagger?: number;
  start?: string;
  className?: string;
}

export function SplitTextReveal({
  text,
  as = 'h2',
  variant = 'mask-words',
  triggerOnScroll = true,
  ready = true,
  delay = 0,
  duration = 0.85,
  stagger = 0.045,
  start = 'top 86%',
  className = '',
}: SplitTextRevealProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !ready) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      let split: SplitText | null = null;
      let innerCtx: gsap.Context | null = null;
      let cancelled = false;

      const init = () => {
        if (cancelled || !ref.current) return;

        innerCtx = gsap.context(() => {
          if (!ref.current) return;
          if (variant === 'rotate-chars') {
            split = SplitText.create(ref.current, {
              type: 'lines,chars',
              mask: 'lines',
              autoSplit: true,
            });
            gsap.from(split.chars, {
              yPercent: 115,
              rotationX: -75,
              opacity: 0,
              transformOrigin: '50% 100%',
              duration,
              stagger: stagger * 0.55,
              delay,
              ease: 'back.out(1.2)',
              scrollTrigger: triggerOnScroll
                ? {trigger: ref.current, start, once: true}
                : undefined,
            });
          } else if (variant === 'mask-lines') {
            split = SplitText.create(ref.current, {
              type: 'lines',
              mask: 'lines',
              autoSplit: true,
            });
            gsap.from(split.lines, {
              yPercent: 110,
              opacity: 0,
              duration,
              stagger: stagger * 2,
              delay,
              ease: 'expo.out',
              scrollTrigger: triggerOnScroll
                ? {trigger: ref.current, start, once: true}
                : undefined,
            });
          } else if (variant === 'scrub-scale') {
            split = SplitText.create(ref.current, {
              type: 'words',
              autoSplit: true,
            });
            gsap.fromTo(
              split.words,
              {scale: 0.82, opacity: 0.2, y: 24},
              {
                scale: 1,
                opacity: 1,
                y: 0,
                stagger: 0.06,
                ease: 'none',
                scrollTrigger: {
                  trigger: ref.current,
                  start: 'top 85%',
                  end: 'top 35%',
                  scrub: 0.65,
                },
              }
            );
          } else {
            split = SplitText.create(ref.current, {
              type: 'lines,words',
              mask: 'lines',
              autoSplit: true,
            });
            gsap.from(split.words, {
              yPercent: 112,
              opacity: 0,
              duration,
              stagger,
              delay,
              ease: 'expo.out',
              scrollTrigger: triggerOnScroll
                ? {trigger: ref.current, start, once: true}
                : undefined,
            });
          }
        }, ref);
      };

      if (document.fonts && document.fonts.ready) {
        void document.fonts.ready.then(init);
      } else {
        init();
      }

      return () => {
        cancelled = true;
        innerCtx?.revert();
        if (split) split.revert();
      };
    },
    {scope: ref, dependencies: [text, variant, triggerOnScroll, ready, delay, duration, stagger, start]}
  );

  const Tag = as;
  return (
    <Tag ref={ref as React.RefObject<never>} className={`text-balance ${className}`}>
      {text}
    </Tag>
  );
}
