import {useRef, useState} from 'react';
import gsap from 'gsap';
import {SplitText} from 'gsap/SplitText';
import {useGSAP} from '@gsap/react';
import {ASSETS} from '../data/brandData';
import {ResilientImage, useIntroState} from './MotionSystem';

gsap.registerPlugin(SplitText);

/**
 * SCENE 01 — CINEMATIC INTRO
 * - Dark obsidian stage (#0B0A09)
 * - SVG grill mark hairline draw-in (strokeDashoffset)
 * - Dramatic burger photography entering via iris clip-path + depth parallax
 * - Oversized 99GRILL typography via GSAP SplitText char rotation & mask
 * - 00 -> 99 counter + ember progress sweep
 * - Smooth upward clip-path curtain wipe handing off cleanly to Scene 02 Hero
 */
export function CinematicPageTransition() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const svgMarkRef = useRef<SVGSVGElement>(null);
  const {introDone, setIntroDone} = useIntroState();
  const [unmounted, setUnmounted] = useState(introDone);

  useGSAP(
    () => {
      if (introDone) {
        setUnmounted(true);
        return;
      }

      const overlay = overlayRef.current;
      const counter = counterRef.current;
      const bar = progressBarRef.current;
      const imageWrap = imageWrapRef.current;
      const wordmark = wordmarkRef.current;
      const svgMark = svgMarkRef.current;
      if (!overlay || !counter || !bar || !imageWrap || !wordmark || !svgMark) return;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setIntroDone(true);
        setUnmounted(true);
        return;
      }

      let split: SplitText | null = null;
      let innerCtx: gsap.Context | null = null;
      let cancelled = false;
      const countProxy = {val: 0};

      const startSequence = () => {
        if (cancelled) return;
        innerCtx = gsap.context(() => {
          const paths = svgMark.querySelectorAll('path, circle, line');
          paths.forEach((node) => {
            const geom = node as SVGGeometryElement;
            if (typeof geom.getTotalLength === 'function') {
              const len = geom.getTotalLength();
              gsap.set(geom, {strokeDasharray: len, strokeDashoffset: len});
            }
          });

          split = SplitText.create(wordmark, {
            type: 'chars',
            mask: 'chars',
          });

          const metaLines = overlay.querySelectorAll('.intro-meta');
          const imgEl = imageWrap.querySelector('img');

          const tl = gsap.timeline({
            onComplete: () => {
              setUnmounted(true);
            },
          });

          tl.to(
            paths,
            {
              strokeDashoffset: 0,
              duration: 0.7,
              stagger: 0.08,
              ease: 'power2.inOut',
            },
            0
          )
            .from(
              metaLines,
              {
                y: 16,
                opacity: 0,
                duration: 0.55,
                stagger: 0.06,
                ease: 'expo.out',
              },
              0.05
            )
            .fromTo(
              imageWrap,
              {
                clipPath: 'inset(100% 18% 0% 18% round 24px)',
                y: 40,
              },
              {
                clipPath: 'inset(0% 0% 0% 0% round 20px)',
                y: 0,
                duration: 0.95,
                ease: 'expo.inOut',
              },
              0.12
            )
            .fromTo(
              imgEl,
              {scale: 1.32, yPercent: 8},
              {scale: 1.06, yPercent: 0, duration: 1.25, ease: 'expo.out'},
              0.12
            )
            .from(
              split.chars,
              {
                yPercent: 120,
                rotationX: -70,
                opacity: 0,
                stagger: 0.035,
                duration: 0.72,
                ease: 'back.out(1.2)',
              },
              0.22
            )
            .to(
              countProxy,
              {
                val: 99,
                duration: 0.95,
                ease: 'power3.out',
                onUpdate: () => {
                  counter.textContent = String(Math.round(countProxy.val)).padStart(2, '0');
                },
              },
              0.1
            )
            .to(
              bar,
              {
                scaleX: 1,
                duration: 0.95,
                ease: 'power3.inOut',
              },
              0.1
            )
            .call(() => setIntroDone(true), [], 1.18)
            .to(
              overlay,
              {
                clipPath: 'inset(0% 0% 100% 0%)',
                yPercent: -6,
                duration: 0.8,
                ease: 'expo.inOut',
              },
              1.15
            );
        }, overlayRef);
      };

      if (document.fonts && document.fonts.ready) {
        void document.fonts.ready.then(startSequence);
      } else {
        startSequence();
      }

      return () => {
        cancelled = true;
        innerCtx?.revert();
        if (split) split.revert();
      };
    },
    {scope: overlayRef}
  );

  if (unmounted) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[95] flex flex-col justify-between bg-[#0B0A09] text-[#F5F2EB] px-5 py-7 sm:px-10 sm:py-9 overflow-hidden will-change-transform"
      style={{clipPath: 'inset(0% 0% 0% 0%)'}}
    >
      {/* Subtle Ambient Ember Glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          background:
            'radial-gradient(circle at 50% 52%, rgba(234, 88, 12, 0.18), transparent 60%)',
        }}
      />

      {/* Top Strip: SVG Crest + Amman Heritage */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="intro-meta flex items-center gap-3">
          <svg
            ref={svgMarkRef}
            width="36"
            height="36"
            viewBox="0 0 36 36"
            fill="none"
            className="text-[#EA580C] shrink-0"
          >
            <circle cx="18" cy="18" r="16" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M11 15H25M10 18.5H26M12 22H24"
              stroke="#F59E0B"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d="M18 7.5C18 7.5 21 10.2 19.5 12.2C18.7 13.3 17.3 13.3 16.5 12.2C15 10.2 18 7.5 18 7.5Z"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </svg>
          <span className="font-mono-tabular text-[11px] sm:text-xs tracking-widest text-[#F5F2EB]/75 uppercase">
            AMMAN, JORDAN · EST. 2012
          </span>
        </div>

        <span className="intro-meta font-mono-tabular text-[11px] sm:text-xs tracking-widest text-[#F59E0B] uppercase hidden sm:inline">
          HANDCRAFTED IN-HOUSE DAILY
        </span>
      </div>

      {/* Center Stage: Layered Burger Visual + Oversized Monumental 99GRILL Typography */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center my-4">
        <div
          ref={imageWrapRef}
          className="relative w-full max-w-[540px] aspect-[16/10] rounded-2xl overflow-hidden border border-white/15 shadow-[0_32px_70px_rgba(0,0,0,0.75)]"
        >
          <ResilientImage
            src={ASSETS.heroBurger}
            alt="99Grill Smoked Beef Burger"
            loading="eager"
            className="w-full h-full object-cover"
            fallbackTitle="99Grill Signature"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09]/85 via-[#0B0A09]/25 to-transparent" />
        </div>

        <div
          ref={wordmarkRef}
          className="mt-[-1.15em] sm:mt-[-1.05em] relative z-20 font-display text-[clamp(3.75rem,13vw,9.5rem)] font-extrabold tracking-[-0.04em] leading-none text-[#F5F2EB] select-none drop-shadow-[0_14px_34px_rgba(0,0,0,0.9)]"
        >
          99<span className="text-[#EA580C]">GRILL</span>
        </div>
      </div>

      {/* Bottom Counter & Ember Sweep */}
      <div className="relative z-10 space-y-3">
        <div className="flex items-end justify-between gap-4">
          <p className="intro-meta text-xs sm:text-sm text-[#F5F2EB]/65 max-w-md">
            Smoked beef, 150g slow-cooked brisket, crispy chicken &amp; house 99 sauce across five
            Amman kitchens.
          </p>
          <div className="flex items-baseline gap-1.5 font-mono-tabular">
            <span className="text-xs text-[#F5F2EB]/50">IGNITION</span>
            <span
              ref={counterRef}
              className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F59E0B]"
            >
              00
            </span>
          </div>
        </div>

        <div className="h-[2px] w-full bg-white/10 overflow-hidden rounded-full">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#EA580C] via-[#F59E0B] to-[#EA580C] will-change-transform"
            style={{transform: 'scaleX(0)'}}
          />
        </div>
      </div>
    </div>
  );
}
