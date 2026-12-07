import {useEffect} from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({children}: {children: React.ReactNode}) {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });

    (window as Window & {__lenis?: Lenis}).__lenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    const onLoadRefresh = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener('load', onLoadRefresh);

    // Ensure ScrollTrigger recalculates pin heights once fonts/assets settle
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 800);

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener('load', onLoadRefresh);
      gsap.ticker.remove(update);
      lenis.destroy();
      delete (window as Window & {__lenis?: Lenis}).__lenis;
    };
  }, []);

  return <>{children}</>;
}

export function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const lenis = (window as Window & {__lenis?: Lenis}).__lenis;
  if (lenis) {
    lenis.scrollTo(target, {offset: -72, duration: 1.0});
  } else {
    target.scrollIntoView({behavior: 'smooth', block: 'start'});
  }
}
