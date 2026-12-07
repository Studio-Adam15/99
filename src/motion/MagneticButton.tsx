import React, {useRef} from 'react';
import gsap from 'gsap';
import {useGSAP} from '@gsap/react';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

/**
 * GSAP quickTo magnetic button attraction with smooth elastic reset.
 * Strictly avoids React state updates on pointer movement.
 */
export function MagneticButton({
  children,
  strength = 0.28,
  className = '',
  ...props
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);

  useGSAP(
    () => {
      const btn = btnRef.current;
      if (!btn) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (!window.matchMedia('(pointer: fine)').matches) return;

      const xTo = gsap.quickTo(btn, 'x', {duration: 0.35, ease: 'power3.out'});
      const yTo = gsap.quickTo(btn, 'y', {duration: 0.35, ease: 'power3.out'});

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        const rect = btn.getBoundingClientRect();
        xTo((e.clientX - (rect.left + rect.width / 2)) * strength);
        yTo((e.clientY - (rect.top + rect.height / 2)) * strength);
      };

      const onLeave = () => {
        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.55,
          ease: 'elastic.out(1, 0.4)',
          overwrite: 'auto',
        });
      };

      const onDown = () => {
        gsap.to(btn, {scale: 0.97, duration: 0.12, ease: 'power2.out'});
      };

      const onUp = () => {
        gsap.to(btn, {scale: 1, duration: 0.2, ease: 'back.out(2)'});
      };

      btn.addEventListener('pointermove', onMove, {passive: true});
      btn.addEventListener('pointerleave', onLeave);
      btn.addEventListener('pointerdown', onDown);
      btn.addEventListener('pointerup', onUp);

      return () => {
        btn.removeEventListener('pointermove', onMove);
        btn.removeEventListener('pointerleave', onLeave);
        btn.removeEventListener('pointerdown', onDown);
        btn.removeEventListener('pointerup', onUp);
      };
    },
    {scope: btnRef, dependencies: [strength]}
  );

  return (
    <button ref={btnRef} className={`will-change-transform ${className}`} {...props}>
      {children}
    </button>
  );
}
