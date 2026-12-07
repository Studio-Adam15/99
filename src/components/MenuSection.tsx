import {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import gsap from 'gsap';
import {Flip} from 'gsap/Flip';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {ArrowUpRight, Plus, Search, X} from 'lucide-react';
import {MENU_ITEMS, MenuCategory, MenuItem} from '../data/brandData';
import {ResilientImage, SplitTextReveal, TextScramble} from '../motion';
import {navigateTo} from '../lib/router';

gsap.registerPlugin(Flip, ScrollTrigger);

const CATEGORIES: MenuCategory[] = [
  'All',
  'Beef Burgers',
  'Chicken',
  'Croissant & Specials',
  'Sides & Kids',
];

/**
 * SCENE 05 — INTERACTIVE MENU
 * - GSAP Flip category choreography (Flip.getState -> filter -> Flip.from + ScrollTrigger.refresh)
 * - Scroll-based staggered clip-path & depth entrance (ScrollTrigger)
 * - Large 4:3 food photography with smooth hover image transformation
 * - TextScramble verified JOD price readouts & interactive product detail modal
 */
export function MenuSection({
  onAddToCart,
}: {
  onAddToCart: (item: MenuItem) => void;
}) {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('All');
  const [query, setQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const gridRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const catMatch = activeCategory === 'All' || item.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.ingredients.some((ing) => ing.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, query]);

  const captureFlipState = () => {
    if (!gridRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = gridRef.current.querySelectorAll('.menu-flip-card');
    if (cards.length > 0) {
      flipStateRef.current = Flip.getState(cards);
    }
  };

  const handleCategorySelect = (category: MenuCategory) => {
    if (category === activeCategory) return;
    captureFlipState();
    setActiveCategory(category);
  };

  const handleQueryChange = (val: string) => {
    captureFlipState();
    setQuery(val);
  };

  // Run GSAP Flip transition right after React updates filtered grid
  useLayoutEffect(() => {
    if (!flipStateRef.current) {
      ScrollTrigger.refresh();
      return;
    }
    const state = flipStateRef.current;
    flipStateRef.current = null;

    Flip.from(state, {
      duration: 0.55,
      ease: 'power3.inOut',
      stagger: 0.03,
      absolute: false,
      scale: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          {opacity: 0, scale: 0.92, y: 18},
          {opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'expo.out'}
        ),
      onLeave: (elements) =>
        gsap.to(elements, {opacity: 0, scale: 0.92, duration: 0.25}),
      onComplete: () => {
        ScrollTrigger.refresh();
      },
    });
  }, [filteredItems]);

  // Initial scroll-triggered directional clip-path entrance
  useGSAP(
    () => {
      const grid = gridRef.current;
      if (!grid) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const mediaBoxes = grid.querySelectorAll('.menu-media-clip');
      gsap.fromTo(
        mediaBoxes,
        {clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08},
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 0.85,
          stagger: 0.06,
          ease: 'expo.inOut',
          clearProps: 'clipPath,transform',
          scrollTrigger: {
            trigger: grid,
            start: 'top 84%',
            once: true,
          },
        }
      );
    },
    {scope: gridRef}
  );

  const handleAdd = (item: MenuItem) => {
    onAddToCart(item);
    setJustAddedId(item.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === item.id ? null : curr));
    }, 1200);
  };

  return (
    <section
      id="menu"
      className="relative bg-[#F5F2EB] text-[#1C1917] py-20 sm:py-28 border-t border-black/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#1C1917]/15">
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-mono-tabular text-[#C2410C] font-semibold">
              04. The Amman Menu
            </div>
            <SplitTextReveal
              text="Verified classics, chicken, and specials."
              variant="mask-words"
              className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-[#1C1917]"
            />
            <p className="text-sm sm:text-base text-[#1C1917]/75 leading-relaxed">
              Menu items and Jordanian Dinar (JOD) meal pricing verified from 99Grill Amman portals.
              Items marked Branch Pricing vary slightly between dine-in and delivery zones.
            </p>
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-[#1C1917]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search burgers, brisket, sauces..."
              aria-label="Search 99Grill menu items"
              className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl bg-[#EDE8DD] border border-[#1C1917]/15 text-sm text-[#1C1917] placeholder:text-[#1C1917]/50 focus:outline-none focus:border-[#C2410C]"
            />
          </div>
        </div>

        {/* Segmented Filter Tabs */}
        <div className="mt-6 flex items-center justify-between gap-4 flex-wrap">
          <div
            role="tablist"
            aria-label="Filter menu by category"
            className="flex items-center gap-1.5 p-1.5 rounded-xl bg-[#EDE8DD] border border-[#1C1917]/10 overflow-x-auto max-w-full"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategorySelect(category)}
                  className={`relative px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                    isActive ? 'text-white' : 'text-[#1C1917]/70 hover:text-[#1C1917]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-menu-tab"
                      transition={{type: 'spring', stiffness: 320, damping: 26}}
                      className="absolute inset-0 rounded-lg bg-[#1C1917]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            <div className="text-xs font-mono-tabular text-[#1C1917]/65">
              Showing {filteredItems.length} of {MENU_ITEMS.length} items
            </div>
            <a
              href="/menu"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/menu');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1C1917] hover:bg-[#EA580C] text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <span>Full Menu &amp; All Prices</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Product Grid with GSAP Flip */}
        {filteredItems.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-[#1C1917]/15 bg-[#EDE8DD]/60 p-12 text-center space-y-3">
            <p className="font-display text-xl font-bold text-[#1C1917]">
              No menu items match &ldquo;{query}&rdquo;
            </p>
            <p className="text-sm text-[#1C1917]/70">
              Try clearing your filter or searching for Smoked Beef, Brisket, Shelby, or Wings.
            </p>
            <button
              type="button"
              onClick={() => {
                captureFlipState();
                setQuery('');
                setActiveCategory('All');
              }}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#1C1917] text-white text-sm font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
          >
            {filteredItems.map((item) => {
              const added = justAddedId === item.id;
              return (
                <article
                  key={item.id}
                  data-flip-id={item.id}
                  className="menu-flip-card group flex flex-col rounded-2xl bg-[#EDE8DD]/80 border border-[#1C1917]/12 overflow-hidden transition-colors duration-300 hover:border-[#C2410C]/45 hover:shadow-[0_22px_44px_rgba(28,25,23,0.12)]"
                >
                  {/* 4:3 Uniform Media Frame with Hover Transformation */}
                  <button
                    type="button"
                    data-cursor="Inspect"
                    onClick={() => setSelectedItem(item)}
                    className="menu-media-clip relative aspect-[4/3] w-full overflow-hidden bg-[#151311] text-left cursor-pointer"
                  >
                    <ResilientImage
                      src={item.image}
                      alt={item.imageAlt}
                      fallbackTitle={item.name}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 group-hover:-rotate-[0.6deg]"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                      <span className="font-mono-tabular text-[11px] text-white/90 tracking-wider uppercase">
                        Click for Full Build &amp; Ingredients
                      </span>
                    </div>
                  </button>

                  {/* Card Content */}
                  <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      {/* Zero-Pill Unboxed Metadata */}
                      <div className="flex items-center gap-2 text-xs text-[#1C1917]/65 font-medium">
                        <span>{item.category}</span>
                        {item.accentLabel && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#C2410C] font-semibold">{item.accentLabel}</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-display text-xl font-bold tracking-tight text-[#1C1917]">
                          <button
                            type="button"
                            onClick={() => setSelectedItem(item)}
                            className="text-left hover:text-[#C2410C] transition-colors cursor-pointer"
                          >
                            {item.name}
                          </button>
                        </h3>
                        <span className="font-mono-tabular text-sm font-semibold text-[#C2410C] whitespace-nowrap shrink-0">
                          <TextScramble text={item.priceLabel} trigger="hover" durationMs={360} />
                        </span>
                      </div>

                      <p className="text-sm text-[#1C1917]/75 leading-relaxed line-clamp-3">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#1C1917]/10 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className="text-xs sm:text-sm font-semibold text-[#1C1917]/80 hover:text-[#C2410C] transition-colors cursor-pointer py-2 whitespace-nowrap"
                      >
                        Ingredients
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAdd(item)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          added
                            ? 'bg-[#15803D] text-white'
                            : 'bg-[#1C1917] hover:bg-[#EA580C] text-white'
                        }`}
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span>{added ? 'Added to Bag' : 'Add to Bag'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="menu-modal-title"
              initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, scale: 0.96, y: 12}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={shouldReduceMotion ? {opacity: 0} : {opacity: 0, scale: 0.96, y: 12}}
              transition={{duration: 0.24, ease: [0.22, 1, 0.36, 1]}}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl bg-[#151311] text-[#F5F2EB] border border-white/15 overflow-hidden shadow-2xl"
            >
              <div className="relative aspect-[16/9] w-full bg-[#0B0A09]">
                <ResilientImage
                  src={selectedItem.image}
                  alt={selectedItem.imageAlt}
                  fallbackTitle={selectedItem.name}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Close product details"
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/65 hover:bg-black text-white flex items-center justify-center border border-white/20 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-mono-tabular text-[#F59E0B]">
                      {selectedItem.category}
                      {selectedItem.mealNote ? ` · ${selectedItem.mealNote}` : ''}
                    </div>
                    <h3
                      id="menu-modal-title"
                      className="font-display text-2xl sm:text-3xl font-extrabold mt-1"
                    >
                      {selectedItem.name}
                    </h3>
                  </div>
                  <div className="font-mono-tabular text-lg font-bold text-[#F59E0B] whitespace-nowrap shrink-0">
                    {selectedItem.priceLabel}
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[#F5F2EB]/80 leading-relaxed">
                  {selectedItem.description}
                </p>

                <div className="pt-2 border-t border-white/10">
                  <div className="text-xs font-mono-tabular text-[#F5F2EB]/60 mb-2.5">
                    Verified Ingredients
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#F5F2EB]/90">
                    {selectedItem.ingredients.map((ing) => (
                      <li key={ing} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C] shrink-0" />
                        <span>{ing}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 flex flex-wrap items-center justify-end gap-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="px-4 py-2.5 min-h-[44px] rounded-xl border border-white/15 text-sm font-medium text-[#F5F2EB]/80 hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleAdd(selectedItem);
                      setSelectedItem(null);
                    }}
                    className="px-6 py-2.5 min-h-[44px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Add to Order Bag
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
