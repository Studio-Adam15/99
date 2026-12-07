import {useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {ArrowUpRight, Instagram, PhoneCall, ShoppingBag} from 'lucide-react';
import {AMMAN_BRANCHES, ASSETS, BRAND_INFO} from '../data/brandData';
import {MagneticButton, ParallaxImage, ScrollReveal, SplitTextReveal} from '../motion';
import {navigateTo} from '../lib/router';
import {scrollToSection} from './SmoothScrollProvider';

gsap.registerPlugin(ScrollTrigger);

/**
 * SCENE 07 — CINEMATIC FINAL SECTION
 * - Monumental animated 99GRILL brand wordmark driven by ScrollTrigger
 * - Dramatic Parallax food photography showcase backdrop
 * - Magnetic CTA triggers & live Amman location/contact footer
 */
export function FinalCtaFooter({onOpenOrder}: {onOpenOrder: () => void}) {
  const footerRef = useRef<HTMLElement>(null);
  const giantMarkRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const footer = footerRef.current;
      const giantMark = giantMarkRef.current;
      if (!footer || !giantMark) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.fromTo(
        giantMark,
        {yPercent: 24, scale: 0.9, opacity: 0.35},
        {
          yPercent: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: giantMark,
            start: 'top 95%',
            end: 'top 45%',
            scrub: 0.7,
          },
        }
      );
    },
    {scope: footerRef}
  );

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="relative bg-[#0B0A09] text-[#F5F2EB] border-t border-white/10 overflow-hidden"
    >
      {/* Section 08 — Dramatic Food Photography Final CTA Stage */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-14 sm:pt-28 sm:pb-20">
        <div className="relative rounded-3xl border border-white/15 overflow-hidden bg-[#151311] shadow-[0_32px_80px_rgba(0,0,0,0.65)]">
          {/* Parallax Food Backdrop */}
          <div aria-hidden="true" className="absolute inset-0 z-0 opacity-45">
            <ParallaxImage
              src={ASSETS.blackBrisket}
              alt="99Grill Black Brisket and Smoked Beef showcase"
              speedY={12}
              baseScale={1.22}
              endScale={1.08}
              className="w-full h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0A09] via-[#0B0A09]/85 to-[#0B0A09]/55" />
          </div>

          <div className="relative z-10 p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="space-y-4 max-w-2xl">
              <div className="text-xs font-mono-tabular text-[#F59E0B]">
                08. Order Direct or Dine In
              </div>
              <SplitTextReveal
                text={BRAND_INFO.tagline}
                variant="rotate-chars"
                className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.02]"
              />
              <p className="text-sm sm:text-base text-[#F5F2EB]/80 leading-relaxed max-w-xl">
                Call our unified Jordan kitchen line directly or order delivery across Amman via
                Talabat and Careem Food.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <MagneticButton
                type="button"
                onClick={onOpenOrder}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 min-h-[52px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-base transition-colors cursor-pointer whitespace-nowrap shadow-[0_14px_32px_rgba(234,88,12,0.35)]"
              >
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                <span>Review Order Bag</span>
              </MagneticButton>

              <a
                href={BRAND_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 min-h-[52px] rounded-xl border border-white/25 bg-black/50 backdrop-blur-md hover:bg-white/15 text-[#F5F2EB] font-mono-tabular font-semibold text-base transition-colors whitespace-nowrap"
              >
                <PhoneCall className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                <span>{BRAND_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Monumental Kinetic Brand Wordmark */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-10 overflow-hidden">
        <div
          ref={giantMarkRef}
          className="font-display text-[clamp(4.25rem,17vw,14rem)] font-extrabold tracking-[-0.045em] leading-[0.86] text-center select-none text-[#F5F2EB] will-change-transform"
        >
          99<span className="text-[#EA580C]">GRILL</span>
        </div>
      </div>

      {/* 4-Column Utility & Amman Branches Directory */}
      <div className="border-t border-white/10 bg-[#070605]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] sm:pt-16 sm:pb-24">
          <ScrollReveal
            preset="rise"
            selector=".footer-col"
            stagger={0.08}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10"
          >
            <div className="footer-col space-y-3">
              <div className="font-display text-2xl font-extrabold tracking-tight">
                99<span className="text-[#EA580C]">GRILL</span> JORDAN
              </div>
              <p className="text-sm text-[#F5F2EB]/65 leading-relaxed">
                Handcrafted gourmet burgers, chicken wings, and signature sauces founded in Amman,
                Jordan in 2012.
              </p>
            </div>

            <div className="footer-col space-y-3">
              <div className="text-xs font-mono-tabular text-[#F59E0B]">Explore</div>
              <ul className="space-y-2 text-sm text-[#F5F2EB]/75">
                {[
                  {id: 'story', label: 'The Amman Story'},
                  {id: 'signature', label: 'Pinned Burger Story'},
                  {id: 'ingredients', label: 'Ingredient Architecture'},
                  {id: 'menu', label: 'Full Menu', route: '/menu'},
                  {id: 'gallery', label: 'Horizontal Gallery'},
                ].map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.route || `#${link.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        if (link.route) {
                          navigateTo(link.route);
                        } else {
                          scrollToSection(link.id);
                        }
                      }}
                      className="hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col space-y-3">
              <div className="text-xs font-mono-tabular text-[#F59E0B]">Amman Branches</div>
              <ul className="space-y-2 text-sm text-[#F5F2EB]/75">
                {AMMAN_BRANCHES.map((b) => (
                  <li key={b.id}>
                    <a
                      href="#branches"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection('branches');
                      }}
                      className="hover:text-white transition-colors"
                    >
                      {b.name} · {b.area}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col space-y-3">
              <div className="text-xs font-mono-tabular text-[#F59E0B]">Connect &amp; Delivery</div>
              <ul className="space-y-2 text-sm text-[#F5F2EB]/75">
                <li>
                  <a href={BRAND_INFO.phoneHref} className="hover:text-white font-mono-tabular">
                    {BRAND_INFO.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${BRAND_INFO.email}`} className="hover:text-white">
                    {BRAND_INFO.email}
                  </a>
                </li>
                <li>
                  <a
                    href={BRAND_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white"
                  >
                    <Instagram className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                    <span>Instagram ({BRAND_INFO.instagramHandle})</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={BRAND_INFO.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white"
                  >
                    <span>Facebook (99Grill Jordan)</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={BRAND_INFO.talabatUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white"
                  >
                    <span>Order on Talabat Jordan</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </ScrollReveal>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F5F2EB]/50">
            <div>
              © {new Date().getFullYear()} {BRAND_INFO.legalName}. Amman, Jordan.
            </div>
            <div>
              Map features powered by Google Maps Platform (subject to Google Maps End User Terms).
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
