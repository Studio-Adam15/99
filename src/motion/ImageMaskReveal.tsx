import {useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {ResilientImage} from './MotionSystem';

gsap.registerPlugin(ScrollTrigger);

export type MaskDirection = 'bottom' | 'left' | 'right' | 'center';

interface ImageMaskRevealProps {
  src?: string;
  alt: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
  direction?: MaskDirection;
  scrub?: boolean | number;
  start?: string;
  duration?: number;
  className?: string;
  imgClassName?: string;
}

export function ImageMaskReveal({
  src,
  alt,
  fallbackTitle,
  loading = 'lazy',
  direction = 'bottom',
  scrub = false,
  start = 'top 86%',
  duration = 1.05,
  className = '',
  imgClassName = '',
}: ImageMaskRevealProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const wrap = wrapRef.current;
      const imgWrap = imgWrapRef.current;
      if (!wrap || !imgWrap) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const clipStart: Record<MaskDirection, string> = {
        bottom: 'inset(100% 0% 0% 0%)',
        left: 'inset(0% 100% 0% 0%)',
        right: 'inset(0% 0% 0% 100%)',
        center: 'inset(18% 14% 18% 14% round 24px)',
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrap,
          start,
          end: scrub ? 'top 25%' : undefined,
          scrub: scrub || false,
          once: !scrub,
        },
      });

      tl.fromTo(
        wrap,
        {clipPath: clipStart[direction]},
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          duration,
          ease: scrub ? 'none' : 'expo.inOut',
        },
        0
      ).fromTo(
        imgWrap,
        {scale: 1.18},
        {
          scale: 1.0,
          duration: duration * 1.15,
          ease: scrub ? 'none' : 'expo.out',
        },
        0
      );
    },
    {scope: wrapRef, dependencies: [direction, scrub, start, duration]}
  );

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`}>
      <div ref={imgWrapRef} className="w-full h-full will-change-transform">
        <ResilientImage
          src={src}
          alt={alt}
          loading={loading}
          fallbackTitle={fallbackTitle}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      </div>
    </div>
  );
}
