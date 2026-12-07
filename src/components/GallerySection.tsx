import {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {ChevronLeft, ChevronRight, X} from 'lucide-react';
import {GALLERY_PLATES} from '../data/brandData';
import {HorizontalScrollGallery, ResilientImage, SplitTextReveal} from '../motion';

/**
 * SCENE 06 — HORIZONTAL FOOD GALLERY
 * - Controlled by vertical scroll via GSAP ScrollTrigger pinned horizontal track
 * - Variable exhibition card sizing (landscape & portrait frames) + velocity skew
 * - Staggered typographic captions + synced progress indicator
 * - Touch swipe horizontal snap alternative on mobile (< 768px)
 * - Keyboard-accessible full-screen Lightbox
 */
export function GallerySection() {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const indexCounterRef = useRef<HTMLSpanElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % GALLERY_PLATES.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + GALLERY_PLATES.length) % GALLERY_PLATES.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx]);

  const handleHorizontalProgress = (progress: number) => {
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${progress})`;
    }
    if (indexCounterRef.current) {
      const idx = Math.min(
        GALLERY_PLATES.length,
        Math.max(1, Math.round(progress * (GALLERY_PLATES.length - 1)) + 1)
      );
      indexCounterRef.current.textContent = `0${idx} / 0${GALLERY_PLATES.length}`;
    }
  };

  const activePlate = lightboxIdx !== null ? GALLERY_PLATES[lightboxIdx] : null;

  const headerContent = (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-white/10 pt-8 md:pt-0 md:border-t-0">
      <div className="space-y-2.5">
        <div className="text-xs font-mono-tabular text-[#F59E0B]">
          05. Horizontal Kitchen Gallery
        </div>
        <SplitTextReveal
          text="Fresh off the flat-top."
          variant="rotate-chars"
          className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight"
        />
      </div>

      <div className="flex flex-col sm:items-end gap-2">
        <p className="text-xs sm:text-sm text-[#F5F2EB]/65 max-w-xs sm:text-right">
          Scroll down to glide through every signature plate, or click any frame for full-screen.
        </p>
        <div className="hidden md:flex items-center gap-3">
          <div className="w-36 h-[2px] bg-white/15 rounded-full overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#EA580C]"
              style={{transform: 'scaleX(0)'}}
            />
          </div>
          <span ref={indexCounterRef} className="font-mono-tabular text-xs text-[#F59E0B]">
            01 / 0{GALLERY_PLATES.length}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <HorizontalScrollGallery header={headerContent} onProgress={handleHorizontalProgress}>
        {GALLERY_PLATES.map((plate, idx) => {
          const isWide = idx % 2 === 0;
          return (
            <div
              key={plate.id}
              className={`h-gallery-card snap-center shrink-0 will-change-transform ${
                isWide
                  ? 'w-[82vw] sm:w-[440px] lg:w-[540px]'
                  : 'w-[74vw] sm:w-[330px] lg:w-[370px]'
              }`}
            >
              <button
                type="button"
                data-cursor="Inspect"
                onClick={() => setLightboxIdx(idx)}
                className="group w-full text-left rounded-2xl overflow-hidden border border-white/15 bg-[#151311] hover:border-[#EA580C]/70 transition-colors cursor-pointer block shadow-[0_24px_50px_rgba(0,0,0,0.45)]"
              >
                <div
                  className={`w-full overflow-hidden relative ${
                    isWide ? 'aspect-[16/10]' : 'aspect-[4/4.6]'
                  }`}
                >
                  <ResilientImage
                    src={plate.image}
                    alt={plate.title}
                    fallbackTitle={plate.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09]/80 via-transparent to-transparent" />
                  <span className="absolute top-3.5 left-3.5 font-mono-tabular text-xs px-2.5 py-1 rounded-md bg-black/55 backdrop-blur-md border border-white/15 text-[#F59E0B]">
                    0{idx + 1}
                  </span>
                </div>

                <div className="p-4 sm:p-5 flex items-baseline justify-between gap-3 border-t border-white/10">
                  <div className="min-w-0">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#F5F2EB] truncate group-hover:text-[#F59E0B] transition-colors">
                      {plate.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#F5F2EB]/65 truncate mt-0.5">
                      {plate.subtitle}
                    </p>
                  </div>
                  <span className="font-mono-tabular text-xs text-[#F5F2EB]/45 shrink-0 uppercase">
                    Open
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </HorizontalScrollGallery>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activePlate && lightboxIdx !== null && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[80] bg-black/88 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={activePlate.title}
              initial={shouldReduceMotion ? {opacity: 1} : {scale: 0.95, opacity: 0}}
              animate={{scale: 1, opacity: 1}}
              exit={shouldReduceMotion ? {opacity: 0} : {scale: 0.95, opacity: 0}}
              transition={{duration: 0.22}}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-[#151311] border border-white/15 shadow-2xl"
            >
              <div className="relative aspect-[16/10] w-full bg-[#0B0A09]">
                <ResilientImage
                  src={activePlate.image}
                  alt={activePlate.title}
                  fallbackTitle={activePlate.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 sm:p-6 flex items-center justify-between gap-4 border-t border-white/10">
                <div>
                  <div className="text-xs font-mono-tabular text-[#F59E0B]">
                    Plate 0{lightboxIdx + 1} / 0{GALLERY_PLATES.length}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                    {activePlate.title}
                  </h3>
                  <p className="text-sm text-[#F5F2EB]/70">{activePlate.subtitle}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label="Previous plate"
                    onClick={() =>
                      setLightboxIdx(
                        (lightboxIdx - 1 + GALLERY_PLATES.length) % GALLERY_PLATES.length
                      )
                    }
                    className="w-11 h-11 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next plate"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % GALLERY_PLATES.length)}
                    className="w-11 h-11 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Close gallery lightbox"
                    onClick={() => setLightboxIdx(null)}
                    className="w-11 h-11 rounded-xl border border-white/15 bg-white/5 hover:bg-[#EA580C] flex items-center justify-center text-white cursor-pointer transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
