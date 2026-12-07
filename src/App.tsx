import {useCallback, useEffect, useState} from 'react';
import {SmoothScrollProvider} from './components/SmoothScrollProvider';
import {
  CinematicPageTransition,
  GsapCursor,
  IntroStateProvider,
  ScrollProgressBar,
} from './motion';
import {Navbar} from './components/Navbar';
import {HeroSection} from './components/HeroSection';
import {StorySection} from './components/StorySection';
import {SignatureStage} from './components/SignatureStage';
import {IngredientExperience} from './components/IngredientExperience';
import {MenuSection} from './components/MenuSection';
import {GallerySection} from './components/GallerySection';
import {WhySection} from './components/WhySection';
import {BranchLocator} from './components/BranchLocator';
import {FinalCtaFooter} from './components/FinalCtaFooter';
import {CartEntry, OrderBagDrawer} from './components/OrderBagDrawer';
import {FloatingOrderPill} from './components/FloatingOrderPill';
import {FullMenuPage} from './pages/FullMenuPage';
import {AdminDashboardPage} from './pages/AdminDashboardPage';
import {MENU_ITEMS, MenuItem} from './data/brandData';
import {DEFAULT_SETTINGS, type PublicMenuPayload, type RestaurantSettings} from '../shared/menuTypes';
import {usePathname} from './lib/router';
import {useRouteSeo} from './lib/useRouteSeo';

export default function App() {
  const pathname = usePathname();
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const [menuData, setMenuData] = useState<PublicMenuPayload | null>(null);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState<string | null>(null);

  const fetchPublicMenu = useCallback(async () => {
    setMenuLoading(true);
    setMenuError(null);
    try {
      const res = await fetch('/api/menu');
      if (!res.ok) throw new Error('Unable to load menu from database.');
      const payload = (await res.json()) as PublicMenuPayload;
      setMenuData(payload);
    } catch (err) {
      setMenuError(err instanceof Error ? err.message : 'Unable to load menu.');
    } finally {
      setMenuLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPublicMenu();
  }, [fetchPublicMenu]);

  // Listen to Demo Key Google Maps Platform quota events (Tier 1 & Tier 2)
  useEffect(() => {
    const handleQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  const settings: RestaurantSettings = menuData?.settings ?? DEFAULT_SETTINGS;
  useRouteSeo(pathname, settings);

  const addToCart = useCallback((item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((e) => e.item.id === item.id);
      if (existing) {
        return prev.map((e) =>
          e.item.id === item.id ? {...e, quantity: e.quantity + 1} : e
        );
      }
      return [...prev, {item, quantity: 1}];
    });
  }, []);

  const addById = useCallback(
    (id: string) => {
      const found = MENU_ITEMS.find((m) => m.id === id);
      if (found) {
        addToCart(found);
        setDrawerOpen(true);
      }
    },
    [addToCart]
  );

  const updateQty = useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) =>
          e.item.id === id ? {...e, quantity: e.quantity + delta} : e
        )
        .filter((e) => e.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart((prev) => prev.filter((e) => e.item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, e) => sum + e.quantity, 0);

  // Separate Private Admin Dashboard Route (/admin)
  if (pathname === '/admin') {
    return (
      <AdminDashboardPage
        onPublicDataChanged={() => {
          void fetchPublicMenu();
        }}
      />
    );
  }

  return (
    <IntroStateProvider>
      <SmoothScrollProvider>
        <div className="relative min-h-screen bg-[#0B0A09] text-[#F5F2EB]">
          {pathname === '/' && (
            <>
              <ScrollProgressBar />
              <GsapCursor />
              <CinematicPageTransition />
            </>
          )}

          {mapsQuotaExceeded && pathname === '/' && (
            <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-[95] shadow-sm">
              <span>
                Google Maps Platform quota reached. If you are the app owner, visit{' '}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold text-amber-950 hover:text-amber-800"
                >
                  maps developer site
                </a>{' '}
                for instructions to update your account.
              </span>
            </div>
          )}

          <Navbar
            pathname={pathname}
            cartCount={cartCount}
            onOpenCart={() => setDrawerOpen(true)}
            logoUrl={settings.logoUrl}
          />

          {pathname === '/menu' ? (
            <FullMenuPage
              menuData={menuData}
              loading={menuLoading}
              error={menuError}
              onReload={() => {
                void fetchPublicMenu();
              }}
              onAddToCart={addToCart}
            />
          ) : (
            <main>
              <HeroSection onOrderNow={() => setDrawerOpen(true)} />
              <StorySection />
              <SignatureStage />
              <IngredientExperience onAddSignature={addById} />
              <MenuSection onAddToCart={addToCart} />
              <GallerySection />
              <WhySection />
              <BranchLocator />
            </main>
          )}

          <FinalCtaFooter onOpenOrder={() => setDrawerOpen(true)} />

          <FloatingOrderPill
            settings={settings}
            cartCount={cartCount}
            onOpenBag={() => setDrawerOpen(true)}
          />

          <OrderBagDrawer
            isOpen={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            items={cart}
            onUpdateQty={updateQty}
            onRemove={removeFromCart}
            onClear={clearCart}
          />
        </div>
      </SmoothScrollProvider>
    </IntroStateProvider>
  );
}
