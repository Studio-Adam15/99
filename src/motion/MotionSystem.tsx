import React, {createContext, useContext, useEffect, useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {SplitText} from 'gsap/SplitText';
import {Flip} from 'gsap/Flip';
import {useGSAP} from '@gsap/react';
import {Flame} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, useGSAP);

interface IntroStateContextValue {
  introDone: boolean;
  setIntroDone: (done: boolean) => void;
}

const IntroStateContext = createContext<IntroStateContextValue>({
  introDone: false,
  setIntroDone: () => {},
});

export function IntroStateProvider({children}: {children: React.ReactNode}) {
  const [introDone, setIntroDone] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  return (
    <IntroStateContext.Provider value={{introDone, setIntroDone}}>
      {children}
    </IntroStateContext.Provider>
  );
}

export function useIntroState() {
  return useContext(IntroStateContext);
}

/**
 * GSAP ScrollTrigger-driven top reading/scroll progress bar.
 * Runs purely on transform: scaleX via GSAP ScrollTrigger.
 */
export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const bar = barRef.current;
      if (!bar) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(bar, {scaleX: 1, opacity: 0.5});
        return;
      }

      gsap.fromTo(
        bar,
        {scaleX: 0},
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.2,
          },
        }
      );
    },
    {scope: barRef}
  );

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[70] origin-left bg-gradient-to-r from-[#EA580C] via-[#F59E0B] to-[#EA580C] pointer-events-none will-change-transform"
      style={{transform: 'scaleX(0)'}}
    />
  );
}

/**
 * High-performance cursor follower powered by gsap.quickTo.
 * Updates DOM transforms directly with zero React state mutations on mousemove.
 */
export function GsapCursor() {
  const pillRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pill = pillRef.current;
    const textEl = textRef.current;
    if (!pill || !textEl) return;

    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReduced) return;

    const xTo = gsap.quickTo(pill, 'x', {duration: 0.24, ease: 'power3.out'});
    const yTo = gsap.quickTo(pill, 'y', {duration: 0.24, ease: 'power3.out'});

    let activeLabel = '';

    const onMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);

      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]');
      const nextLabel = target?.getAttribute('data-cursor') || '';

      if (nextLabel !== activeLabel) {
        activeLabel = nextLabel;
        if (nextLabel) {
          textEl.textContent = nextLabel;
          gsap.to(pill, {
            scale: 1,
            autoAlpha: 1,
            duration: 0.2,
            ease: 'back.out(1.7)',
            overwrite: 'auto',
          });
        } else {
          gsap.to(pill, {
            scale: 0.55,
            autoAlpha: 0,
            duration: 0.16,
            ease: 'power2.in',
            overwrite: 'auto',
          });
        }
      }
    };

    const onLeave = () => {
      activeLabel = '';
      gsap.to(pill, {scale: 0.55, autoAlpha: 0, duration: 0.15, overwrite: 'auto'});
    };

    gsap.set(pill, {xPercent: -50, yPercent: -50, scale: 0.55, autoAlpha: 0});
    window.addEventListener('mousemove', onMove, {passive: true});
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      gsap.killTweensOf(pill);
    };
  }, []);

  return (
    <div
      ref={pillRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[85] pointer-events-none hidden lg:flex items-center justify-center rounded-full bg-[#EA580C] text-white px-3.5 py-1.5 text-xs font-mono-tabular font-semibold tracking-wider uppercase shadow-[0_10px_28px_rgba(234,88,12,0.45)] border border-white/25 invisible"
    >
      <span ref={textRef} />
    </div>
  );
}

/**
 * Direct DOM pointer spotlight updater (CSS --mx/--my) with zero React re-renders.
 */
export function useSpotlightRef<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      el.style.setProperty('--my', `${e.clientY - rect.top}px`);
      el.style.setProperty('--spot-opacity', '1');
    };

    const onLeave = () => {
      el.style.setProperty('--spot-opacity', '0');
    };

    el.addEventListener('pointermove', onMove, {passive: true});
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return ref;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
}) {
  const [failed, setFailed] = useState(!src);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1C1815] via-[#151311] to-[#29170D] text-[#F5F2EB] p-6 text-center border border-white/10 ${className}`}
      >
        <Flame className="w-8 h-8 text-[#EA580C] mb-2" aria-hidden="true" />
        <span className="font-display text-base font-semibold tracking-tight">
          {fallbackTitle || '99Grill Kitchen'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
