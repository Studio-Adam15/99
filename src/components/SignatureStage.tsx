import {useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {ASSETS, SIGNATURE_BURGERS_EXPLODED} from '../data/brandData';
import {ResilientImage, SplitTextReveal} from '../motion';

gsap.registerPlugin(ScrollTrigger);

interface StoryPhase {
  step: string;
  tag: string;
  title: string;
  detail: string;
  priceLabel: string;
  bgColor: string;
}

const STORY_PHASES: StoryPhase[] = [
  {
    step: '01',
    tag: 'Entrance · Smoked Beef',
    title: 'Smoked Beef Burger Enters the Grill',
    detail:
      'Toasted sesame brioche frames a hand-prepared beef patty seared over open heat in our Amman kitchens.',
    priceLabel: '4.90 JOD Meal',
    bgColor: '#0B0A09',
  },
  {
    step: '02',
    tag: 'Camera Zoom · Double Melt & Bacon',
    title: 'Aged Cheddar, Smoked Cheese & Beef Bacon',
    detail:
      'Dual cheddar and smoked cheese melt over the hot patty beneath crisp smoked beef bacon and rich BBQ glaze.',
    priceLabel: '4.90 JOD Meal',
    bgColor: '#231109',
  },
  {
    step: '03',
    tag: 'Layer Build · Signature 99 Sauce',
    title: 'Progressive Five-Layer Architecture',
    detail:
      'Fresh lettuce, ripe tomato, crisp onion, pickles, and signature house 99 sauce balance smoky char.',
    priceLabel: 'In-House Daily',
    bgColor: '#191310',
  },
  {
    step: '04',
    tag: 'Transformation · Black Brisket',
    title: 'Morphs Into the 150g Black Brisket Meal',
    detail:
      'Slow-cooked brisket beef slices, caramelized onions, white & cheddar cheeses, and 99Grill special black sauce.',
    priceLabel: '4.95 JOD Meal',
    bgColor: '#120C0A',
  },
];

const SMOKED_LAYERS = SIGNATURE_BURGERS_EXPLODED['smoked-beef'].layers;

/**
 * SCENE 03 — PINNED BURGER STORY
 * 7 scroll-driven stages inside one GSAP ScrollTrigger pinned timeline:
 * 1. Burger enters via clip-path reveal
 * 2. Camera-like composition zooms smoothly toward the burger
 * 3. Ingredient layers reveal progressively with animated SVG connector
 * 4. Editorial text changes in sync with timeline progress
 * 5. Section background color transitions smoothly between scenes
 * 6. Composition clip-wipes into the Black Brisket Burger
 * 7. Unpins and releases naturally into the next section
 */
export function SignatureStage() {
  const containerRef = useRef<HTMLElement>(null);
  const smokedWrapRef = useRef<HTMLDivElement>(null);
  const brisketWrapRef = useRef<HTMLDivElement>(null);
  const cameraStageRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const svgTrackRef = useRef<SVGPathElement>(null);

  const [activePhase, setActivePhase] = useState(0);
  const [revealedLayers, setRevealedLayers] = useState(1);

  useGSAP(
    () => {
      const container = containerRef.current;
      const smokedWrap = smokedWrapRef.current;
      const brisketWrap = brisketWrapRef.current;
      const cameraStage = cameraStageRef.current;
      const progressBar = progressBarRef.current;
      const svgPath = svgTrackRef.current;

      if (!container || !smokedWrap || !brisketWrap || !cameraStage) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setRevealedLayers(SMOKED_LAYERS.length);
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        const smokedImg = smokedWrap.querySelector('img');
        const brisketImg = brisketWrap.querySelector('img');
        const layerChips = container.querySelectorAll('.pinned-layer-chip');

        if (svgPath && typeof svgPath.getTotalLength === 'function') {
          const len = svgPath.getTotalLength();
          gsap.set(svgPath, {strokeDasharray: len, strokeDashoffset: len});
        }

        gsap.set(brisketWrap, {clipPath: 'inset(100% 0% 0% 0%)'});
        gsap.set(layerChips, {x: -18, opacity: 0.25});

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: '+=2500',
            pin: true,
            scrub: 0.75,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              if (progressBar) {
                progressBar.style.transform = `scaleX(${p})`;
              }
              if (p < 0.24) setActivePhase(0);
              else if (p < 0.5) setActivePhase(1);
              else if (p < 0.74) setActivePhase(2);
              else setActivePhase(3);

              const layerStep = Math.min(
                SMOKED_LAYERS.length,
                Math.max(1, Math.ceil(((p - 0.12) / 0.55) * SMOKED_LAYERS.length))
              );
              setRevealedLayers(layerStep);
            },
          },
        });

        // 1. Burger enters scene via vertical & side clip-path expansion
        tl.fromTo(
          cameraStage,
          {clipPath: 'inset(16% 12% 16% 12% round 32px)', y: 36},
          {clipPath: 'inset(0% 0% 0% 0% round 20px)', y: 0, duration: 0.22, ease: 'power2.out'},
          0
        )
          // 2. Camera zooms progressively into the Smoked Beef composition
          .fromTo(
            smokedImg,
            {scale: 1.0},
            {scale: 1.24, duration: 0.55, ease: 'none'},
            0.05
          )
          // 3. Background transitions through warm ember tones
          .to(
            container,
            {backgroundColor: '#231109', duration: 0.25, ease: 'none'},
            0.22
          )
          // 4. SVG connector line & progressive ingredient chips reveal
          .to(
            layerChips,
            {
              x: 0,
              opacity: 1,
              stagger: 0.08,
              duration: 0.35,
              ease: 'power2.out',
            },
            0.26
          )
          .to(
            svgPath || {},
            {strokeDashoffset: 0, duration: 0.45, ease: 'none'},
            0.22
          )
          // 5. Transform into Black Brisket composition + background shift
          .to(
            container,
            {backgroundColor: '#120C0A', duration: 0.25, ease: 'none'},
            0.66
          )
          .fromTo(
            brisketWrap,
            {clipPath: 'inset(100% 0% 0% 0%)'},
            {clipPath: 'inset(0% 0% 0% 0%)', duration: 0.24, ease: 'power2.inOut'},
            0.66
          )
          .fromTo(
            brisketImg,
            {scale: 1.18},
            {scale: 1.03, duration: 0.3, ease: 'power2.out'},
            0.66
          )
          // 6. Settle before unpinning naturally into next section
          .to(container, {backgroundColor: '#0B0A09', duration: 0.12, ease: 'none'}, 0.9);
      });

      // Mobile non-pinned fallback: ensure all layers are readable cleanly
      mm.add('(max-width: 767px)', () => {
        setRevealedLayers(SMOKED_LAYERS.length);
      });

      return () => mm.revert();
    },
    {scope: containerRef}
  );

  const currentPhase = STORY_PHASES[activePhase];

  return (
    <section
      id="signature"
      ref={containerRef}
      className="relative bg-[#0B0A09] text-[#F5F2EB] py-16 md:py-0 md:min-h-[100svh] flex items-center overflow-hidden border-t border-white/10"
    >
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-14">
        {/* Top Timeline Header + Scrub Indicator */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-7 border-b border-white/10">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono-tabular text-[#F59E0B] uppercase">
              02. Pinned Burger Story
            </span>
            <span className="text-white/25" aria-hidden="true">
              /
            </span>
            <span className="text-xs font-mono-tabular text-[#F5F2EB]/75">
              {currentPhase.tag}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-32 sm:w-44 h-[3px] rounded-full bg-white/15 overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left bg-[#EA580C]"
                style={{transform: 'scaleX(0)'}}
              />
            </div>
            <span className="font-mono-tabular text-xs text-[#F59E0B]">
              {currentPhase.step} / 04
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Synchronized Narrative & Progressive Ingredient Strata */}
          <div className="lg:col-span-5 space-y-5">
            <SplitTextReveal
              text="From Smoked Beef to Black Brisket."
              className="font-display text-3xl sm:text-4xl lg:text-[2.8rem] font-extrabold tracking-tight leading-[1.02]"
            />

            {/* Phase Narrative Cards */}
            <div className="space-y-2.5">
              {STORY_PHASES.map((phase, idx) => {
                const isActive = idx === activePhase;
                return (
                  <button
                    key={phase.step}
                    type="button"
                    onClick={() => setActivePhase(idx)}
                    className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#151311]/95 border-[#EA580C]/80 shadow-[0_14px_30px_rgba(0,0,0,0.45)]'
                        : 'bg-white/[0.02] border-white/10 opacity-50 hover:opacity-85'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-sm sm:text-base font-bold text-white">
                        {phase.step}. {phase.title}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[#F59E0B] shrink-0">
                        {phase.priceLabel}
                      </span>
                    </div>
                    {isActive && (
                      <p className="mt-1.5 text-xs sm:text-sm text-[#F5F2EB]/75 leading-relaxed">
                        {phase.detail}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Progressive Ingredient Build Meter (Synced to Scroll) */}
            <div className="pt-2 border-t border-white/10">
              <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#F5F2EB]/60 mb-2">
                <span>PROGRESSIVE BUILD LAYERS</span>
                <span className="text-[#F59E0B]">
                  0{revealedLayers} / 0{SMOKED_LAYERS.length} REVEALED
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {SMOKED_LAYERS.map((layer, idx) => {
                  const unlocked = idx < revealedLayers;
                  return (
                    <div
                      key={layer.id}
                      className={`pinned-layer-chip flex items-center justify-between px-3 py-1.5 rounded-lg border text-xs transition-colors ${
                        unlocked
                          ? 'bg-white/[0.06] border-white/15 text-[#F5F2EB]'
                          : 'bg-transparent border-white/5 text-[#F5F2EB]/35'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{backgroundColor: layer.tone}}
                        />
                        <span className="truncate font-medium">{layer.name}</span>
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[#F59E0B] shrink-0">
                        {layer.order}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Pinned Camera Stage (Smoked Beef -> Clipped Transformation -> Black Brisket) */}
          <div className="lg:col-span-7">
            <div
              ref={cameraStageRef}
              data-cursor="Story"
              className="relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#151311] shadow-[0_32px_70px_rgba(0,0,0,0.65)] will-change-transform"
            >
              {/* Layer 1: Smoked Beef Burger Base */}
              <div ref={smokedWrapRef} className="absolute inset-0 w-full h-full">
                <ResilientImage
                  src={ASSETS.heroBurger}
                  alt="99Grill Smoked Beef Burger close-up showing seared patty, melted cheddar, smoked beef bacon, and BBQ glaze"
                  className="w-full h-full object-cover will-change-transform"
                  fallbackTitle="Smoked Beef Burger"
                />
              </div>

              {/* Layer 2: Black Brisket Transformation Reveal */}
              <div
                ref={brisketWrapRef}
                className="absolute inset-0 w-full h-full will-change-transform"
              >
                <ResilientImage
                  src={ASSETS.blackBrisket}
                  alt="99Grill Black Brisket Burger with 150g slow-cooked brisket and special black sauce"
                  className="w-full h-full object-cover will-change-transform"
                  fallbackTitle="Black Brisket Meal"
                />
              </div>

              {/* SVG Architectural Frame Callout */}
              <svg
                aria-hidden="true"
                viewBox="0 0 800 550"
                fill="none"
                className="pointer-events-none absolute inset-0 w-full h-full"
                preserveAspectRatio="none"
              >
                <path
                  ref={svgTrackRef}
                  d="M36 480 L36 36 L764 36 L764 480"
                  stroke="rgba(245, 158, 11, 0.45)"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Bottom Stage Readout */}
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 bg-gradient-to-t from-[#0B0A09]/95 via-[#0B0A09]/55 to-transparent flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-mono-tabular text-[#F59E0B]">
                    {currentPhase.step} · {currentPhase.tag}
                  </div>
                  <div className="font-display text-lg sm:text-2xl font-bold text-white mt-0.5">
                    {activePhase === 3 ? 'Black Brisket Meal' : 'Smoked Beef Burger Meal'}
                  </div>
                </div>
                <span className="font-mono-tabular text-xs sm:text-sm px-3 py-1.5 rounded-lg bg-black/55 border border-white/15 text-[#F5F2EB]">
                  {currentPhase.priceLabel} · Fries &amp; Drink
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
