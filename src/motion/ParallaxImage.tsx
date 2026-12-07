import {useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {ResilientImage} from './MotionSystem';

gsap.registerPlugin(ScrollTrigger);

interface ParallaxImageProps {
  src?: string;
  alt: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
  speedY?: number;
  baseScale?: number;
  endScale?: number;
  className?: string;
  imgClassName?: string;
}

export function ParallaxImage({
  src,
  alt,
  fallbackTitle,
  loading = 'lazy',
  speedY = 14,
  baseScale = 1.2,
  endScale = 1.12,
  className = '',
  imgClassName = '',
}: ParallaxImageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const wrap = wrapRef.current;
      const media = mediaRef.current;
      if (!wrap || !media) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.fromTo(
        media,
        {yPercent: -speedY, scale: baseScale},
        {
          yPercent: speedY,
          scale: endScale,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    },
    {scope: wrapRef, dependencies: [speedY, baseScale, endScale]}
  );

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`}>
      <div ref={mediaRef} className="w-full h-full will-change-transform">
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
