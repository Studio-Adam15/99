export type MenuLanguageMode = 'en' | 'ar' | 'both';

export type PricingMode = 'single' | 'product-meal' | 'tiered-matrix';

export interface PriceTier {
  id: string;
  labelEn: string;
  labelAr: string;
  productPrice: number | null;
  mealPrice: number | null;
  noteEn?: string;
  noteAr?: string;
}

export interface MenuCategoryRecord {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  subtitleEn: string;
  subtitleAr: string;
  bannerNoteEn: string;
  bannerNoteAr: string;
  sortOrder: number;
  visible: boolean;
  updatedAt: string;
}

export interface MenuItemRecord {
  id: string;
  categoryId: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  badgeEn: string;
  badgeAr: string;
  spicy: boolean;
  featured: boolean;
  visible: boolean;
  sortOrder: number;
  imageUrl: string;
  pricingMode: PricingMode;
  prices: PriceTier[];
  extraNoteEn: string;
  extraNoteAr: string;
  needsReview: boolean;
  reviewNote: string;
  updatedAt: string;
}

export interface RestaurantSettings {
  brandName: string;
  taglineEn: string;
  taglineAr: string;
  currencyCode: string;
  currencyLabelEn: string;
  currencyLabelAr: string;
  defaultMenuLanguage: MenuLanguageMode;
  primaryOrderLabelEn: string;
  primaryOrderLabelAr: string;
  orderingUrl: string;
  whatsappUrl: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  instagramUrl: string;
  facebookUrl: string;
  talabatUrl: string;
  logoUrl: string;
  socialPreviewUrl: string;
  updatedAt: string;
}

export interface PublicMenuPayload {
  categories: MenuCategoryRecord[];
  items: MenuItemRecord[];
  settings: RestaurantSettings;
}

export interface AdminMenuPayload extends PublicMenuPayload {
  stats: {
    totalProducts: number;
    visibleProducts: number;
    hiddenProducts: number;
    totalCategories: number;
    needsReviewCount: number;
    lastUpdatedAt: string | null;
  };
}

export function isSafeActionUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'tel:' ||
      parsed.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

export function formatJod(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return '—';
  }
  return amount.toFixed(2);
}

export function getStartingPrice(item: MenuItemRecord): number | null {
  let min: number | null = null;
  for (const tier of item.prices) {
    for (const candidate of [tier.productPrice, tier.mealPrice]) {
      if (candidate !== null && candidate !== undefined && !Number.isNaN(candidate)) {
        if (min === null || candidate < min) {
          min = candidate;
        }
      }
    }
  }
  return min;
}

export const DEFAULT_SETTINGS: RestaurantSettings = {
  brandName: '99GRILL',
  taglineEn: "You're at everyone's favorite burger spot.",
  taglineAr: 'أنت في مطعم البرجر المفضل لدى الجميع في عمّان.',
  currencyCode: 'JOD',
  currencyLabelEn: 'JD',
  currencyLabelAr: 'د.أ',
  defaultMenuLanguage: 'both',
  primaryOrderLabelEn: 'ORDER NOW',
  primaryOrderLabelAr: 'اطلب الآن',
  orderingUrl: 'https://www.talabat.com/jordan/99-grill',
  whatsappUrl: 'https://wa.me/962797299950',
  phoneDisplay: '+962 7 9729 9950',
  phoneHref: 'tel:+962797299950',
  email: 'info@99-grill.com',
  instagramUrl: 'https://www.instagram.com/99grill.jo/',
  facebookUrl: 'https://www.facebook.com/99grilljo',
  talabatUrl: 'https://www.talabat.com/jordan/99-grill',
  logoUrl: '',
  socialPreviewUrl: '/og-image.jpg',
  updatedAt: '2026-01-15T10:00:00.000Z',
};
