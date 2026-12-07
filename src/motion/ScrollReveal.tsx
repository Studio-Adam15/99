import React, {useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

export type ScrollRevealPreset =
  | 'slide-left'
  | 'slide-right'
  | 'clip-up'
  | 'clip-left'
  | 'scale-depth'
  | 'rise';

interface ScrollRevealProps {
  children: React.ReactNode;
  preset?: ScrollRevealPreset;
  stagger?: number;
  selector?: string;
  duration?: number;
  delay?: number;
  start?: string;
  scrub?: boolean | number;
  className?: string;
}

export function ScrollReveal({
  children,
  preset = 'scale-depth',
  stagger = 0.08,
  selector,
  duration = 0.85,
  delay = 0,
  start = 'top 86%',
  scrub = false,
  className = '',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = ref.current;
      if (!container) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const targets = selector ? container.querySelectorAll(selector) : [container];
      if (!targets.length) return;

      const fromVars: Record<ScrollRevealPreset, gsap.TweenVars> = {
        'slide-left': {x: -44, opacity: 0, skewX: 2},
        'slide-right': {x: 44, opacity: 0, skewX: -2},
        'clip-up': {clipPath: 'inset(100% 0% 0% 0%)', y: 24, opacity: 0.2},
        'clip-left': {clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.4},
        'scale-depth': {scale: 0.92, y: 28, opacity: 0},
        rise: {y: 36, opacity: 0},
      };

      const toVars: gsap.TweenVars = {
        x: 0,
        y: 0,
        scale: 1,
        skewX: 0,
        opacity: 1,
        clipPath: 'inset(0% 0% 0% 0%)',
        duration,
        delay,
        stagger: selector ? stagger : 0,
        ease: scrub ? 'none' : 'expo.out',
        clearProps: 'transform,clipPath',
        scrollTrigger: {
          trigger: container,
          start,
          end: scrub ? 'top 35%' : undefined,
          scrub: scrub || false,
          once: !scrub,
        },
      };

      gsap.fromTo(targets, fromVars[preset], toVars);
    },
    {scope: ref, dependencies: [preset, stagger, selector, duration, delay, start, scrub]}
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
