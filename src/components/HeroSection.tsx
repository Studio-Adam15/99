import {useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {ArrowDownRight, ArrowRight, PhoneCall} from 'lucide-react';
import {ASSETS, BRAND_INFO} from '../data/brandData';
import {
  MagneticButton,
  ResilientImage,
  SplitTextReveal,
  TextScramble,
  useIntroState,
} from '../motion';
import {scrollToSection} from './SmoothScrollProvider';

gsap.registerPlugin(ScrollTrigger);

const HERO_PLATES = [
  {
    id: 'smoked',
    label: 'Smoked Beef',
    price: '4.90 JOD',
    detail: 'Smoked beef bacon, double cheese & 99 sauce',
    image: ASSETS.heroBurger,
    alt: '99Grill Smoked Beef Burger with melted cheddar, smoked beef bacon, and BBQ glaze',
  },
  {
    id: 'brisket',
    label: 'Black Brisket',
    price: '4.95 JOD',
    detail: '150g slow-cooked brisket & house black sauce',
    image: ASSETS.blackBrisket,
    alt: '99Grill Black Brisket Burger with pulled beef brisket and black sauce',
  },
  {
    id: 'shelby',
    label: 'Shelby Stack',
    price: 'Branch Pricing',
    detail: 'Crispy mozzarella sticks, jalapeños & sweet chili',
    image: ASSETS.shelbyBurger,
    alt: '99Grill Shelby Burger with mozzarella sticks and jalapeños',
  },
];

/**
 * SCENE 02 — HERO PRODUCT EXPERIENCE
 * - Independent GSAP ScrollTrigger scrub parallax for backdrop, dominant burger showcase, and editorial copy
 * - Scroll-controlled burger scale & directional clip-path reveal on plate selection
 * - Zero React state updates on pointer move (gsap.quickTo)
 */
export function HeroSection({onOrderNow}: {onOrderNow: () => void}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const {introDone} = useIntroState();

  const heroRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const productStageRef = useRef<HTMLDivElement>(null);
  const copyLayerRef = useRef<HTMLDivElement>(null);
  const plateImageWrapRef = useRef<HTMLDivElement>(null);
  const hasMountedPlate = useRef(false);

  // Master entrance & ScrollTrigger scrub exit/parallax
  useGSAP(
    () => {
      const hero = heroRef.current;
      const bg = bgLayerRef.current;
      const product = productStageRef.current;
      const copy = copyLayerRef.current;
      if (!hero || !bg || !product || !copy) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      // Scroll-scrubbed parallax: product scales up cleanly while copy & bg travel independently
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        },
      });

      scrollTl
        .fromTo(
          bg,
          {scale: 1.04, yPercent: 0, filter: 'brightness(0.85)'},
          {scale: 1.2, yPercent: 18, filter: 'brightness(0.45)', ease: 'none'},
          0
        )
        .fromTo(
          product,
          {scale: 1.0, yPercent: 0},
          {scale: 1.08, yPercent: -10, ease: 'none'},
          0
        )
        .fromTo(
          copy,
          {yPercent: 0, opacity: 1},
          {yPercent: -16, opacity: 0.12, ease: 'none'},
          0
        );

      // Zero-rerender pointer depth parallax via gsap.quickTo
      if (window.matchMedia('(pointer: fine)').matches) {
        const bgX = gsap.quickTo(bg, 'x', {duration: 0.65, ease: 'power3.out'});
        const bgY = gsap.quickTo(bg, 'y', {duration: 0.65, ease: 'power3.out'});
        const stageX = gsap.quickTo(product, 'x', {duration: 0.45, ease: 'power3.out'});
        const stageY = gsap.quickTo(product, 'y', {duration: 0.45, ease: 'power3.out'});

        const onPointerMove = (e: PointerEvent) => {
          if (e.pointerType !== 'mouse') return;
          const rect = hero.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          bgX(nx * -22);
          bgY(ny * -16);
          stageX(nx * 14);
          stageY(ny * 10);
        };

        hero.addEventListener('pointermove', onPointerMove, {passive: true});
        return () => hero.removeEventListener('pointermove', onPointerMove);
      }
    },
    {scope: heroRef}
  );

  // Trigger synchronized entrance choreography once Scene 01 Curtain hands off
  useGSAP(
    () => {
      if (!introDone) return;
      const hero = heroRef.current;
      if (!hero) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const meta = hero.querySelector('.hero-meta-strip');
      const desc = hero.querySelector('.hero-desc');
      const ctas = hero.querySelectorAll('.hero-cta-item');
      const stage = productStageRef.current;

      const tl = gsap.timeline({defaults: {ease: 'expo.out'}});
      tl.from(meta, {y: 18, opacity: 0, duration: 0.7}, 0.05)
        .from(desc, {y: 22, opacity: 0, duration: 0.8}, 0.25)
        .from(ctas, {y: 20, opacity: 0, stagger: 0.08, duration: 0.75}, 0.32)
        .fromTo(
          stage,
          {clipPath: 'inset(14% 8% 14% 8% round 28px)', scale: 0.94, opacity: 0.4},
          {
            clipPath: 'inset(0% 0% 0% 0% round 24px)',
            scale: 1,
            opacity: 1,
            duration: 1.05,
            ease: 'expo.inOut',
          },
          0.08
        );
    },
    {scope: heroRef, dependencies: [introDone]}
  );

  // Directional clip-path & zoom reveal whenever featured plate switches
  useGSAP(
    () => {
      if (!hasMountedPlate.current) {
        hasMountedPlate.current = true;
        return;
      }
      const wrap = plateImageWrapRef.current;
      if (!wrap) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const img = wrap.querySelector('img');
      gsap.fromTo(
        wrap,
        {clipPath: 'inset(0% 0% 100% 0%)'},
        {clipPath: 'inset(0% 0% 0% 0%)', duration: 0.68, ease: 'expo.inOut'}
      );
      if (img) {
        gsap.fromTo(
          img,
          {scale: 1.18},
          {scale: 1.0, duration: 0.9, ease: 'expo.out'}
        );
      }
    },
    {scope: plateImageWrapRef, dependencies: [activeIndex]}
  );

  const activePlate = HERO_PLATES[activeIndex];

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-[100svh] flex flex-col justify-center overflow-hidden bg-[#0B0A09] pt-24 pb-12 sm:pb-16"
    >
      {/* Background Atmospheric Photography Layer (Scroll + Pointer Parallax) */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="absolute inset-[-4%] z-0 will-change-transform pointer-events-none"
      >
        <ResilientImage
          src={activePlate.image}
          alt=""
          loading="eager"
          className="w-full h-full object-cover object-center opacity-55 blur-[2px]"
          fallbackTitle={activePlate.label}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09] via-[#0B0A09]/70 to-[#0B0A09]/65" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0A09]/95 via-[#0B0A09]/60 to-[#0B0A09]/35" />
      </div>

      {/* Main Split Editorial & Dominant Product Experience */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy Column (moves independently on scroll) */}
          <div ref={copyLayerRef} className="lg:col-span-6 space-y-6 will-change-transform">
            <div className="hero-meta-strip flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-[#F5F2EB]/80">
              <span className="text-[#F59E0B] font-semibold">Amman, Jordan</span>
              <span aria-hidden="true">·</span>
              <span>Founded 2012</span>
              <span aria-hidden="true">·</span>
              <span>5 Amman Branches</span>
              <span aria-hidden="true">·</span>
              <span>Crafted In-House</span>
            </div>

            <SplitTextReveal
              as="h1"
              variant="mask-words"
              triggerOnScroll={false}
              ready={introDone}
              delay={0.05}
              text="Not just a burger. Crafted by hand in Amman."
              className="font-display text-4xl sm:text-5xl lg:text-[4.35rem] font-extrabold tracking-[-0.03em] leading-[0.95] text-[#F5F2EB] max-w-2xl"
            />

            <p className="hero-desc text-base sm:text-lg text-[#F5F2EB]/80 max-w-xl leading-relaxed">
              {BRAND_INFO.tagline} From our original 2012 Amman kitchen to Abdoun, 7th Circle,
              Mecca Street, Marj Al-Hamam, and 5B Mall—every patty, wing, and signature 99 sauce is
              prepared from scratch.
            </p>

            {/* Primary & Secondary Magnetic CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="hero-cta-item">
                <MagneticButton
                  type="button"
                  onClick={() => scrollToSection('menu')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-sm sm:text-base transition-colors shadow-[0_14px_32px_rgba(234,88,12,0.34)] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Explore Menu</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </MagneticButton>
              </div>

              <div className="hero-cta-item">
                <MagneticButton
                  type="button"
                  onClick={onOrderNow}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-xl border border-white/20 bg-white/10 hover:bg-white/15 backdrop-blur-md text-[#F5F2EB] font-semibold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Order Now</span>
                  <ArrowDownRight className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                </MagneticButton>
              </div>

              <a
                href={BRAND_INFO.phoneHref}
                className="hero-cta-item inline-flex items-center gap-2 px-3 py-2 text-sm font-mono-tabular text-[#F5F2EB]/85 hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0"
              >
                <PhoneCall className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                <span>{BRAND_INFO.phoneShort}</span>
              </a>
            </div>
          </div>

          {/* Right: Dominant Burger Product Showcase Stage + Plate Switcher */}
          <div className="lg:col-span-6">
            <div
              ref={productStageRef}
              data-cursor="Inspect"
              className="relative rounded-3xl overflow-hidden border border-white/20 bg-[#151311] shadow-[0_32px_80px_rgba(0,0,0,0.75)] will-change-transform"
            >
              <div
                ref={plateImageWrapRef}
                className="relative aspect-[4/3] sm:aspect-[16/12] w-full overflow-hidden bg-[#0B0A09]"
              >
                <ResilientImage
                  key={activePlate.id}
                  src={activePlate.image}
                  alt={activePlate.alt}
                  loading="eager"
                  className="w-full h-full object-cover object-center will-change-transform"
                  fallbackTitle={activePlate.label}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09]/95 via-transparent to-black/20" />

                {/* Top Readout Bar */}
                <div className="absolute top-4 inset-x-4 flex items-center justify-between text-xs font-mono-tabular">
                  <span className="px-2.5 py-1 rounded-md bg-black/55 backdrop-blur-md border border-white/15 text-[#F59E0B]">
                    <TextScramble text={`PLATE 0${activeIndex + 1} / 0${HERO_PLATES.length}`} trigger="mount" />
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-black/55 backdrop-blur-md border border-white/15 text-white">
                    <TextScramble text={activePlate.price} trigger="mount" />
                  </span>
                </div>
              </div>

              {/* Integrated Interactive Switcher Footer */}
              <div className="p-3 sm:p-4 bg-[#151311]/95 border-t border-white/10">
                <div
                  className="grid grid-cols-3 gap-2"
                  role="tablist"
                  aria-label="Featured hero burgers"
                >
                  {HERO_PLATES.map((plate, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={plate.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveIndex(idx)}
                        className={`text-left px-3 py-2.5 rounded-xl transition-all cursor-pointer min-h-[44px] border ${
                          isActive
                            ? 'bg-[#EA580C]/20 border-[#EA580C]/70 text-white'
                            : 'bg-white/[0.03] border-white/10 text-[#F5F2EB]/70 hover:text-white hover:bg-white/[0.07]'
                        }`}
                      >
                        <div className="text-xs sm:text-sm font-semibold truncate">{plate.label}</div>
                        <div className="text-[11px] font-mono-tabular text-[#F59E0B] truncate mt-0.5">
                          {plate.price}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Transition Gradient into Warm Ivory Kinetic Typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-[#0B0A09]"
      />
    </section>
  );
}
