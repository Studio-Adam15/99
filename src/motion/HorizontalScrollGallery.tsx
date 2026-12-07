import React, {useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

interface HorizontalScrollGalleryProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  onProgress?: (progress: number) => void;
  className?: string;
}

/**
 * Desktop: Pins section via ScrollTrigger and translates inner track horizontally,
 * adding scroll-velocity skewX via gsap.utils.clamp.
 * Mobile (<768px): Falls back cleanly to native touch horizontal scroll snap.
 */
export function HorizontalScrollGallery({
  children,
  header,
  onProgress,
  className = '',
}: HorizontalScrollGalleryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        const cards = track.querySelectorAll('.h-gallery-card');
        const skewSet = gsap.quickTo(cards, 'skewX', {duration: 0.25, ease: 'power3.out'});
        const clampSkew = gsap.utils.clamp(-7, 7);

        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - window.innerWidth + 96);

        gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.max(900, getScrollDistance() * 1.05)}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              onProgressRef.current?.(self.progress);
              const v = self.getVelocity();
              skewSet(clampSkew(v / -280));
            },
          },
        });
      });

      return () => mm.revert();
    },
    {scope: sectionRef}
  );

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className={`relative bg-[#0B0A09] text-[#F5F2EB] py-16 md:py-0 md:min-h-[100svh] flex flex-col justify-center overflow-hidden ${className}`}
    >
      {header && <div className="w-full">{header}</div>}

      <div className="w-full overflow-x-auto md:overflow-hidden snap-x snap-mandatory md:snap-none no-scrollbar">
        <div
          ref={trackRef}
          className="flex items-end gap-5 sm:gap-7 px-4 sm:px-6 lg:px-12 py-4 w-max will-change-transform"
        >
          {children}
        </div>
      </div>
    </section>
  );
}
