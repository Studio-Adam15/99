import React, {useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

interface ScrollZoomProps {
  children: React.ReactNode;
  fromScale?: number;
  toScale?: number;
  fromClip?: string;
  toClip?: string;
  start?: string;
  end?: string;
  className?: string;
}

export function ScrollZoom({
  children,
  fromScale = 0.88,
  toScale = 1.04,
  fromClip = 'inset(8% 6% 8% 6% round 28px)',
  toClip = 'inset(0% 0% 0% 0% round 16px)',
  start = 'top 88%',
  end = 'bottom 25%',
  className = '',
}: ScrollZoomProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const wrap = wrapRef.current;
      const inner = innerRef.current;
      if (!wrap || !inner) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrap,
          start,
          end,
          scrub: 0.7,
        },
      });

      tl.fromTo(
        wrap,
        {clipPath: fromClip},
        {clipPath: toClip, ease: 'none'},
        0
      ).fromTo(
        inner,
        {scale: fromScale},
        {scale: toScale, ease: 'none'},
        0
      );
    },
    {scope: wrapRef, dependencies: [fromScale, toScale, fromClip, toClip, start, end]}
  );

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`}>
      <div ref={innerRef} className="w-full h-full will-change-transform">
        {children}
      </div>
    </div>
  );
}
