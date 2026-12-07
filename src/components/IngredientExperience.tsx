import {useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {motion, useReducedMotion} from 'motion/react';
import {Layers} from 'lucide-react';
import {SIGNATURE_BURGERS_EXPLODED} from '../data/brandData';
import {ImageMaskReveal, MagneticButton, SplitTextReveal} from '../motion';

gsap.registerPlugin(ScrollTrigger);

type BurgerKey = keyof typeof SIGNATURE_BURGERS_EXPLODED;

export function IngredientExperience({
  onAddSignature,
}: {
  onAddSignature: (burgerId: string) => void;
}) {
  const [selectedBurger, setSelectedBurger] = useState<BurgerKey>('black-brisket');
  const [selectedLayerIdx, setSelectedLayerIdx] = useState(2);
  const [exploded, setExploded] = useState(true);
  const shouldReduceMotion = useReducedMotion();
  const stackRef = useRef<HTMLDivElement>(null);

  const burger = SIGNATURE_BURGERS_EXPLODED[selectedBurger];
  const activeLayer = burger.layers[selectedLayerIdx] ?? burger.layers[0];

  useGSAP(
    () => {
      const stack = stackRef.current;
      if (!stack) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const items = stack.querySelectorAll('.ingredient-layer-card');
      gsap.fromTo(
        items,
        {x: -28, opacity: 0.15},
        {
          x: 0,
          opacity: 1,
          stagger: 0.08,
          duration: 0.7,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: stack,
            start: 'top 82%',
            once: true,
          },
        }
      );
    },
    {scope: stackRef, dependencies: [selectedBurger]}
  );

  const handleSwitchBurger = (key: BurgerKey) => {
    setSelectedBurger(key);
    setSelectedLayerIdx(0);
  };

  return (
    <section
      id="ingredients"
      className="relative bg-[#151311] text-[#F5F2EB] py-20 sm:py-28 border-t border-white/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Burger Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/10">
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-mono-tabular text-[#F59E0B]">
              03. The Ingredient Architecture
            </div>
            <SplitTextReveal
              text="Inside every 99Grill build."
              className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight"
            />
            <p className="text-sm sm:text-base text-[#F5F2EB]/75 leading-relaxed">
              Every patty, smoked garnish, and signature sauce is prepared in-house. Inspect the
              verified build layers of our Black Brisket and Smoked Beef meals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              role="tablist"
              aria-label="Select signature burger build"
              className="inline-flex p-1 rounded-xl bg-[#0B0A09] border border-white/12"
            >
              {(
                [
                  {key: 'black-brisket', label: 'Black Brisket'},
                  {key: 'smoked-beef', label: 'Smoked Beef'},
                ] as const
              ).map((tab) => {
                const active = selectedBurger === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSwitchBurger(tab.key)}
                    className={`relative px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                      active ? 'text-white' : 'text-[#F5F2EB]/65 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="ingredient-burger-pill"
                        transition={{type: 'spring', stiffness: 320, damping: 26}}
                        className="absolute inset-0 rounded-lg bg-[#EA580C]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setExploded((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs sm:text-sm font-medium text-[#F5F2EB] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Layers className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
              <span>{exploded ? 'Stack Layers' : 'Explode Layers'}</span>
            </button>
          </div>
        </div>

        {/* Split Interactive Layer Explorer + Clipped Plate Preview */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Interactive Exploded Burger Layer Stack */}
          <div ref={stackRef} className="lg:col-span-6 space-y-2.5">
            {burger.layers.map((layer, idx) => {
              const isSelected = idx === selectedLayerIdx;
              const offset = exploded ? (idx - 2) * 8 : 0;
              return (
                <motion.button
                  key={`${selectedBurger}-${layer.id}`}
                  type="button"
                  onClick={() => setSelectedLayerIdx(idx)}
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : {
                          y: offset,
                          scale: isSelected ? 1.01 : 1,
                        }
                  }
                  transition={{type: 'spring', stiffness: 260, damping: 24}}
                  className={`ingredient-layer-card w-full text-left p-4 sm:p-5 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B0A09] border-[#EA580C] shadow-[0_14px_30px_rgba(0,0,0,0.45)]'
                      : 'bg-[#0B0A09]/55 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-2.5 h-8 rounded-full shrink-0"
                        style={{backgroundColor: layer.tone}}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-mono-tabular text-[#F59E0B]">
                          Layer {layer.order}
                        </div>
                        <h3 className="font-display text-base sm:text-lg font-bold text-[#F5F2EB] truncate">
                          {layer.name}
                        </h3>
                      </div>
                    </div>
                    <span className="text-xs font-mono-tabular text-[#F5F2EB]/55 shrink-0">
                      {isSelected ? 'Active' : 'Inspect'}
                    </span>
                  </div>

                  {isSelected && (
                    <motion.p
                      initial={shouldReduceMotion ? false : {opacity: 0, y: 4}}
                      animate={{opacity: 1, y: 0}}
                      transition={{duration: 0.2}}
                      className="mt-2.5 pl-5 text-sm text-[#F5F2EB]/75 leading-relaxed"
                    >
                      {layer.detail}
                    </motion.p>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Right: Clipped Mask Plate + Magnetic Order CTA */}
          <div className="lg:col-span-6 space-y-6">
            <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#0B0A09] shadow-2xl">
              <ImageMaskReveal
                key={selectedBurger}
                src={burger.image}
                alt={burger.title}
                fallbackTitle={burger.title}
                direction="center"
                className="aspect-[4/3] w-full"
              />
              <div className="p-5 sm:p-6 bg-[#0B0A09] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono-tabular text-[#F59E0B]">
                    Focused: Layer {activeLayer.order} · {activeLayer.name}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                    {burger.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#F5F2EB]/70 mt-1">{burger.subtitle}</p>
                </div>

                <MagneticButton
                  type="button"
                  onClick={() =>
                    onAddSignature(
                      selectedBurger === 'black-brisket' ? 'black-brisket-meal' : 'smoked-beef-meal'
                    )
                  }
                  className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Add · {burger.priceLabel}
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
