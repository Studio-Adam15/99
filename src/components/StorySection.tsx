import {useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {BRAND_INFO} from '../data/brandData';
import {ScrollReveal, SplitTextReveal, TextScramble} from '../motion';

gsap.registerPlugin(ScrollTrigger);

const STORY_WORDS =
  'In 2012, 99Grill began in Amman with limited resources and one clear commitment: craft gourmet burgers and chicken wings completely from scratch. Every beef patty, every chicken cut, and every signature sauce is prepared in-house—turning a local Amman kitchen into a beloved Jordan landmark and expanding into Iraq, Oman, Morocco, and the United States.'.split(
    ' '
  );

const VERIFIED_METRICS = [
  {value: '2012', label: 'Founded in Amman, Jordan'},
  {value: '05', label: 'Active Amman Branches'},
  {value: '100%', label: 'In-House Beef, Chicken & Sauces'},
  {value: '05', label: 'Global Markets Reached'},
];

/**
 * SCENE 04 — KINETIC TYPOGRAPHY & HERITAGE MANIFESTO
 * - Counter-moving oversized kinetic typography bands driven by ScrollTrigger scrub
 * - SplitTextReveal with 3D char rotation and masked line splits
 * - Scrubbed scale + opacity word manifesto
 * - TextScramble verified business metrics
 */
export function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bandOneRef = useRef<HTMLDivElement>(null);
  const bandTwoRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = sectionRef.current;
      const bandOne = bandOneRef.current;
      const bandTwo = bandTwoRef.current;
      if (!el || !bandOne || !bandTwo) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      // Counter-moving giant editorial bands tied directly to scroll progress
      gsap.fromTo(
        bandOne,
        {xPercent: 8},
        {
          xPercent: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        bandTwo,
        {xPercent: -22},
        {
          xPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );

      // Word-by-word scrubbed opacity + scale depth
      const words = el.querySelectorAll('.story-word');
      gsap.fromTo(
        words,
        {opacity: 0.14, scale: 0.92, y: 8},
        {
          opacity: 1,
          scale: 1,
          y: 0,
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: el.querySelector('.story-manifesto'),
            start: 'top 80%',
            end: 'bottom 48%',
            scrub: 0.65,
          },
        }
      );
    },
    {scope: sectionRef}
  );

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative bg-[#F5F2EB] text-[#1C1917] py-20 sm:py-28 lg:py-32 overflow-hidden border-t border-black/10"
    >
      {/* Kinetic Typography Architectural Depth Bands */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden mb-14 sm:mb-20 border-y border-[#1C1917]/10 py-4 sm:py-6"
      >
        <div
          ref={bandOneRef}
          className="font-display text-[clamp(3rem,9vw,7.5rem)] font-extrabold tracking-[-0.04em] leading-none whitespace-nowrap text-[#1C1917]/12 will-change-transform"
        >
          AMMAN · SCRATCH KITCHEN · SMOKED BEEF · BLACK BRISKET · 99 SAUCE ·
        </div>
        <div
          ref={bandTwoRef}
          className="mt-2 font-display text-[clamp(2.5rem,7.5vw,6.25rem)] font-extrabold tracking-[-0.03em] leading-none whitespace-nowrap text-[#C2410C]/20 will-change-transform"
        >
          SINCE 2012 · JORDAN · IRAQ · OMAN · MOROCCO · UNITED STATES ·
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky Editorial Label Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
            <div className="text-xs font-mono-tabular text-[#C2410C] font-semibold">
              01. Kinetic Heritage &amp; Craft
            </div>

            <SplitTextReveal
              as="h2"
              variant="rotate-chars"
              text="Built from scratch in Amman."
              className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.02]"
            />

            <SplitTextReveal
              as="p"
              variant="mask-lines"
              delay={0.1}
              text="Within its very first year, 99Grill grew from an ambitious neighborhood concept into one of Jordan's highest-rated burger destinations."
              className="text-sm sm:text-base text-[#1C1917]/75 leading-relaxed max-w-sm"
            />

            <div className="pt-2 text-xs font-mono-tabular text-[#1C1917]/65">
              Markets: {BRAND_INFO.globalMarkets.join(' · ')}
            </div>
          </div>

          {/* Right: Scrubbed Scale & Opacity Word Manifesto */}
          <div className="lg:col-span-8">
            <p className="story-manifesto font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-semibold leading-[1.2] tracking-[-0.02em] text-[#1C1917]">
              {STORY_WORDS.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className="story-word inline-block mr-[0.28em] will-change-transform origin-left"
                >
                  {word}
                </span>
              ))}
            </p>

            {/* Clean Architectural 4-Column Proof Strip with Clip-Up & Scramble */}
            <ScrollReveal
              preset="clip-up"
              selector=".metric-item"
              stagger={0.08}
              className="mt-14 pt-10 border-t border-[#1C1917]/15 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8"
            >
              {VERIFIED_METRICS.map((item) => (
                <div key={item.label} className="metric-item space-y-1.5">
                  <div className="font-mono-tabular text-3xl sm:text-4xl font-bold tracking-tight text-[#C2410C]">
                    <TextScramble text={item.value} trigger="view" durationMs={650} />
                  </div>
                  <div className="text-xs sm:text-sm text-[#1C1917]/75 leading-snug">
                    {item.label}
                  </div>
                </div>
              ))}
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
