import {useCallback, useEffect, useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {SplitText} from 'gsap/SplitText';
import {useGSAP} from '@gsap/react';
import {
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  PhoneCall,
} from 'lucide-react';
import {BRAND_INFO} from '../data/brandData';
import {HERO_SLIDES} from '../data/heroSlides';
import {useIntroState} from '../motion';
import {navigateTo} from '../lib/router';
import {scrollToSection} from './SmoothScrollProvider';

gsap.registerPlugin(ScrollTrigger, SplitText);

export function HeroSection({onOrderNow}: {onOrderNow?: () => void}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const {introDone} = useIntroState();

  const heroRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  // Outer ScrollTrigger wrappers (reserved strictly for scroll scrub)
  const wordmarkOuterRef = useRef<HTMLDivElement>(null);
  const leftOuterRef = useRef<HTMLDivElement>(null);
  const centerOuterRef = useRef<HTMLDivElement>(null);
  const rightOuterRef = useRef<HTMLDivElement>(null);
  const panelOuterRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const transitionHeadlineRef = useRef<HTMLDivElement>(null);

  // Mid wrappers (reserved strictly for fine-pointer quickTo parallax)
  const wordmarkPointerRef = useRef<HTMLDivElement>(null);
  const leftPointerRef = useRef<HTMLDivElement>(null);
  const centerPointerRef = useRef<HTMLDivElement>(null);
  const rightPointerRef = useRef<HTMLDivElement>(null);

  // Inner wrappers (reserved strictly for slide transitions)
  const leftInnerRef = useRef<HTMLDivElement>(null);
  const centerInnerRef = useRef<HTMLDivElement>(null);
  const rightInnerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const pricesRef = useRef<HTMLDivElement>(null);
  const accentBarRef = useRef<HTMLDivElement>(null);

  const slideOutTlRef = useRef<gsap.core.Timeline | null>(null);
  const isTransitioningRef = useRef(false);
  const hasMountedSlide = useRef(false);

  // Preload all hero cutout PNGs once so slider switches have zero network flicker
  useEffect(() => {
    const urls = new Set<string>();
    HERO_SLIDES.forEach((s) => {
      urls.add(s.centerImage);
      urls.add(s.leftImage);
      urls.add(s.rightImage);
    });
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Synchronized GSAP exit -> state update -> GSAP entrance
  const triggerSlideChange = useCallback(
    (nextIdx: number, dir: 1 | -1) => {
      if (nextIdx === activeIndex || isTransitioningRef.current) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setSlideDir(dir);

      if (reduced) {
        setActiveIndex(nextIdx);
        return;
      }

      isTransitioningRef.current = true;
      slideOutTlRef.current?.kill();

      const centerEl = centerInnerRef.current;
      const leftEl = leftInnerRef.current;
      const rightEl = rightInnerRef.current;
      const titleEl = titleRef.current;
      const descEl = descRef.current;
      const pricesEl = pricesRef.current;
      const wordmarkEl = wordmarkPointerRef.current;

      const tl = gsap.timeline({
        onComplete: () => {
          setActiveIndex(nextIdx);
        },
      });
      slideOutTlRef.current = tl;

      if (centerEl) {
        tl.to(
          centerEl,
          {
            xPercent: -24 * dir,
            yPercent: 3,
            scale: 0.85,
            rotation: -6 * dir,
            opacity: 0,
            duration: 0.24,
            ease: 'power2.in',
          },
          0
        );
      }
      if (leftEl) {
        tl.to(
          leftEl,
          {
            xPercent: -16 * dir,
            scale: 0.88,
            opacity: 0,
            duration: 0.22,
            ease: 'power2.in',
          },
          0
        );
      }
      if (rightEl) {
        tl.to(
          rightEl,
          {
            xPercent: -16 * dir,
            scale: 0.88,
            opacity: 0,
            duration: 0.22,
            ease: 'power2.in',
          },
          0
        );
      }
      if (titleEl || descEl || pricesEl) {
        tl.to(
          [titleEl, descEl, pricesEl].filter(Boolean),
          {
            y: -8,
            opacity: 0,
            duration: 0.18,
            stagger: 0.025,
            ease: 'power2.in',
          },
          0
        );
      }
      if (wordmarkEl) {
        tl.to(
          wordmarkEl,
          {
            xPercent: -2 * dir,
            duration: 0.24,
            ease: 'power2.in',
          },
          0
        );
      }
    },
    [activeIndex]
  );

  const handleNext = useCallback(() => {
    const nextIdx = (activeIndex + 1) % HERO_SLIDES.length;
    triggerSlideChange(nextIdx, 1);
  }, [activeIndex, triggerSlideChange]);

  const handlePrev = useCallback(() => {
    const prevIdx = (activeIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length;
    triggerSlideChange(prevIdx, -1);
  }, [activeIndex, triggerSlideChange]);

  // Keyboard arrow support when hero is in upper viewport
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (window.scrollY > window.innerHeight * 0.75) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  // Slide-in choreography with keyed React nodes so SplitText never leaves stale text
  useGSAP(
    () => {
      const titleEl = titleRef.current;
      const descEl = descRef.current;
      const pricesEl = pricesRef.current;
      const centerEl = centerInnerRef.current;
      const leftEl = leftInnerRef.current;
      const rightEl = rightInnerRef.current;
      const accentEl = accentBarRef.current;
      const wordmarkEl = wordmarkPointerRef.current;

      if (!titleEl) {
        isTransitioningRef.current = false;
        return;
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        isTransitioningRef.current = false;
        return;
      }

      const isInitialMount = !hasMountedSlide.current;
      if (isInitialMount && !introDone) return;
      hasMountedSlide.current = true;

      let titleSplit: SplitText | null = null;
      let descSplit: SplitText | null = null;
      let innerCtx: gsap.Context | null = null;
      let cancelled = false;

      const runEnter = () => {
        if (cancelled || !titleRef.current) {
          isTransitioningRef.current = false;
          return;
        }
        innerCtx = gsap.context(() => {
          titleSplit = SplitText.create(titleRef.current!, {
            type: 'chars',
            mask: 'chars',
          });

          if (descRef.current) {
            descSplit = SplitText.create(descRef.current, {
              type: 'lines',
              mask: 'lines',
            });
          }

          const dir = slideDir;
          const tl = gsap.timeline({
            defaults: {ease: 'expo.out'},
            onComplete: () => {
              isTransitioningRef.current = false;
            },
          });

          if (!isInitialMount) {
            if (centerEl) {
              tl.fromTo(
                centerEl,
                {
                  xPercent: 26 * dir,
                  yPercent: 3,
                  scale: 0.85,
                  rotation: 5 * dir,
                  opacity: 0,
                },
                {
                  xPercent: 0,
                  yPercent: 0,
                  scale: 1,
                  rotation: 0,
                  opacity: 1,
                  duration: 0.68,
                  ease: 'expo.out',
                },
                0
              );
            }
            if (leftEl) {
              tl.fromTo(
                leftEl,
                {xPercent: 18 * dir, scale: 0.86, opacity: 0},
                {xPercent: 0, scale: 1, opacity: 1, duration: 0.72},
                0.05
              );
            }
            if (rightEl) {
              tl.fromTo(
                rightEl,
                {xPercent: 18 * dir, scale: 0.86, opacity: 0},
                {xPercent: 0, scale: 1, opacity: 1, duration: 0.74},
                0.07
              );
            }
            if (wordmarkEl) {
              tl.to(wordmarkEl, {xPercent: 0, duration: 0.7}, 0);
            }
          } else {
            if (centerEl) {
              tl.from(centerEl, {y: 22, scale: 0.93, duration: 0.8}, 0.02);
            }
            if (leftEl && rightEl) {
              tl.from(
                [leftEl, rightEl],
                {y: 24, scale: 0.9, opacity: 0.25, stagger: 0.08, duration: 0.8},
                0.08
              );
            }
          }

          if (accentEl) {
            tl.fromTo(
              accentEl,
              {scaleX: 0},
              {scaleX: 1, duration: 0.5, ease: 'power3.out'},
              0.04
            );
          }

          tl.from(
            titleSplit.chars,
            {
              yPercent: 110,
              rotationX: -50,
              opacity: 0,
              stagger: 0.022,
              duration: 0.56,
              ease: 'back.out(1.2)',
            },
            0.03
          );

          if (descSplit?.lines?.length) {
            tl.from(
              descSplit.lines,
              {
                yPercent: 105,
                opacity: 0,
                stagger: 0.055,
                duration: 0.52,
              },
              0.1
            );
          } else if (descEl) {
            tl.fromTo(descEl, {y: 10, opacity: 0}, {y: 0, opacity: 1, duration: 0.45}, 0.1);
          }

          if (pricesEl) {
            const cells = pricesEl.querySelectorAll('.price-cell');
            tl.fromTo(
              cells.length ? cells : pricesEl,
              {y: 12, opacity: 0},
              {y: 0, opacity: 1, stagger: 0.045, duration: 0.46},
              0.14
            );
          }
        }, heroRef);
      };

      if (document.fonts && document.fonts.ready) {
        void document.fonts.ready.then(runEnter);
      } else {
        runEnter();
      }

      return () => {
        cancelled = true;
        isTransitioningRef.current = false;
        innerCtx?.revert();
        if (titleSplit) titleSplit.revert();
        if (descSplit) descSplit.revert();
      };
    },
    {scope: heroRef, dependencies: [activeIndex, introDone]}
  );

  // Fine-pointer multi-plane studio parallax (zero React re-renders)
  useGSAP(
    () => {
      const hero = heroRef.current;
      const wordmark = wordmarkPointerRef.current;
      const left = leftPointerRef.current;
      const center = centerPointerRef.current;
      const right = rightPointerRef.current;
      if (!hero || !wordmark || !left || !center || !right) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (!window.matchMedia('(pointer: fine)').matches) return;

      const wmX = gsap.quickTo(wordmark, 'x', {duration: 0.7, ease: 'power3.out'});
      const wmY = gsap.quickTo(wordmark, 'y', {duration: 0.7, ease: 'power3.out'});
      const lX = gsap.quickTo(left, 'x', {duration: 0.55, ease: 'power3.out'});
      const lY = gsap.quickTo(left, 'y', {duration: 0.55, ease: 'power3.out'});
      const rX = gsap.quickTo(right, 'x', {duration: 0.55, ease: 'power3.out'});
      const rY = gsap.quickTo(right, 'y', {duration: 0.55, ease: 'power3.out'});
      const cX = gsap.quickTo(center, 'x', {duration: 0.42, ease: 'power3.out'});
      const cY = gsap.quickTo(center, 'y', {duration: 0.42, ease: 'power3.out'});
      const cRotY = gsap.quickTo(center, 'rotateY', {duration: 0.5, ease: 'power3.out'});
      const cRotX = gsap.quickTo(center, 'rotateX', {duration: 0.5, ease: 'power3.out'});

      gsap.set(center, {transformPerspective: 1000});

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        const rect = hero.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        wmX(nx * -22);
        wmY(ny * -14);
        lX(nx * -14);
        lY(ny * -10);
        rX(nx * -18);
        rY(ny * -12);
        cX(nx * 15);
        cY(ny * 9);
        cRotY(nx * 5.5);
        cRotX(ny * -3.5);
      };

      const onPointerLeave = () => {
        wmX(0);
        wmY(0);
        lX(0);
        lY(0);
        rX(0);
        rY(0);
        cX(0);
        cY(0);
        cRotY(0);
        cRotX(0);
      };

      hero.addEventListener('pointermove', onPointerMove, {passive: true});
      hero.addEventListener('pointerleave', onPointerLeave);
      return () => {
        hero.removeEventListener('pointermove', onPointerMove);
        hero.removeEventListener('pointerleave', onPointerLeave);
      };
    },
    {scope: heroRef}
  );

  // 4-Stage Pinned Desktop ScrollTrigger Scrub + Mobile Scroll Parallax
  useGSAP(
    () => {
      const hero = heroRef.current;
      const wordmark = wordmarkOuterRef.current;
      const left = leftOuterRef.current;
      const center = centerOuterRef.current;
      const right = rightOuterRef.current;
      const panel = panelOuterRef.current;
      const bottomBar = bottomBarRef.current;
      const transitionHeadline = transitionHeadlineRef.current;
      const spotlight = spotlightRef.current;

      if (
        !hero ||
        !wordmark ||
        !left ||
        !center ||
        !right ||
        !panel ||
        !bottomBar ||
        !transitionHeadline ||
        !spotlight
      ) {
        return;
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const mm = gsap.matchMedia();

      // Desktop pinned 4-stage scroll narrative (>= 1024px horizontal stage)
      mm.add('(min-width: 1024px)', () => {
        gsap.set(transitionHeadline, {
          opacity: 0,
          y: 32,
          filter: 'blur(5px)',
          pointerEvents: 'none',
        });

        const scrollTl = gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: '+=1500',
            pin: true,
            scrub: 0.75,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // STAGE 1 (0.00 -> 0.28): Typography drifts, flanking burgers diverge, central burger scales
        scrollTl
          .to(wordmark, {xPercent: -7, scale: 1.08, ease: 'none', duration: 0.28}, 0)
          .to(
            left,
            {
              xPercent: -36,
              yPercent: 10,
              rotation: -15,
              scale: 0.84,
              opacity: 0,
              ease: 'none',
              duration: 0.28,
            },
            0
          )
          .to(
            right,
            {
              xPercent: 38,
              yPercent: -10,
              rotation: 15,
              scale: 0.84,
              opacity: 0,
              ease: 'none',
              duration: 0.28,
            },
            0
          )
          .to([panel, bottomBar], {yPercent: -14, opacity: 0, ease: 'none', duration: 0.24}, 0)
          .to(center, {scale: 1.15, yPercent: -2, ease: 'none', duration: 0.28}, 0)

          // STAGE 2 (0.28 -> 0.60): Controlled temporary blur develops while transition copy reveals
          .to(
            center,
            {
              scale: 1.26,
              filter: 'blur(3.5px)',
              ease: 'power1.inOut',
              duration: 0.32,
            },
            0.28
          )
          .to(
            wordmark,
            {
              scale: 1.16,
              opacity: 0.16,
              filter: 'blur(6px)',
              ease: 'none',
              duration: 0.32,
            },
            0.28
          )
          .to(spotlight, {scale: 1.32, opacity: 0.9, ease: 'none', duration: 0.32}, 0.28)
          .to(
            transitionHeadline,
            {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              ease: 'power2.out',
              duration: 0.32,
            },
            0.3
          )

          // STAGE 3 (0.60 -> 0.86): Burger glides right & sharpens cleanly back to 0px blur
          .to(
            center,
            {
              xPercent: 30,
              yPercent: 2,
              scale: 0.96,
              filter: 'blur(0px)',
              ease: 'power2.inOut',
              duration: 0.26,
            },
            0.6
          )
          .to(
            wordmark,
            {opacity: 0, yPercent: -8, ease: 'power1.out', duration: 0.24},
            0.6
          )
          .to(spotlight, {xPercent: 18, scale: 1.1, opacity: 0.55, ease: 'none', duration: 0.26}, 0.6)

          // STAGE 4 (0.86 -> 1.00): Natural release into SignatureStage (#signature)
          .to(
            [center, transitionHeadline],
            {yPercent: -5, opacity: 0.92, ease: 'none', duration: 0.14},
            0.86
          );
      });

      // Mobile & Tablet (< 1024px): smooth scrub parallax + controlled blur exit into SignatureStage
      mm.add('(max-width: 1023px)', () => {
        const mobileTl = gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.65,
          },
        });

        mobileTl
          .to(center, {scale: 1.12, yPercent: -8, ease: 'none', duration: 0.55}, 0)
          .to(center, {filter: 'blur(2.5px)', opacity: 0.45, ease: 'none', duration: 0.45}, 0.55)
          .to(left, {xPercent: -18, opacity: 0, ease: 'none', duration: 0.6}, 0)
          .to(right, {xPercent: 18, opacity: 0, ease: 'none', duration: 0.6}, 0)
          .to(wordmark, {xPercent: -10, opacity: 0.12, ease: 'none', duration: 0.8}, 0)
          .to(panel, {yPercent: -6, opacity: 0.35, ease: 'none', duration: 0.6}, 0.35);
      });

      return () => mm.revert();
    },
    {scope: heroRef}
  );

  const activeSlide = HERO_SLIDES[activeIndex];
  const slideCountLabel = `0${HERO_SLIDES.length}`;

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-x-clip overflow-y-hidden bg-[#0B0A09] text-[#F5F2EB] pt-[74px] sm:pt-24 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] lg:pb-8 select-none"
    >
      {/* Atmospheric Obsidian Studio & Dynamic Crimson/Ember Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div
          ref={spotlightRef}
          className="absolute left-1/2 top-[30%] lg:top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,720px)] h-[min(92vw,720px)] rounded-full transition-colors duration-700 will-change-transform"
          style={{
            background: `radial-gradient(circle, ${activeSlide.accentGlow} 0%, rgba(234, 88, 12, 0.08) 38%, rgba(11, 10, 9, 0) 70%)`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0A09]/75 via-transparent to-[#0B0A09]" />
      </div>

      {/* Stage 2-3 Pinned Scroll Transition Editorial Overlay (Desktop Scrub Reveal) */}
      <div
        ref={transitionHeadlineRef}
        aria-hidden="true"
        className="hidden lg:flex pointer-events-none absolute inset-0 z-[25] items-center"
      >
        <div className="max-w-7xl w-full mx-auto px-8">
          <div className="max-w-xl space-y-4">
            <div className="inline-flex items-center gap-3 text-xs font-mono-tabular tracking-[0.2em] uppercase text-[#EA580C]">
              <span className="w-8 h-[2px] bg-[#DC2626]" />
              <span>Amman Kitchens · Since 2012</span>
            </div>
            <h2 className="font-display text-4xl xl:text-6xl font-extrabold tracking-tight leading-[0.98] text-[#F5F2EB]">
              Hand-prepared patties.{' '}
              <span className="text-[#EA580C]">Seared fresh</span> over open heat.
            </h2>
            <p className="text-base text-[#F5F2EB]/75 leading-relaxed max-w-md">
              Continuing into our pinned Smoked Beef to Black Brisket build—crafted from scratch
              across five Amman locations.
            </p>
          </div>
        </div>
      </div>

      {/* Main Hero Interactive Stage */}
      <div className="relative z-20 flex-1 flex items-center max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-center w-full">
          {/* Upper/Left Visual Burger Stage + Scoped Giant BURGER Typography Behind Burgers Only */}
          <div className="lg:col-span-7 xl:col-span-8 relative flex items-center justify-center min-h-[210px] min-[375px]:min-h-[245px] sm:min-h-[340px] lg:min-h-[480px] py-2 sm:py-4">
            {/* Giant Oversized BURGER Wordmark (Locked Strictly Behind Burger Trio — Never Touches Info Card) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden"
            >
              <div ref={wordmarkOuterRef} className="will-change-transform">
                <div ref={wordmarkPointerRef} className="relative flex items-center justify-center">
                  <span className="font-display font-black uppercase text-[clamp(4.1rem,23vw,12rem)] lg:text-[clamp(6.8rem,13vw,14.5rem)] leading-[0.82] tracking-[-0.055em] text-[#F5F2EB]/[0.06] whitespace-nowrap">
                    BURGER
                  </span>
                  <span
                    className="absolute inset-0 font-display font-black uppercase text-[clamp(4.1rem,23vw,12rem)] lg:text-[clamp(6.8rem,13vw,14.5rem)] leading-[0.82] tracking-[-0.055em] text-transparent whitespace-nowrap translate-y-[3px]"
                    style={{
                      WebkitTextStroke: `1.5px ${activeSlide.accentHex}66`,
                    }}
                  >
                    BURGER
                  </span>
                </div>
              </div>
            </div>

            {/* Flanking Left Depth Burger */}
            <div
              ref={leftOuterRef}
              className="absolute left-[1%] min-[375px]:left-[3%] sm:left-[7%] lg:left-[4%] top-[48%] -translate-y-1/2 z-[15] pointer-events-none will-change-transform"
            >
              <div ref={leftPointerRef}>
                <div
                  ref={leftInnerRef}
                  className="w-[92px] min-[375px]:w-[112px] sm:w-[170px] lg:w-[215px] xl:w-[240px] -rotate-[11deg] opacity-65 brightness-[0.72] drop-shadow-[0_18px_24px_rgba(0,0,0,0.88)]"
                >
                  <img
                    src={activeSlide.leftImage}
                    alt=""
                    aria-hidden="true"
                    loading="eager"
                    className="w-full h-auto object-contain select-none"
                  />
                </div>
              </div>
            </div>

            {/* Flanking Right Depth Burger */}
            <div
              ref={rightOuterRef}
              className="absolute right-[1%] min-[375px]:right-[3%] sm:right-[7%] lg:right-[4%] top-[49%] -translate-y-1/2 z-[15] pointer-events-none will-change-transform"
            >
              <div ref={rightPointerRef}>
                <div
                  ref={rightInnerRef}
                  className="w-[88px] min-[375px]:w-[108px] sm:w-[162px] lg:w-[205px] xl:w-[230px] rotate-[11deg] opacity-60 brightness-[0.68] drop-shadow-[0_18px_24px_rgba(0,0,0,0.88)]"
                >
                  <img
                    src={activeSlide.rightImage}
                    alt=""
                    aria-hidden="true"
                    loading="eager"
                    className="w-full h-auto object-contain select-none"
                  />
                </div>
              </div>
            </div>

            {/* Central Dominant Hero Burger */}
            <div
              ref={centerOuterRef}
              data-cursor={activeSlide.name}
              className="relative z-20 flex flex-col items-center will-change-transform"
            >
              <div ref={centerPointerRef} className="relative">
                <div
                  ref={centerInnerRef}
                  className="relative w-[195px] min-[375px]:w-[225px] sm:w-[305px] lg:w-[385px] xl:w-[435px]"
                >
                  <img
                    src={activeSlide.centerImage}
                    alt={activeSlide.centerAlt}
                    loading="eager"
                    className="w-full h-auto object-contain drop-shadow-[0_30px_38px_rgba(0,0,0,0.92)] select-none"
                  />
                  {/* Ground Contact Shadow */}
                  <div
                    aria-hidden="true"
                    className="mx-auto -mt-3 sm:-mt-5 w-[70%] h-5 sm:h-7 rounded-full bg-black/80 blur-xl"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Product Information Card (Natural Content Height, Zero Fixed Clipping) */}
          <div
            ref={panelOuterRef}
            className="lg:col-span-5 xl:col-span-4 relative z-30 will-change-transform"
          >
            <div className="rounded-2xl border border-white/12 bg-[#141210]/92 backdrop-blur-md p-4 sm:p-6 shadow-[0_24px_56px_rgba(0,0,0,0.68)] space-y-3.5 sm:space-y-4">
              {/* Compact Top Row: Counter + Accent Line + Category + Prev/Next Buttons */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono-tabular text-xs font-bold text-[#EA580C] shrink-0">
                    {activeSlide.indexLabel} / {slideCountLabel}
                  </span>
                  <div
                    ref={accentBarRef}
                    className="h-[2px] w-7 sm:w-9 origin-left bg-gradient-to-r from-[#DC2626] to-[#EA580C] shrink-0"
                  />
                  <span className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#F5F2EB]/65 truncate">
                    {activeSlide.category}
                  </span>
                </div>

                {/* Prev / Next Navigation Arrows */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous featured burger"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#DC2626] hover:bg-[#DC2626]/20 text-[#F5F2EB] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next featured burger"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#EA580C] hover:bg-[#EA580C]/20 text-[#F5F2EB] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Active Product Name (Keyed per slide so SplitText ALWAYS reflects activeSlide.name) */}
              <div>
                <h1
                  key={activeSlide.id}
                  ref={titleRef}
                  className="font-display text-2xl min-[375px]:text-[1.75rem] sm:text-3xl xl:text-[2.35rem] font-extrabold tracking-tight leading-[1.06] text-[#F5F2EB]"
                >
                  {activeSlide.name}
                </h1>
              </div>

              {/* Verified Ingredient Description */}
              <p
                key={`${activeSlide.id}-desc`}
                ref={descRef}
                className="text-[13px] sm:text-sm text-[#F5F2EB]/78 leading-relaxed"
              >
                {activeSlide.description}
              </p>

              {/* Structured Verified JOD Price Matrix (Sizes + Sandwich & Meal Prices) */}
              <div key={`${activeSlide.id}-prices`} ref={pricesRef} className="space-y-2 pt-0.5">
                <div
                  className={`grid gap-2 ${
                    activeSlide.sizes.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                  }`}
                >
                  {activeSlide.sizes.map((size) => (
                    <div
                      key={size.label}
                      className="price-cell rounded-xl border border-white/10 bg-black/40 px-2.5 py-2 text-center"
                    >
                      <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#F5F2EB]/55">
                        {size.label}
                      </div>
                      <div className="font-mono-tabular text-xs sm:text-[13px] font-bold text-[#F5F2EB] mt-0.5">
                        {size.productPrice}
                      </div>
                      <div className="font-mono-tabular text-[10px] font-medium text-[#EA580C] mt-0.5">
                        Meal {size.mealPrice}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#F5F2EB]/60">
                  <span className="font-mono-tabular">{activeSlide.extraNote}</span>
                  <button
                    type="button"
                    onClick={() => navigateTo('/menu')}
                    className="inline-flex items-center gap-1 font-semibold text-[#F5F2EB] hover:text-[#EA580C] transition-colors cursor-pointer py-0.5"
                  >
                    <span>Full Menu</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Desktop-Only Quick Order Bag Link (Mobile uses unobstructed bottom-center ORDER NOW pill) */}
              {onOrderNow && (
                <div className="hidden lg:flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => navigateTo('/menu')}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-[0_10px_24px_rgba(220,38,38,0.28)]"
                  >
                    <span>Explore Full Menu</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onOrderNow}
                    className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-xl border border-white/20 bg-white/[0.06] hover:bg-white/[0.12] text-[#F5F2EB] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Order Bag
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Editorial Rail (Positioned Cleanly Above Floating ORDER NOW Pill on Mobile) */}
      <div
        ref={bottomBarRef}
        className="relative z-30 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#F5F2EB]/70"
      >
        {/* Left: Official Social Links & Hotline */}
        <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-[11px] sm:text-xs">
          <a
            href={BRAND_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#EA580C] transition-colors py-1"
          >
            Instagram
          </a>
          <span className="text-white/20" aria-hidden="true">
            /
          </span>
          <a
            href={BRAND_INFO.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#EA580C] transition-colors py-1"
          >
            Facebook
          </a>
          <span className="text-white/20" aria-hidden="true">
            /
          </span>
          <a
            href={BRAND_INFO.phoneHref}
            className="inline-flex items-center gap-1 text-[#F5F2EB]/85 hover:text-[#DC2626] transition-colors py-1"
          >
            <PhoneCall className="w-3 h-3 text-[#DC2626]" aria-hidden="true" />
            <span>{BRAND_INFO.phoneShort}</span>
          </a>
        </div>

        {/* Center: Clickable Slide Indicators */}
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Hero burger slides">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            const dir: 1 | -1 = idx >= activeIndex ? 1 : -1;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View ${slide.name}`}
                onClick={() => triggerSlideChange(idx, dir)}
                className="group py-2 px-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#EA580C]"
              >
                <span
                  className={`block h-[3px] rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-8 sm:w-10 bg-gradient-to-r from-[#DC2626] to-[#EA580C]'
                      : 'w-4 sm:w-5 bg-white/20 group-hover:bg-white/45'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Right: Desktop Scroll Cue */}
        <button
          type="button"
          onClick={() => scrollToSection('signature')}
          className="hidden lg:inline-flex items-center gap-2 font-mono-tabular text-[#F5F2EB]/75 hover:text-[#EA580C] transition-colors cursor-pointer py-1"
        >
          <span>Scroll into build</span>
          <ArrowDown className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
