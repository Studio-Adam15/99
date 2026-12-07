import {useEffect} from 'react';
import type {RestaurantSettings} from '../../shared/menuTypes';

const CANONICAL_ORIGIN = 'https://99-grill.com';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function useRouteSeo(pathname: string, settings?: RestaurantSettings | null): void {
  useEffect(() => {
    const isMenu = pathname === '/menu';
    const isAdmin = pathname === '/admin';

    const title = isAdmin
      ? '99GRILL Menu Studio — Private Management'
      : isMenu
      ? '99GRILL Jordan Menu — Beef, Smash, Chicken Burgers, Wings & Prices'
      : '99Grill Jordan — Handcrafted Burgers, Wings & Full Menu';

    const description = isAdmin
      ? 'Private menu and store configuration portal for 99GRILL Jordan.'
      : isMenu
      ? 'Browse the full bilingual 99GRILL Jordan menu with verified JOD prices across Beef Burgers, Smash Burgers, Chicken Burgers, Appetizers, Salads, Boneless & Wings, Kids Meals, and Boxes.'
      : "Crafted by hand in Amman since 2012. Explore 99Grill's Smoked Beef, Black Brisket, Chicken Burgers, Smash Burgers, and signature sauces across Jordan.";

    const canonicalUrl = isAdmin
      ? `${CANONICAL_ORIGIN}/admin`
      : isMenu
      ? `${CANONICAL_ORIGIN}/menu`
      : `${CANONICAL_ORIGIN}/`;

    const socialImagePath = settings?.socialPreviewUrl?.trim() || '/og-image.jpg';
    const socialImageUrl = socialImagePath.startsWith('http')
      ? socialImagePath
      : `${CANONICAL_ORIGIN}${socialImagePath.startsWith('/') ? socialImagePath : `/${socialImagePath}`}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', isAdmin ? 'noindex,nofollow' : 'index,follow');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', socialImageUrl);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', socialImageUrl);
    upsertCanonical(canonicalUrl);
  }, [pathname, settings?.socialPreviewUrl]);
}
