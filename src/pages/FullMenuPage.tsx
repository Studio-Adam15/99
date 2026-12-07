import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import gsap from 'gsap';
import {useGSAP} from '@gsap/react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  ArrowLeft,
  Flame,
  Languages,
  Plus,
  RefreshCw,
  Search,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type {
  MenuCategoryRecord,
  MenuItemRecord,
  MenuLanguageMode,
  PriceTier,
  PublicMenuPayload,
} from '../../shared/menuTypes';
import {formatJod, getStartingPrice} from '../../shared/menuTypes';
import {ResilientImage, SplitTextReveal} from '../motion';
import {navigateTo} from '../lib/router';
import type {MenuItem} from '../data/brandData';

export function FullMenuPage({
  menuData,
  loading,
  error,
  onReload,
  onAddToCart,
}: {
  menuData: PublicMenuPayload | null;
  loading: boolean;
  error: string | null;
  onReload: () => void;
  onAddToCart: (item: MenuItem) => void;
}) {
  const settings = menuData?.settings;
  const categories = menuData?.categories ?? [];
  const items = menuData?.items ?? [];

  const [language, setLanguage] = useState<MenuLanguageMode>(
    settings?.defaultMenuLanguage ?? 'both'
  );
  const [languageUserChosen, setLanguageUserChosen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [spicyOnly, setSpicyOnly] = useState(false);
  const [selectedTiers, setSelectedTiers] = useState<Record<string, number>>({});
  const [detailItem, setDetailItem] = useState<MenuItemRecord | null>(null);
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!languageUserChosen && settings?.defaultMenuLanguage) {
      setLanguage(settings.defaultMenuLanguage);
    }
  }, [settings?.defaultMenuLanguage, languageUserChosen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useGSAP(
    () => {
      if (!pageRef.current || loading || items.length === 0) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const cards = pageRef.current.querySelectorAll('.full-menu-card');
      if (cards.length === 0) return;
      gsap.fromTo(
        cards,
        {opacity: 0, y: 18},
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.025,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    },
    {scope: pageRef, dependencies: [activeCategoryId, loading]}
  );

  const showEn = language === 'en' || language === 'both';
  const showAr = language === 'ar' || language === 'both';
  const isPureAr = language === 'ar';
  const currencyEn = settings?.currencyLabelEn || 'JD';
  const currencyAr = settings?.currencyLabelAr || 'د.أ';

  const categoryById = useMemo(() => {
    const map = new Map<string, MenuCategoryRecord>();
    categories.forEach((cat) => map.set(cat.id, cat));
    return map;
  }, [categories]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategoryId !== 'all' && item.categoryId !== activeCategoryId) {
        return false;
      }
      if (spicyOnly && !item.spicy) {
        return false;
      }
      if (!q) return true;
      const cat = categoryById.get(item.categoryId);
      return (
        item.nameEn.toLowerCase().includes(q) ||
        item.nameAr.toLowerCase().includes(q) ||
        item.descriptionEn.toLowerCase().includes(q) ||
        item.descriptionAr.toLowerCase().includes(q) ||
        (cat?.nameEn.toLowerCase().includes(q) ?? false) ||
        (cat?.nameAr.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, activeCategoryId, spicyOnly, query, categoryById]);

  const groupedSections = useMemo(() => {
    const visibleCategories =
      activeCategoryId === 'all'
        ? categories
        : categories.filter((c) => c.id === activeCategoryId);

    return visibleCategories
      .map((category) => ({
        category,
        items: filteredItems.filter((item) => item.categoryId === category.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, activeCategoryId, filteredItems]);

  const handleAddTier = useCallback(
    (item: MenuItemRecord, tier: PriceTier, priceKind: 'product' | 'meal') => {
      const unitPrice =
        priceKind === 'meal' && tier.mealPrice !== null
          ? tier.mealPrice
          : tier.productPrice ?? tier.mealPrice;

      const labelParts = [item.nameEn];
      if (tier.labelEn && tier.labelEn !== 'Regular' && tier.labelEn !== 'Standard') {
        labelParts.push(tier.labelEn);
      }
      if (priceKind === 'meal' && tier.mealPrice !== null) {
        labelParts.push('Meal');
      } else if (tier.productPrice !== null && tier.mealPrice !== null) {
        labelParts.push('Sandwich');
      }

      const displayName = labelParts.join(' · ');
      const catName = categoryById.get(item.categoryId)?.nameEn || 'Menu';
      const cartId = `${item.id}::${tier.id}::${priceKind}`;

      const bagItem: MenuItem = {
        id: cartId,
        name: displayName,
        category:
          catName === 'Beef Burgers' ||
          catName === 'Chicken' ||
          catName === 'Croissant & Specials' ||
          catName === 'Sides & Kids'
            ? catName
            : 'Beef Burgers',
        description: item.descriptionEn || item.descriptionAr || item.nameEn,
        ingredients: [],
        priceJod: unitPrice,
        priceLabel: unitPrice !== null ? `${formatJod(unitPrice)} ${currencyEn}` : 'Branch Pricing',
        image: item.imageUrl || undefined,
        imageAlt: item.nameEn,
      };

      onAddToCart(bagItem);
      setJustAddedKey(cartId);
      window.setTimeout(() => {
        setJustAddedKey((curr) => (curr === cartId ? null : curr));
      }, 1200);
    },
    [categoryById, currencyEn, onAddToCart]
  );

  return (
    <div
      ref={pageRef}
      dir={isPureAr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#F5F2EB] text-[#1C1917] pt-16 md:pt-[72px] pb-24"
    >
      {/* Obsidian Editorial Header */}
      <section className="relative bg-[#0B0A09] text-[#F5F2EB] border-b border-white/10 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(234,88,12,0.22),transparent_55%)] pointer-events-none"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigateTo('/')}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#F5F2EB]/75 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className={`w-4 h-4 ${isPureAr ? 'rotate-180' : ''}`} aria-hidden="true" />
              <span>{isPureAr ? 'العودة إلى الرئيسية' : 'Back to 99Grill Experience'}</span>
            </button>

            {/* Bilingual Mode Switch */}
            <div
              role="group"
              aria-label="Menu Language"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/8 border border-white/15"
            >
              <Languages className="w-3.5 h-3.5 text-[#F59E0B] mx-2" aria-hidden="true" />
              {(
                [
                  {id: 'en', label: 'EN'},
                  {id: 'both', label: 'EN / عربي'},
                  {id: 'ar', label: 'عربي'},
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setLanguageUserChosen(true);
                    setLanguage(opt.id);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    language === opt.id
                      ? 'bg-[#EA580C] text-white'
                      : 'text-[#F5F2EB]/75 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="text-xs font-mono-tabular text-[#F59E0B] tracking-wider uppercase">
                {isPureAr
                  ? 'القائمة الرسمية الكاملة · 99 جريل الأردن'
                  : 'Official Complete Menu · 99Grill Jordan'}
              </div>
              {isPureAr ? (
                <h1 className="font-arabic text-3xl sm:text-5xl font-extrabold tracking-tight text-white text-balance">
                  القائمة الكاملة بالأسعار والوجبات
                </h1>
              ) : (
                <SplitTextReveal
                  text="Every Burger, Smash, Chicken, Box & Sauce."
                  variant="mask-words"
                  className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.05] text-white text-balance"
                />
              )}
              <p className="text-sm sm:text-base text-[#F5F2EB]/75 leading-relaxed max-w-2xl">
                {isPureAr
                  ? 'جميع الأصناف والأحجام والوجبات بالأسعار الرسمية بالدينار الأردني مع إمكانية الإضافة إلى حقيبة الطلب.'
                  : 'Full 11-category restaurant menu with Sandwich and Meal pricing in Jordanian Dinars (JD). Select any weight, size, or meal tier to add directly to your order bag.'}
              </p>
            </div>

            <div className="flex items-center gap-6 text-xs font-mono-tabular text-[#F5F2EB]/70 border-t lg:border-t-0 pt-4 lg:pt-0 border-white/10">
              <div>
                <div className="text-xl font-bold text-white tabular-nums">
                  {categories.length}
                </div>
                <div>{isPureAr ? 'أقسام' : 'Categories'}</div>
              </div>
              <div className="h-8 w-px bg-white/15" />
              <div>
                <div className="text-xl font-bold text-[#F59E0B] tabular-nums">
                  {items.length}
                </div>
                <div>{isPureAr ? 'صنفاً' : 'Menu Items'}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Category Filter Toolbar */}
      <div className="md:sticky md:top-[72px] z-30 bg-[#EDE8DD]/95 backdrop-blur-md border-b border-[#1C1917]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className={`w-4 h-4 text-[#1C1917]/45 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                  isPureAr ? 'right-3.5' : 'left-3.5'
                }`}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isPureAr
                    ? 'ابحث عن برجر، بريسكيت، أجنحة، صوصات...'
                    : 'Search Smoked Beef, Shelby, Pavillion, Boxes...'
                }
                aria-label="Search full menu"
                className={`w-full py-2.5 min-h-[42px] rounded-xl bg-[#F5F2EB] border border-[#1C1917]/15 text-sm text-[#1C1917] placeholder:text-[#1C1917]/45 focus:outline-none focus:border-[#EA580C] ${
                  isPureAr ? 'pr-10 pl-4' : 'pl-10 pr-4'
                }`}
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSpicyOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  spicyOnly
                    ? 'bg-[#DC2626] text-white border-[#DC2626]'
                    : 'bg-[#F5F2EB] text-[#1C1917]/80 border-[#1C1917]/15 hover:border-[#EA580C]'
                }`}
              >
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isPureAr ? 'حار فقط' : 'Spicy Only'}</span>
              </button>

              <span className="font-mono-tabular text-xs text-[#1C1917]/65 whitespace-nowrap">
                {filteredItems.length} / {items.length}
              </span>
            </div>
          </div>

          {/* Horizontal Category Rail */}
          <div
            role="tablist"
            aria-label="Menu Categories"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategoryId === 'all'}
              onClick={() => setActiveCategoryId('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                activeCategoryId === 'all'
                  ? 'bg-[#1C1917] text-white'
                  : 'bg-[#F5F2EB]/70 text-[#1C1917]/75 hover:bg-[#F5F2EB] hover:text-[#1C1917]'
              }`}
            >
              {isPureAr ? 'جميع الأقسام' : 'All Categories'}
            </button>

            {categories.map((cat) => {
              const active = activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategoryId(cat.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                    active
                      ? 'bg-[#EA580C] text-white'
                      : 'bg-[#F5F2EB]/70 text-[#1C1917]/75 hover:bg-[#F5F2EB] hover:text-[#1C1917]'
                  }`}
                >
                  {isPureAr ? cat.nameAr || cat.nameEn : cat.nameEn}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-14">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({length: 6}).map((_, idx) => (
              <div
                key={idx}
                className="h-[420px] rounded-2xl bg-[#EDE8DD] border border-[#1C1917]/10 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-[#EDE8DD] border border-[#1C1917]/15 p-10 text-center space-y-4">
            <p className="font-display text-xl font-bold text-[#1C1917]">
              Unable to load live menu
            </p>
            <p className="text-sm text-[#1C1917]/70">{error}</p>
            <button
              type="button"
              onClick={onReload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1C1917] text-white text-sm font-semibold cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        ) : groupedSections.length === 0 ? (
          <div className="rounded-2xl bg-[#EDE8DD] border border-[#1C1917]/15 p-12 text-center space-y-4">
            <p className="font-display text-xl font-bold text-[#1C1917]">
              {isPureAr ? 'لا توجد أصناف مطابقة للبحث' : 'No menu items match your filter'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSpicyOnly(false);
                setActiveCategoryId('all');
              }}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#1C1917] text-white text-sm font-semibold cursor-pointer"
            >
              {isPureAr ? 'عرض كل القائمة' : 'Show Full Menu'}
            </button>
          </div>
        ) : (
          groupedSections.map(({category, items: sectionItems}) => (
            <section
              key={category.id}
              aria-labelledby={`cat-heading-${category.id}`}
              className="space-y-6"
            >
              {/* Category Header */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#1C1917]/15">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    {showEn && (
                      <h2
                        id={`cat-heading-${category.id}`}
                        className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1917]"
                      >
                        {category.nameEn}
                      </h2>
                    )}
                    {showAr && category.nameAr && (
                      <span
                        dir="rtl"
                        className="font-arabic text-xl sm:text-2xl font-bold text-[#C2410C]"
                      >
                        {category.nameAr}
                      </span>
                    )}
                  </div>

                  {showEn && category.subtitleEn && (
                    <p className="text-sm text-[#1C1917]/70">{category.subtitleEn}</p>
                  )}
                  {showAr && category.subtitleAr && (
                    <p dir="rtl" className="font-arabic text-sm text-[#1C1917]/70">
                      {category.subtitleAr}
                    </p>
                  )}
                </div>

                {(category.bannerNoteEn || category.bannerNoteAr) && (
                  <div className="text-xs font-medium text-[#1C1917]/80 bg-[#EDE8DD] border border-[#1C1917]/12 rounded-xl px-4 py-2.5 max-w-md space-y-0.5">
                    {showEn && category.bannerNoteEn && (
                      <div className="text-[#C2410C] font-semibold">{category.bannerNoteEn}</div>
                    )}
                    {showAr && category.bannerNoteAr && (
                      <div dir="rtl" className="font-arabic text-[#1C1917]/80">
                        {category.bannerNoteAr}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sectionItems.map((item) => {
                  const activeTierIndex = Math.min(
                    selectedTiers[item.id] ?? 0,
                    Math.max(0, item.prices.length - 1)
                  );
                  const activeTier: PriceTier | undefined = item.prices[activeTierIndex];
                  const minPrice = getStartingPrice(item);

                  const productCartKey = activeTier
                    ? `${item.id}::${activeTier.id}::product`
                    : '';
                  const mealCartKey = activeTier ? `${item.id}::${activeTier.id}::meal` : '';

                  return (
                    <article
                      key={item.id}
                      className="full-menu-card group flex flex-col rounded-2xl bg-[#EDE8DD]/75 border border-[#1C1917]/12 overflow-hidden transition-colors duration-200 hover:border-[#EA580C]/50 hover:shadow-[0_18px_38px_rgba(28,25,23,0.08)]"
                    >
                      {/* Clean Studio Media Frame */}
                      <button
                        type="button"
                        onClick={() => setDetailItem(item)}
                        className="relative aspect-[4/3] w-full bg-[#F7F6F3] overflow-hidden text-left cursor-pointer border-b border-[#1C1917]/8"
                      >
                        {item.imageUrl ? (
                          <ResilientImage
                            src={item.imageUrl}
                            alt={item.nameEn}
                            fallbackTitle={item.nameEn}
                            className="w-full h-full object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#1C1917] via-[#151311] to-[#29201B] flex flex-col items-center justify-center p-6 text-center gap-2">
                            <UtensilsCrossed className="w-8 h-8 text-[#EA580C]" aria-hidden="true" />
                            <div className="font-display text-lg font-bold text-[#F5F2EB]">
                              {isPureAr ? item.nameAr || item.nameEn : item.nameEn}
                            </div>
                          </div>
                        )}
                      </button>

                      {/* Card Content */}
                      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                        <div className="space-y-2.5">
                          {/* Quiet unboxed metadata line */}
                          <div className="flex items-center justify-between gap-2 text-xs text-[#1C1917]/65">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="truncate">
                                {isPureAr ? category.nameAr || category.nameEn : category.nameEn}
                              </span>
                              {(item.badgeEn || item.badgeAr) && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[#C2410C] font-semibold truncate">
                                    {isPureAr ? item.badgeAr || item.badgeEn : item.badgeEn}
                                  </span>
                                </>
                              )}
                            </div>

                            {item.spicy && (
                              <span className="inline-flex items-center gap-1 text-[#DC2626] font-semibold shrink-0">
                                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{isPureAr ? 'حار' : 'Spicy'}</span>
                              </span>
                            )}
                          </div>

                          {/* Item Title(s) + Starting Price */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-0.5">
                              {showEn && (
                                <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#1C1917]">
                                  <button
                                    type="button"
                                    onClick={() => setDetailItem(item)}
                                    className="text-left hover:text-[#EA580C] transition-colors cursor-pointer"
                                  >
                                    {item.nameEn}
                                  </button>
                                </h3>
                              )}
                              {showAr && item.nameAr && (
                                <div
                                  dir="rtl"
                                  className="font-arabic text-base font-bold text-[#1C1917]/90"
                                >
                                  {item.nameAr}
                                </div>
                              )}
                            </div>

                            {minPrice !== null && (
                              <div className="font-mono-tabular text-sm font-bold text-[#C2410C] whitespace-nowrap shrink-0">
                                {item.prices.length > 1 && !isPureAr ? 'From ' : ''}
                                {formatJod(minPrice)} {isPureAr ? currencyAr : currencyEn}
                              </div>
                            )}
                          </div>

                          {/* Bilingual Descriptions */}
                          <div className="space-y-1.5">
                            {showEn && item.descriptionEn && (
                              <p className="text-xs sm:text-sm text-[#1C1917]/75 leading-relaxed">
                                {item.descriptionEn}
                              </p>
                            )}
                            {showAr && item.descriptionAr && (
                              <p
                                dir="rtl"
                                className="font-arabic text-xs sm:text-sm text-[#1C1917]/75 leading-relaxed"
                              >
                                {item.descriptionAr}
                              </p>
                            )}
                            {!item.descriptionEn && !item.descriptionAr && (
                              <p className="text-xs text-[#1C1917]/50">
                                {isPureAr
                                  ? 'يُحضّر طازجاً عند الطلب'
                                  : 'Freshly prepared to order in-house'}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Interactive Pricing Matrix & Add to Bag */}
                        <div className="pt-3 border-t border-[#1C1917]/10 space-y-3">
                          {item.prices.length > 1 && (
                            <div
                              role="group"
                              aria-label={`Select size for ${item.nameEn}`}
                              className="flex flex-wrap items-center gap-1.5"
                            >
                              {item.prices.map((tier, idx) => {
                                const selected = idx === activeTierIndex;
                                return (
                                  <button
                                    key={tier.id}
                                    type="button"
                                    onClick={() =>
                                      setSelectedTiers((prev) => ({...prev, [item.id]: idx}))
                                    }
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                      selected
                                        ? 'bg-[#1C1917] text-white'
                                        : 'bg-[#F5F2EB] text-[#1C1917]/75 border border-[#1C1917]/15 hover:border-[#EA580C]'
                                    }`}
                                  >
                                    {isPureAr ? tier.labelAr || tier.labelEn : tier.labelEn}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {activeTier && (
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              {activeTier.productPrice !== null && (
                                <button
                                  type="button"
                                  onClick={() => handleAddTier(item, activeTier, 'product')}
                                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                    justAddedKey === productCartKey
                                      ? 'bg-[#15803D] text-white'
                                      : 'bg-[#F5F2EB] hover:bg-[#1C1917] hover:text-white text-[#1C1917] border border-[#1C1917]/18'
                                  }`}
                                >
                                  <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  <span>
                                    {justAddedKey === productCartKey
                                      ? isPureAr
                                        ? 'تمت الإضافة'
                                        : 'Added'
                                      : activeTier.mealPrice !== null
                                      ? isPureAr
                                        ? `ساندويش ${formatJod(activeTier.productPrice)}`
                                        : `Sandwich · ${formatJod(activeTier.productPrice)} ${currencyEn}`
                                      : `${formatJod(activeTier.productPrice)} ${
                                          isPureAr ? currencyAr : currencyEn
                                        }`}
                                  </span>
                                </button>
                              )}

                              {activeTier.mealPrice !== null && (
                                <button
                                  type="button"
                                  onClick={() => handleAddTier(item, activeTier, 'meal')}
                                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                    justAddedKey === mealCartKey
                                      ? 'bg-[#15803D] text-white'
                                      : 'bg-[#EA580C] hover:bg-[#C2410C] text-white'
                                  }`}
                                >
                                  <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  <span>
                                    {justAddedKey === mealCartKey
                                      ? isPureAr
                                        ? 'تمت الإضافة'
                                        : 'Added'
                                      : isPureAr
                                      ? `وجبة ${formatJod(activeTier.mealPrice)}`
                                      : `Meal · ${formatJod(activeTier.mealPrice)} ${currencyEn}`}
                                  </span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </main>

      {/* Bilingual Product Detail & Full Price Table Modal */}
      <AnimatePresence>
        {detailItem && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            onClick={() => setDetailItem(null)}
            className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="full-menu-modal-title"
              initial={shouldReduceMotion ? {opacity: 1} : {opacity: 0, scale: 0.96, y: 12}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={shouldReduceMotion ? {opacity: 0} : {opacity: 0, scale: 0.96, y: 12}}
              transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#151311] text-[#F5F2EB] border border-white/15 shadow-2xl"
            >
              <div className="relative aspect-[16/9] w-full bg-[#F7F6F3]">
                {detailItem.imageUrl ? (
                  <ResilientImage
                    src={detailItem.imageUrl}
                    alt={detailItem.nameEn}
                    fallbackTitle={detailItem.nameEn}
                    className="w-full h-full object-contain p-4"
                  />
                ) : (
                  <div className="w-full h-full bg-[#0B0A09] flex items-center justify-center">
                    <UtensilsCrossed className="w-12 h-12 text-[#EA580C]" />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setDetailItem(null)}
                  aria-label="Close item details"
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center border border-white/20 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <div className="space-y-1">
                  <div className="text-xs font-mono-tabular text-[#F59E0B]">
                    {categoryById.get(detailItem.categoryId)?.nameEn}
                    {detailItem.spicy ? ' · Spicy' : ''}
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3
                      id="full-menu-modal-title"
                      className="font-display text-2xl sm:text-3xl font-extrabold text-white"
                    >
                      {detailItem.nameEn}
                    </h3>
                    {detailItem.nameAr && (
                      <span dir="rtl" className="font-arabic text-xl font-bold text-[#F59E0B]">
                        {detailItem.nameAr}
                      </span>
                    )}
                  </div>
                </div>

                {(detailItem.descriptionEn || detailItem.descriptionAr) && (
                  <div className="space-y-2 text-sm text-[#F5F2EB]/85">
                    {detailItem.descriptionEn && <p>{detailItem.descriptionEn}</p>}
                    {detailItem.descriptionAr && (
                      <p dir="rtl" className="font-arabic text-[#F5F2EB]/80">
                        {detailItem.descriptionAr}
                      </p>
                    )}
                  </div>
                )}

                {/* Complete Size / Meal Price Breakdown */}
                <div className="rounded-xl border border-white/12 overflow-hidden">
                  <div className="grid grid-cols-12 px-4 py-2.5 bg-white/5 text-xs font-mono-tabular text-[#F5F2EB]/65 border-b border-white/10">
                    <div className="col-span-4">Size / Option</div>
                    <div className="col-span-4 text-right">Product</div>
                    <div className="col-span-4 text-right">Full Meal</div>
                  </div>
                  <div className="divide-y divide-white/10">
                    {detailItem.prices.map((tier) => (
                      <div
                        key={tier.id}
                        className="grid grid-cols-12 items-center px-4 py-3 text-sm gap-2"
                      >
                        <div className="col-span-4 font-semibold text-white">
                          {tier.labelEn}
                          {tier.labelAr ? (
                            <span className="block font-arabic text-xs text-[#F5F2EB]/60 font-normal">
                              {tier.labelAr}
                            </span>
                          ) : null}
                        </div>

                        <div className="col-span-4 text-right">
                          {tier.productPrice !== null ? (
                            <button
                              type="button"
                              onClick={() => handleAddTier(detailItem, tier, 'product')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-mono-tabular text-white cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              <span>
                                {formatJod(tier.productPrice)} {currencyEn}
                              </span>
                            </button>
                          ) : (
                            <span className="text-xs text-[#F5F2EB]/40">—</span>
                          )}
                        </div>

                        <div className="col-span-4 text-right">
                          {tier.mealPrice !== null ? (
                            <button
                              type="button"
                              onClick={() => handleAddTier(detailItem, tier, 'meal')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-xs font-mono-tabular text-white cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              <span>
                                {formatJod(tier.mealPrice)} {currencyEn}
                              </span>
                            </button>
                          ) : (
                            <span className="text-xs text-[#F5F2EB]/40">—</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {(detailItem.extraNoteEn || detailItem.extraNoteAr) && (
                  <div className="text-xs text-[#F5F2EB]/65 space-y-1">
                    {detailItem.extraNoteEn && <div>{detailItem.extraNoteEn}</div>}
                    {detailItem.extraNoteAr && (
                      <div dir="rtl" className="font-arabic">
                        {detailItem.extraNoteAr}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
