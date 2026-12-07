import {useEffect, useState} from 'react';

export function normalizePathname(pathname: string): string {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  return cleaned;
}

export function navigateTo(to: string): void {
  const target = to.startsWith('/') ? to : `/${to}`;
  if (window.location.pathname + window.location.search === target) {
    return;
  }
  window.history.pushState({}, '', target);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({top: 0, behavior: 'auto'});
}

export function usePathname(): string {
  const [pathname, setPathname] = useState(() => normalizePathname(window.location.pathname));

  useEffect(() => {
    const sync = () => {
      setPathname(normalizePathname(window.location.pathname));
    };
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  return pathname;
}
