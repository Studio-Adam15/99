import {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {Instagram, Menu, ShoppingBag, X} from 'lucide-react';
import {BRAND_INFO} from '../data/brandData';
import {MagneticButton} from '../motion';
import {navigateTo} from '../lib/router';
import {scrollToSection} from './SmoothScrollProvider';

gsap.registerPlugin(ScrollTrigger);

interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  route?: string;
}

const NAV_LINKS: NavLinkItem[] = [
  {id: 'signature', label: 'Promotions', href: '/#signature'},
  {id: 'full-menu', label: 'Menu', href: '/menu', route: '/menu'},
  {id: 'story', label: 'About', href: '/#story'},
  {id: 'branches', label: 'Branches', href: '/#branches'},
  {id: 'contact', label: 'Contact', href: '/#contact'},
];

export function Navbar({
  pathname,
  cartCount,
  onOpenCart,
  logoUrl,
}: {
  pathname: string;
  cartCount: number;
  onOpenCart: () => void;
  logoUrl?: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>(pathname === '/menu' ? 'full-menu' : 'hero');
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (pathname === '/menu') {
      setActiveId('full-menu');
    } else {
      setActiveId('hero');
    }
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useGSAP(() => {
    if (pathname !== '/') return;
    const triggers: ScrollTrigger[] = [];
    NAV_LINKS.forEach((link) => {
      if (link.route) return;
      const target = document.getElementById(link.id);
      if (!target) return;
      triggers.push(
        ScrollTrigger.create({
          trigger: target,
          start: 'top 42%',
          end: 'bottom 42%',
          onEnter: () => setActiveId(link.id),
          onEnterBack: () => setActiveId(link.id),
        })
      );
    });

    const hero = document.getElementById('hero');
    if (hero) {
      triggers.push(
        ScrollTrigger.create({
          trigger: hero,
          start: 'top 20%',
          end: 'bottom 50%',
          onEnter: () => setActiveId('hero'),
          onEnterBack: () => setActiveId('hero'),
        })
      );
    }

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleNav = (item: NavLinkItem) => {
    setMobileOpen(false);
    if (item.route) {
      navigateTo(item.route);
      return;
    }
    if (pathname !== '/') {
      navigateTo('/');
      window.setTimeout(() => scrollToSection(item.id), 120);
      return;
    }
    scrollToSection(item.id);
  };

  const handleBrandClick = () => {
    setMobileOpen(false);
    if (pathname !== '/') {
      navigateTo('/');
      return;
    }
    scrollToSection('hero');
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled || pathname !== '/'
            ? 'bg-[#0B0A09]/92 backdrop-blur-xl border-b border-white/12 shadow-[0_12px_32px_rgba(0,0,0,0.4)]'
            : 'bg-gradient-to-b from-[#0B0A09]/85 to-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-2 sm:gap-6 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleBrandClick();
            }}
            className="inline-flex items-center gap-2 font-display text-lg sm:text-xl md:text-2xl font-extrabold tracking-tight text-[#F5F2EB] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C]"
          >
            {logoUrl ? (
              <img
                src={logoUrl}
                alt="99GRILL Logo"
                referrerPolicy="no-referrer"
                className="h-7 sm:h-8 w-auto object-contain"
              />
            ) : (
              <>
                99<span className="text-[#DC2626]">GRILL</span>
              </>
            )}
          </a>

          {/* Zone 2: Concise single-line editorial nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#F5F2EB]/75"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                item.route ? pathname === item.route : pathname === '/' && activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item);
                  }}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C] ${
                    isActive ? 'text-white' : 'hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 bottom-0 h-[2px] bg-gradient-to-r from-[#DC2626] to-[#EA580C] transition-all duration-300 ${
                      isActive ? 'w-full opacity-100' : 'w-0 opacity-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Subtle Social Link + Order Bag Action + Mobile Trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <a
              href={BRAND_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="99GRILL Jordan on Instagram"
              className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/12 bg-white/[0.04] hover:border-[#EA580C]/60 hover:bg-white/[0.08] text-[#F5F2EB]/80 hover:text-white transition-colors"
            >
              <Instagram className="w-4 h-4" aria-hidden="true" />
            </a>

            <MagneticButton
              type="button"
              onClick={onOpenCart}
              aria-label={`Open order bag (${cartCount} items)`}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-[42px] rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white shadow-[0_8px_22px_rgba(220,38,38,0.28)]"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
              <span>Order Bag</span>
              <span className="font-mono-tabular inline-flex items-center justify-center min-w-[1.2rem] h-5 px-1 rounded bg-black/25 text-[11px] sm:text-xs">
                {cartCount}
              </span>
            </MagneticButton>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-lg border border-white/15 bg-white/5 text-[#F5F2EB] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{opacity: 0, y: -12}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -12}}
            transition={{duration: 0.24, ease: [0.22, 1, 0.36, 1]}}
            className="fixed inset-0 z-40 bg-[#0B0A09]/98 backdrop-blur-2xl pt-24 px-6 pb-24 flex flex-col justify-between md:hidden overflow-y-auto"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
              {NAV_LINKS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item)}
                  className="flex items-center justify-between py-4 border-b border-white/10 text-left font-display text-2xl font-bold text-[#F5F2EB] hover:text-[#EA580C] transition-colors min-h-[52px]"
                >
                  <span>{item.label}</span>
                  <span className="font-mono-tabular text-xs text-[#F5F2EB]/50">
                    0{idx + 1}
                  </span>
                </button>
              ))}
            </nav>

            <div className="space-y-3 border-t border-white/10 pt-6 text-sm text-[#F5F2EB]/75">
              <p className="font-medium text-[#F5F2EB]">{BRAND_INFO.tagline}</p>
              <a
                href={BRAND_INFO.phoneHref}
                className="inline-flex items-center justify-center w-full py-3.5 rounded-lg bg-[#EA580C] text-white font-semibold min-h-[44px]"
              >
                Call Unified Line · {BRAND_INFO.phoneDisplay}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
