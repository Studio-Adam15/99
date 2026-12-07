import React, {useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

interface PinnedStorySectionProps {
  id?: string;
  children: React.ReactNode;
  scrollDistance?: number;
  scrub?: number | boolean;
  onProgress?: (progress: number) => void;
  onTimelineSetup?: (tl: gsap.core.Timeline, container: HTMLElement) => void;
  className?: string;
}

export function PinnedStorySection({
  id,
  children,
  scrollDistance = 2200,
  scrub = 0.75,
  onProgress,
  onTimelineSetup,
  className = '',
}: PinnedStorySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  useGSAP(
    () => {
      const container = sectionRef.current;
      if (!container) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: `+=${scrollDistance}`,
            pin: true,
            scrub,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              onProgressRef.current?.(self.progress);
            },
          },
        });

        onTimelineSetup?.(tl, container);
      });

      return () => mm.revert();
    },
    {scope: sectionRef, dependencies: [scrollDistance, scrub]}
  );

  return (
    <section id={id} ref={sectionRef} className={className}>
      {children}
    </section>
  );
}
