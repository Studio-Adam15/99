import {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {ExternalLink, MessageCircle, PhoneCall, ShoppingBag, X} from 'lucide-react';
import type {RestaurantSettings} from '../../shared/menuTypes';
import {isSafeActionUrl} from '../../shared/menuTypes';

export function FloatingOrderPill({
  settings,
  cartCount,
  onOpenBag,
}: {
  settings: RestaurantSettings;
  cartCount: number;
  onOpenBag: () => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDocClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDocClick);
    };
  }, []);

  const safeOrderUrl = isSafeActionUrl(settings.orderingUrl)
    ? settings.orderingUrl
    : 'https://www.talabat.com/jordan/99-grill';
  const safeWhatsappUrl = isSafeActionUrl(settings.whatsappUrl)
    ? settings.whatsappUrl
    : 'https://wa.me/962797299950';
  const safePhoneHref = isSafeActionUrl(settings.phoneHref)
    ? settings.phoneHref
    : 'tel:+962797299950';

  return (
    <div
      ref={containerRef}
      style={{bottom: 'calc(0.85rem + env(safe-area-inset-bottom, 0px))'}}
      className="fixed left-1/2 -translate-x-1/2 z-[65] flex flex-col items-center pointer-events-none max-w-[calc(100vw-2rem)]"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            initial={shouldReduceMotion ? {opacity: 0} : {opacity: 0, y: 8, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={shouldReduceMotion ? {opacity: 0} : {opacity: 0, y: 8, scale: 0.96}}
            transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
            role="menu"
            aria-label="99Grill Order Channels"
            className="pointer-events-auto mb-2.5 w-64 rounded-2xl bg-[#151311]/95 backdrop-blur-xl border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.65)] p-2 space-y-1 text-[#F5F2EB]"
          >
            <div className="px-3 py-1.5 flex items-center justify-between border-b border-white/10">
              <span className="font-mono-tabular text-[11px] text-[#EA580C] uppercase tracking-wider">
                Order Direct
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close order menu"
                className="p-1 text-[#F5F2EB]/60 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {safeOrderUrl && (
              <a
                href={safeOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl hover:bg-white/10 text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>Order Online</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
              </a>
            )}

            {safeWhatsappUrl && (
              <a
                href={safeWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl hover:bg-white/10 text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>WhatsApp Order</span>
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              </a>
            )}

            <a
              href={safePhoneHref}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl hover:bg-white/10 text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>Call {settings.phoneDisplay}</span>
              <PhoneCall className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenBag();
              }}
              className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#DC2626]/18 hover:bg-[#DC2626]/28 text-xs sm:text-sm font-semibold text-[#F5F2EB] transition-colors cursor-pointer"
            >
              <span>Order Bag Summary</span>
              <span className="font-mono-tabular text-xs text-[#EA580C]">{cartCount}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Order Now from 99Grill"
        className="pointer-events-auto inline-flex items-center gap-2 h-11 min-h-[44px] px-4 sm:px-5 rounded-full bg-gradient-to-r from-[#DC2626] to-[#EA580C] hover:from-[#B91C1C] hover:to-[#C2410C] text-white font-display text-xs sm:text-sm font-bold tracking-wider uppercase shadow-[0_12px_28px_rgba(220,38,38,0.35),0_10px_24px_rgba(0,0,0,0.6)] border border-white/25 transition-all duration-150 active:scale-95 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{settings.primaryOrderLabelEn || 'ORDER NOW'}</span>
        {cartCount > 0 && (
          <span className="font-mono-tabular inline-flex items-center justify-center min-w-[1.2rem] h-5 px-1.5 rounded-full bg-black/35 text-[11px]">
            {cartCount}
          </span>
        )}
      </button>
    </div>
  );
}
