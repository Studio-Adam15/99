import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  FolderTree,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type {
  AdminMenuPayload,
  MenuCategoryRecord,
  MenuItemRecord,
  MenuLanguageMode,
  PriceTier,
  PricingMode,
  RestaurantSettings,
} from '../../shared/menuTypes';
import {formatJod, getStartingPrice} from '../../shared/menuTypes';
import {navigateTo} from '../lib/router';

type AdminTab = 'overview' | 'products' | 'categories' | 'settings';
type ProductFilterStatus = 'all' | 'visible' | 'hidden' | 'review';

interface AuthStatusResponse {
  configured: boolean;
  mode: 'env' | 'claimed' | 'setup-required';
  authenticated: boolean;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

function createEmptyItem(defaultCategoryId: string): MenuItemRecord {
  return {
    id: '',
    categoryId: defaultCategoryId,
    slug: '',
    nameEn: '',
    nameAr: '',
    descriptionEn: '',
    descriptionAr: '',
    badgeEn: '',
    badgeAr: '',
    spicy: false,
    featured: false,
    visible: true,
    sortOrder: 99,
    imageUrl: '',
    pricingMode: 'tiered-matrix',
    prices: [
      {
        id: 'tier-1',
        labelEn: 'Regular',
        labelAr: 'عادي',
        productPrice: null,
        mealPrice: null,
      },
    ],
    extraNoteEn: '',
    extraNoteAr: '',
    needsReview: false,
    reviewNote: '',
    updatedAt: new Date().toISOString(),
  };
}

function createEmptyCategory(): MenuCategoryRecord {
  return {
    id: '',
    slug: '',
    nameEn: '',
    nameAr: '',
    subtitleEn: '',
    subtitleAr: '',
    bannerNoteEn: '',
    bannerNoteAr: '',
    sortOrder: 99,
    visible: true,
    updatedAt: new Date().toISOString(),
  };
}

export function AdminDashboardPage({
  onPublicDataChanged,
}: {
  onPublicDataChanged: () => void;
}) {
  // Token kept strictly in React memory (never persisted to localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminMenuPayload | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [banner, setBanner] = useState<{type: 'success' | 'error'; text: string} | null>(
    null
  );

  // Products filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<ProductFilterStatus>('all');

  // Editors
  const [editingItem, setEditingItem] = useState<MenuItemRecord | null>(null);
  const [itemDirty, setItemDirty] = useState(false);
  const [itemSaving, setItemSaving] = useState(false);
  const [itemUploading, setItemUploading] = useState(false);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  const [editingCategory, setEditingCategory] = useState<MenuCategoryRecord | null>(null);
  const [categoryDirty, setCategoryDirty] = useState(false);
  const [categorySaving, setCategorySaving] = useState(false);

  const [settingsDraft, setSettingsDraft] = useState<RestaurantSettings | null>(null);
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsUploadingField, setSettingsUploadingField] = useState<
    'logoUrl' | 'socialPreviewUrl' | null
  >(null);

  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'item' | 'category';
    id: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const notify = useCallback((type: 'success' | 'error', text: string) => {
    setBanner({type, text});
  }, []);

  const fetchAuthStatus = useCallback(async (activeToken: string | null) => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/auth/status', {
        headers: activeToken ? {Authorization: `Bearer ${activeToken}`} : {},
      });
      if (!res.ok) throw new Error('Unable to verify session status.');
      const json = (await res.json()) as AuthStatusResponse;
      setAuthStatus(json);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const fetchAdminData = useCallback(
    async (activeToken: string) => {
      setDataLoading(true);
      try {
        const res = await fetch('/api/admin/menu', {
          headers: {Authorization: `Bearer ${activeToken}`},
        });
        if (res.status === 401) {
          setToken(null);
          await fetchAuthStatus(null);
          return;
        }
        if (!res.ok) {
          throw new Error('Failed to load menu records.');
        }
        const payload = (await res.json()) as AdminMenuPayload;
        setData(payload);
        setSettingsDraft(payload.settings);
        setSettingsDirty(false);
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Unable to load menu data.');
      } finally {
        setDataLoading(false);
      }
    },
    [fetchAuthStatus, notify]
  );

  useEffect(() => {
    void fetchAuthStatus(token);
  }, [fetchAuthStatus, token]);

  useEffect(() => {
    if (token && authStatus?.authenticated) {
      void fetchAdminData(token);
    }
  }, [token, authStatus?.authenticated, fetchAdminData]);

  // Warn on tab close if unsaved changes exist
  useEffect(() => {
    const hasUnsaved = itemDirty || categoryDirty || settingsDirty;
    if (!hasUnsaved) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [itemDirty, categoryDirty, settingsDirty]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const isSetup = authStatus?.mode === 'setup-required';

    if (isSetup) {
      if (passwordInput.length < 8) {
        setAuthError('Password must be at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Passwords do not match.');
        return;
      }
    } else if (!passwordInput) {
      setAuthError('Enter your owner password.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = isSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({password: passwordInput}),
      });
      const json = (await res.json()) as {token?: string; error?: string};
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Authentication failed.');
        return;
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      setToken(json.token);
      setAuthStatus({configured: true, mode: authStatus?.mode === 'env' ? 'env' : 'claimed', authenticated: true});
    } catch {
      setAuthError('Network error while authenticating.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    if (!token) throw new Error('Not authenticated.');
    if (file.size > 4 * 1024 * 1024) {
      throw new Error('Image must be smaller than 4 MB.');
    }
    const dataUrl = await fileToDataUrl(file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({dataUrl}),
    });
    const json = (await res.json()) as {url?: string; error?: string};
    if (!res.ok || !json.url) {
      throw new Error(json.error || 'Image upload failed.');
    }
    return json.url;
  };

  const handleQuickToggleItem = async (
    item: MenuItemRecord,
    field: 'visible' | 'featured' | 'needsReview'
  ) => {
    if (!token) return;
    const updated: MenuItemRecord = {...item, [field]: !item[field]};
    try {
      const res = await fetch(`/api/admin/items/${encodeURIComponent(item.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updated),
      });
      const json = (await res.json()) as {error?: string};
      if (!res.ok) throw new Error(json.error || 'Update failed.');
      await fetchAdminData(token);
      onPublicDataChanged();
      notify('success', `Updated "${item.nameEn}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to update item.');
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingItem) return;
    if (!editingItem.nameEn.trim()) {
      notify('error', 'English product name is required.');
      return;
    }
    setItemSaving(true);
    try {
      const isNew = !editingItem.id;
      const endpoint = isNew
        ? '/api/admin/items'
        : `/api/admin/items/${encodeURIComponent(editingItem.id)}`;
      const res = await fetch(endpoint, {
        method: isNew ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editingItem),
      });
      const json = (await res.json()) as {error?: string};
      if (!res.ok) throw new Error(json.error || 'Failed to save item.');
      setEditingItem(null);
      setItemDirty(false);
      await fetchAdminData(token);
      onPublicDataChanged();
      notify('success', `Saved "${editingItem.nameEn}" to live menu database.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setItemSaving(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingCategory) return;
    if (!editingCategory.nameEn.trim()) {
      notify('error', 'English category name is required.');
      return;
    }
    setCategorySaving(true);
    try {
      const isNew = !editingCategory.id;
      const endpoint = isNew
        ? '/api/admin/categories'
        : `/api/admin/categories/${encodeURIComponent(editingCategory.id)}`;
      const res = await fetch(endpoint, {
        method: isNew ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editingCategory),
      });
      const json = (await res.json()) as {error?: string};
      if (!res.ok) throw new Error(json.error || 'Failed to save category.');
      setEditingCategory(null);
      setCategoryDirty(false);
      await fetchAdminData(token);
      onPublicDataChanged();
      notify('success', `Saved category "${editingCategory.nameEn}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setCategorySaving(false);
    }
  };

  const handleMoveCategory = async (index: number, direction: -1 | 1) => {
    if (!token || !data) return;
    const list = [...data.categories];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const [moved] = list.splice(index, 1);
    list.splice(targetIdx, 0, moved);
    const orderedIds = list.map((c) => c.id);

    try {
      const res = await fetch('/api/admin/categories/reorder', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({orderedIds}),
      });
      if (!res.ok) throw new Error('Unable to reorder categories.');
      await fetchAdminData(token);
      onPublicDataChanged();
      notify('success', 'Updated category display order.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to reorder.');
    }
  };

  const handleToggleCategoryVisibility = async (cat: MenuCategoryRecord) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/categories/${encodeURIComponent(cat.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({...cat, visible: !cat.visible}),
      });
      if (!res.ok) throw new Error('Unable to update category.');
      await fetchAdminData(token);
      onPublicDataChanged();
      notify('success', `${cat.nameEn} is now ${!cat.visible ? 'visible' : 'hidden'} on /menu.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to toggle visibility.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!token || !deleteTarget) return;
    setDeleting(true);
    try {
      const endpoint =
        deleteTarget.kind === 'item'
          ? `/api/admin/items/${encodeURIComponent(deleteTarget.id)}`
          : `/api/admin/categories/${encodeURIComponent(deleteTarget.id)}`;
      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${token}`},
      });
      const json = (await res.json()) as {error?: string};
      if (!res.ok) {
        throw new Error(json.error || 'Delete failed.');
      }
      setDeleteTarget(null);
      await fetchAdminData(token);
      onPublicDataChanged();
      notify('success', `Deleted "${deleteTarget.name}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !settingsDraft) return;
    setSettingsSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settingsDraft),
      });
      const json = (await res.json()) as {settings?: RestaurantSettings; error?: string};
      if (!res.ok || !json.settings) {
        throw new Error(json.error || 'Failed to save settings.');
      }
      setSettingsDraft(json.settings);
      setSettingsDirty(false);
      await fetchAdminData(token);
      onPublicDataChanged();
      notify('success', 'Saved restaurant ordering, brand & SEO settings.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSettingsSaving(false);
    }
  };

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    data?.categories.forEach((c) => map.set(c.id, c.nameEn));
    return map;
  }, [data?.categories]);

  const categoryItemCounts = useMemo(() => {
    const counts = new Map<string, number>();
    data?.items.forEach((item) => {
      counts.set(item.categoryId, (counts.get(item.categoryId) ?? 0) + 1);
    });
    return counts;
  }, [data?.items]);

  const filteredItems = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.items.filter((item) => {
      if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) return false;
      if (statusFilter === 'visible' && !item.visible) return false;
      if (statusFilter === 'hidden' && item.visible) return false;
      if (statusFilter === 'review' && !item.needsReview) return false;
      if (!q) return true;
      return (
        item.nameEn.toLowerCase().includes(q) ||
        item.nameAr.toLowerCase().includes(q) ||
        item.descriptionEn.toLowerCase().includes(q)
      );
    });
  }, [data, searchQuery, categoryFilter, statusFilter]);

  const tryCloseItemEditor = () => {
    if (itemDirty) {
      setConfirmDiscardOpen(true);
      return;
    }
    setEditingItem(null);
  };

  // 1. AUTH GATE VIEW
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0B0A09] text-[#F5F2EB] flex items-center justify-center p-6">
        <div className="text-sm font-mono-tabular text-[#F5F2EB]/60">
          Verifying admin workspace...
        </div>
      </div>
    );
  }

  if (!token || !authStatus?.authenticated) {
    const isSetup = authStatus?.mode === 'setup-required';
    return (
      <div className="min-h-screen bg-[#0B0A09] text-[#F5F2EB] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md rounded-2xl bg-[#151311] border border-white/15 p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="font-display text-2xl font-extrabold tracking-tight">
              99<span className="text-[#EA580C]">GRILL</span>{' '}
              <span className="text-sm font-normal text-[#F5F2EB]/60">Studio</span>
            </div>
            <Lock className="w-5 h-5 text-[#F59E0B]" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-white">
              {isSetup ? 'Claim Owner Admin Access' : 'Menu Admin Sign In'}
            </h1>
            <p className="text-sm text-[#F5F2EB]/70 leading-relaxed">
              {isSetup
                ? 'Create your owner password to lock this workspace. Once claimed, it is salted & hashed on the server and cannot be reset publicly.'
                : 'Enter your 99Grill owner password to manage menu items, bilingual copy, pricing tiers, photos, and ordering links.'}
            </p>
          </div>

          <form onSubmit={(e) => void handleAuthSubmit(e)} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5"
              >
                {isSetup ? 'New Owner Password (min 8 characters)' : 'Owner Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#0B0A09] border border-white/15 text-sm text-white focus:outline-none focus:border-[#EA580C]"
              />
            </div>

            {isSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#0B0A09] border border-white/15 text-sm text-white focus:outline-none focus:border-[#EA580C]"
                />
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200 flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>
                {authSubmitting
                  ? 'Verifying...'
                  : isSetup
                  ? 'Set Password & Enter Dashboard'
                  : 'Sign In to Dashboard'}
              </span>
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-[#F5F2EB]/55">
            <a
              href="/menu"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/menu');
              }}
              className="hover:text-white underline"
            >
              View Public Menu
            </a>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/');
              }}
              className="hover:text-white underline"
            >
              99Grill Homepage
            </a>
          </div>
        </div>
      </div>
    );
  }

  // 2. AUTHENTICATED WORKSPACE
  const navItems: Array<{id: AdminTab; label: string; icon: typeof LayoutDashboard}> = [
    {id: 'overview', label: 'Overview', icon: LayoutDashboard},
    {id: 'products', label: 'Menu Items', icon: UtensilsCrossed},
    {id: 'categories', label: 'Categories', icon: FolderTree},
    {id: 'settings', label: 'Settings', icon: SettingsIcon},
  ];

  return (
    <div className="min-h-screen bg-[#0B0A09] text-[#F5F2EB] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-[#151311] border-b lg:border-b-0 lg:border-r border-white/10 p-5 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div className="font-display text-xl font-extrabold tracking-tight">
              99<span className="text-[#EA580C]">GRILL</span>{' '}
              <span className="text-xs font-mono-tabular font-normal text-[#F5F2EB]/60">
                Admin
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setToken(null);
                setAuthStatus((prev) => (prev ? {...prev, authenticated: false} : null));
              }}
              aria-label="Sign out"
              className="lg:hidden p-2 rounded-lg border border-white/10 text-[#F5F2EB]/70 hover:text-white cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <nav aria-label="Admin sections" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1.5">
            {navItems.map((nav) => {
              const Icon = nav.icon;
              const active = tab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setTab(nav.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#EA580C] text-white'
                      : 'text-[#F5F2EB]/75 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{nav.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 pt-4 border-t border-white/10 text-xs">
          <a
            href="/menu"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/menu');
            }}
            className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-[#F5F2EB]/85 transition-colors"
          >
            <span>Open Public /menu</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#F59E0B]" />
          </a>

          <button
            type="button"
            onClick={() => {
              setToken(null);
              setAuthStatus((prev) => (prev ? {...prev, authenticated: false} : null));
            }}
            className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/5 text-[#F5F2EB]/65 hover:text-white transition-colors cursor-pointer"
          >
            <span>Sign Out</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="px-6 py-4 bg-[#151311]/70 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono-tabular text-[#F59E0B]">
              99Grill Jordan · Private Management
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white capitalize">
              {tab === 'products' ? 'Menu Products' : tab}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/menu"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/menu');
              }}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/15 text-xs font-semibold text-[#F5F2EB]"
            >
              <span>Public /menu</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => {
                const defaultCat = data?.categories[0]?.id || 'cat-beef-burgers';
                setEditingItem(createEmptyItem(defaultCat));
                setItemDirty(false);
                setTab('products');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Menu Item</span>
            </button>
          </div>
        </header>

        {/* Feedback Banner */}
        {banner && (
          <div
            role="status"
            className={`mx-6 mt-5 px-4 py-3 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-4 ${
              banner.type === 'success'
                ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
                : 'bg-red-950/50 border-red-500/40 text-red-100'
            }`}
          >
            <div className="flex items-center gap-2">
              {banner.type === 'success' ? (
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              )}
              <span>{banner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Dismiss message"
              className="p-1 opacity-75 hover:opacity-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <main className="p-6 flex-1 space-y-6">
          {dataLoading && !data ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({length: 4}).map((_, i) => (
                <div
                  key={i}
                  className="h-28 rounded-xl bg-[#151311] border border-white/10 animate-pulse"
                />
              ))}
            </div>
          ) : !data ? null : (
            <>
              {/* OVERVIEW TAB */}
              {tab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    {[
                      {label: 'Total Products', value: data.stats.totalProducts, tone: 'text-white'},
                      {
                        label: 'Visible on /menu',
                        value: data.stats.visibleProducts,
                        tone: 'text-emerald-400',
                      },
                      {
                        label: 'Hidden from Public',
                        value: data.stats.hiddenProducts,
                        tone: 'text-amber-400',
                      },
                      {
                        label: 'Categories',
                        value: data.stats.totalCategories,
                        tone: 'text-[#F59E0B]',
                      },
                      {
                        label: 'PDF Review Flags',
                        value: data.stats.needsReviewCount,
                        tone: 'text-orange-400',
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-xl bg-[#151311] border border-white/10 p-5 space-y-1.5"
                      >
                        <div className="text-xs text-[#F5F2EB]/60">{stat.label}</div>
                        <div className={`font-display text-3xl font-extrabold tabular-nums ${stat.tone}`}>
                          {stat.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Flagged PDF Items for Owner Review */}
                  <div className="rounded-xl bg-[#151311] border border-white/10 overflow-hidden">
                    <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display text-lg font-bold text-white">
                          Items Flagged for Manual Review
                        </h2>
                        <p className="text-xs text-[#F5F2EB]/65">
                          Items where the 5-page menu PDF had duplicated text, missing descriptions,
                          or omitted meal pricing—preserved verbatim without guessing.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter('review');
                          setTab('products');
                        }}
                        className="text-xs font-semibold text-[#F59E0B] hover:underline cursor-pointer"
                      >
                        Filter in Products View
                      </button>
                    </div>

                    <div className="divide-y divide-white/10">
                      {data.items
                        .filter((i) => i.needsReview)
                        .map((item) => (
                          <div
                            key={item.id}
                            className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-0.5">
                              <div className="text-sm font-semibold text-white">
                                {item.nameEn}{' '}
                                <span className="text-xs font-normal text-[#F5F2EB]/55">
                                  ({categoryNameById.get(item.categoryId)})
                                </span>
                              </div>
                              <p className="text-xs text-amber-200/80">{item.reviewNote}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingItem(structuredClone(item));
                                setItemDirty(false);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white shrink-0 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit Item</span>
                            </button>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}

              {/* PRODUCTS TAB */}
              {tab === 'products' && (
                <div className="space-y-5">
                  {/* Filters */}
                  <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-[#151311] border border-white/10 rounded-xl p-4">
                    <div className="relative flex-1 max-w-sm">
                      <Search
                        className="w-4 h-4 text-[#F5F2EB]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search EN or Arabic name..."
                        className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#EA580C]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        aria-label="Filter by category"
                        className="px-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-[#EA580C]"
                      >
                        <option value="all">All Categories ({data.categories.length})</option>
                        {data.categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.nameEn}
                          </option>
                        ))}
                      </select>

                      <div className="inline-flex items-center p-0.5 rounded-lg bg-[#0B0A09] border border-white/15">
                        {(
                          [
                            {id: 'all', label: 'All'},
                            {id: 'visible', label: 'Visible'},
                            {id: 'hidden', label: 'Hidden'},
                            {id: 'review', label: 'Needs Review'},
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setStatusFilter(opt.id)}
                            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              statusFilter === opt.id
                                ? 'bg-[#EA580C] text-white'
                                : 'text-[#F5F2EB]/70 hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Table */}
                  <div className="rounded-xl bg-[#151311] border border-white/10 overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[780px]">
                      <thead>
                        <tr className="border-b border-white/10 text-xs font-mono-tabular text-[#F5F2EB]/60 bg-white/[0.02]">
                          <th className="py-3 px-4">Product</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Prices (JD)</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 text-sm">
                        {filteredItems.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-10 text-center text-[#F5F2EB]/60">
                              No items match current filters.
                            </td>
                          </tr>
                        ) : (
                          filteredItems.map((item) => {
                            const minPrice = getStartingPrice(item);
                            return (
                              <tr key={item.id} className="hover:bg-white/[0.02]">
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-lg bg-[#F7F6F3] overflow-hidden shrink-0 flex items-center justify-center">
                                      {item.imageUrl ? (
                                        <img
                                          src={item.imageUrl}
                                          alt={item.nameEn}
                                          className="w-full h-full object-contain p-1"
                                        />
                                      ) : (
                                        <UtensilsCrossed className="w-4 h-4 text-[#1C1917]/40" />
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <div className="font-semibold text-white flex items-center gap-1.5">
                                        <span className="truncate">{item.nameEn}</span>
                                        {item.spicy && (
                                          <Flame
                                            className="w-3.5 h-3.5 text-red-400 shrink-0"
                                            aria-label="Spicy"
                                          />
                                        )}
                                        {item.needsReview && (
                                          <AlertTriangle
                                            className="w-3.5 h-3.5 text-amber-400 shrink-0"
                                            aria-label="Needs manual review"
                                          />
                                        )}
                                      </div>
                                      {item.nameAr && (
                                        <div className="font-arabic text-xs text-[#F5F2EB]/65">
                                          {item.nameAr}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </td>

                                <td className="py-3 px-4 text-xs text-[#F5F2EB]/75">
                                  {categoryNameById.get(item.categoryId) || item.categoryId}
                                </td>

                                <td className="py-3 px-4 font-mono-tabular text-xs text-[#F59E0B]">
                                  {minPrice !== null ? `${formatJod(minPrice)} JD` : '—'}
                                  <span className="block text-[11px] text-[#F5F2EB]/50">
                                    {item.prices.length} tier(s)
                                  </span>
                                </td>

                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => void handleQuickToggleItem(item, 'visible')}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                                        item.visible
                                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                          : 'bg-white/5 text-[#F5F2EB]/60 border border-white/15'
                                      }`}
                                    >
                                      {item.visible ? (
                                        <>
                                          <Eye className="w-3 h-3" />
                                          <span>Visible</span>
                                        </>
                                      ) : (
                                        <>
                                          <EyeOff className="w-3 h-3" />
                                          <span>Hidden</span>
                                        </>
                                      )}
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => void handleQuickToggleItem(item, 'featured')}
                                      aria-label={
                                        item.featured ? 'Remove featured flag' : 'Mark as featured'
                                      }
                                      className={`p-1.5 rounded-md border cursor-pointer ${
                                        item.featured
                                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                                          : 'border-white/10 text-[#F5F2EB]/40 hover:text-white'
                                      }`}
                                    >
                                      <Star className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>

                                <td className="py-3 px-4 text-right">
                                  <div className="inline-flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingItem(structuredClone(item));
                                        setItemDirty(false);
                                      }}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                      <span>Edit</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDeleteTarget({
                                          kind: 'item',
                                          id: item.id,
                                          name: item.nameEn,
                                        })
                                      }
                                      aria-label={`Delete ${item.nameEn}`}
                                      className="p-1.5 rounded-lg border border-white/10 text-[#F5F2EB]/60 hover:text-red-400 hover:border-red-500/40 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* CATEGORIES TAB */}
              {tab === 'categories' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs sm:text-sm text-[#F5F2EB]/70">
                      Reorder categories as they appear on `/menu`, toggle visibility, or add new
                      menu sections. Deleting a category is blocked while it still contains items.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategory(createEmptyCategory());
                        setCategoryDirty(false);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-semibold text-white whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>New Category</span>
                    </button>
                  </div>

                  <div className="rounded-xl bg-[#151311] border border-white/10 divide-y divide-white/10">
                    {data.categories.map((cat, idx) => {
                      const count = categoryItemCounts.get(cat.id) ?? 0;
                      return (
                        <div
                          key={cat.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="flex flex-col gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => void handleMoveCategory(idx, -1)}
                                aria-label={`Move ${cat.nameEn} up`}
                                className="p-1 rounded border border-white/10 disabled:opacity-30 hover:bg-white/10 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === data.categories.length - 1}
                                onClick={() => void handleMoveCategory(idx, 1)}
                                aria-label={`Move ${cat.nameEn} down`}
                                className="p-1 rounded border border-white/10 disabled:opacity-30 hover:bg-white/10 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div>
                              <div className="font-display font-bold text-white flex flex-wrap items-baseline gap-2">
                                <span>{cat.nameEn}</span>
                                {cat.nameAr && (
                                  <span className="font-arabic text-sm text-[#F59E0B]">
                                    {cat.nameAr}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs font-mono-tabular text-[#F5F2EB]/60">
                                {count} item(s) · Order #{cat.sortOrder}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void handleToggleCategoryVisibility(cat)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                                cat.visible
                                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-white/5 text-[#F5F2EB]/60 border border-white/15'
                              }`}
                            >
                              {cat.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                              <span>{cat.visible ? 'Visible' : 'Hidden'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategory(structuredClone(cat));
                                setCategoryDirty(false);
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({
                                  kind: 'category',
                                  id: cat.id,
                                  name: cat.nameEn,
                                })
                              }
                              aria-label={`Delete category ${cat.nameEn}`}
                              className="p-2 rounded-lg border border-white/10 text-[#F5F2EB]/60 hover:text-red-400 hover:border-red-500/40 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SETTINGS TAB */}
              {tab === 'settings' && settingsDraft && (
                <form
                  onSubmit={(e) => void handleSaveSettings(e)}
                  className="max-w-4xl space-y-6 rounded-xl bg-[#151311] border border-white/10 p-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5">
                        Primary Ordering URL (Talabat / Direct)
                      </label>
                      <input
                        type="url"
                        value={settingsDraft.orderingUrl}
                        onChange={(e) => {
                          setSettingsDraft({...settingsDraft, orderingUrl: e.target.value});
                          setSettingsDirty(true);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5">
                        WhatsApp Ordering Link
                      </label>
                      <input
                        type="url"
                        value={settingsDraft.whatsappUrl}
                        onChange={(e) => {
                          setSettingsDraft({...settingsDraft, whatsappUrl: e.target.value});
                          setSettingsDirty(true);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5">
                        Contact Phone Display
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.phoneDisplay}
                        onChange={(e) => {
                          setSettingsDraft({...settingsDraft, phoneDisplay: e.target.value});
                          setSettingsDirty(true);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5">
                        Pinned ORDER NOW Label
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.primaryOrderLabelEn}
                        onChange={(e) => {
                          setSettingsDraft({...settingsDraft, primaryOrderLabelEn: e.target.value});
                          setSettingsDirty(true);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5">
                        Instagram URL
                      </label>
                      <input
                        type="url"
                        value={settingsDraft.instagramUrl}
                        onChange={(e) => {
                          setSettingsDraft({...settingsDraft, instagramUrl: e.target.value});
                          setSettingsDirty(true);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5">
                        Facebook URL
                      </label>
                      <input
                        type="url"
                        value={settingsDraft.facebookUrl}
                        onChange={(e) => {
                          setSettingsDraft({...settingsDraft, facebookUrl: e.target.value});
                          setSettingsDirty(true);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5">
                        Default Public /menu Language
                      </label>
                      <select
                        value={settingsDraft.defaultMenuLanguage}
                        onChange={(e) => {
                          setSettingsDraft({
                            ...settingsDraft,
                            defaultMenuLanguage: e.target.value as MenuLanguageMode,
                          });
                          setSettingsDirty(true);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                      >
                        <option value="both">Bilingual (EN + Arabic)</option>
                        <option value="en">English Only</option>
                        <option value="ar">Arabic Only (RTL)</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5">
                          Currency (EN)
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.currencyLabelEn}
                          onChange={(e) => {
                            setSettingsDraft({...settingsDraft, currencyLabelEn: e.target.value});
                            setSettingsDirty(true);
                          }}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1.5">
                          Currency (AR)
                        </label>
                        <input
                          type="text"
                          dir="rtl"
                          value={settingsDraft.currencyLabelAr}
                          onChange={(e) => {
                            setSettingsDraft({...settingsDraft, currencyLabelAr: e.target.value});
                            setSettingsDirty(true);
                          }}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Brand Logo & Social Share Preview Uploaders */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-white/10">
                    {(
                      [
                        {
                          field: 'logoUrl' as const,
                          label: 'Custom Brand Logo (Navbar)',
                          helper: 'Leave empty to use default 99GRILL wordmark.',
                        },
                        {
                          field: 'socialPreviewUrl' as const,
                          label: 'Social Preview Image (og:image)',
                          helper: 'Recommended 1280×720 JPEG/PNG/WEBP.',
                        },
                      ] as const
                    ).map((media) => {
                      const val = settingsDraft[media.field];
                      return (
                        <div
                          key={media.field}
                          className="p-4 rounded-xl bg-[#0B0A09] border border-white/10 space-y-3"
                        >
                          <div className="text-xs font-semibold text-white">{media.label}</div>
                          <div className="text-[11px] text-[#F5F2EB]/55">{media.helper}</div>
                          {val && (
                            <img
                              src={val}
                              alt={media.label}
                              className="h-24 w-full object-contain rounded-lg bg-[#151311] p-2"
                            />
                          )}
                          <div className="flex items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer">
                              <Upload className="w-3.5 h-3.5" />
                              <span>
                                {settingsUploadingField === media.field
                                  ? 'Uploading...'
                                  : 'Upload Image'}
                              </span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  setSettingsUploadingField(media.field);
                                  try {
                                    const url = await uploadImage(file);
                                    setSettingsDraft({...settingsDraft, [media.field]: url});
                                    setSettingsDirty(true);
                                    notify('success', 'Uploaded image. Click Save Settings to apply.');
                                  } catch (err) {
                                    notify(
                                      'error',
                                      err instanceof Error ? err.message : 'Upload failed.'
                                    );
                                  } finally {
                                    setSettingsUploadingField(null);
                                  }
                                }}
                              />
                            </label>
                            {val && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSettingsDraft({...settingsDraft, [media.field]: ''});
                                  setSettingsDirty(true);
                                }}
                                className="px-3 py-2 rounded-lg border border-white/15 text-xs text-[#F5F2EB]/75 hover:text-white cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <span className="text-xs text-[#F5F2EB]/60">
                      {settingsDirty ? 'You have unsaved settings changes.' : 'Settings synced.'}
                    </span>
                    <button
                      type="submit"
                      disabled={settingsSaving}
                      className="px-6 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-sm font-semibold text-white cursor-pointer"
                    >
                      {settingsSaving ? 'Saving...' : 'Save Settings'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </main>
      </div>

      {/* PRODUCT ADD / EDIT MODAL */}
      {editingItem && data && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={tryCloseItemEditor}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Edit Menu Item"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#151311] border border-white/15 shadow-2xl"
          >
            <div className="sticky top-0 z-10 px-6 py-4 bg-[#151311]/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                {editingItem.id ? `Edit: ${editingItem.nameEn}` : 'Create New Menu Item'}
              </h2>
              <button
                type="button"
                onClick={tryCloseItemEditor}
                aria-label="Close editor"
                className="p-2 rounded-lg hover:bg-white/10 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSaveItem(e)} className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1">
                    English Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingItem.nameEn}
                    onChange={(e) => {
                      setEditingItem({...editingItem, nameEn: e.target.value});
                      setItemDirty(true);
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1">
                    Arabic Name
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={editingItem.nameAr}
                    onChange={(e) => {
                      setEditingItem({...editingItem, nameAr: e.target.value});
                      setItemDirty(true);
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white font-arabic"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1">
                    Category
                  </label>
                  <select
                    value={editingItem.categoryId}
                    onChange={(e) => {
                      setEditingItem({...editingItem, categoryId: e.target.value});
                      setItemDirty(true);
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                  >
                    {data.categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1">
                    Pricing Layout Mode
                  </label>
                  <select
                    value={editingItem.pricingMode}
                    onChange={(e) => {
                      setEditingItem({
                        ...editingItem,
                        pricingMode: e.target.value as PricingMode,
                      });
                      setItemDirty(true);
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                  >
                    <option value="tiered-matrix">Multi-Tier Matrix (Sizes / Weights)</option>
                    <option value="product-meal">Product vs Meal</option>
                    <option value="single">Single Fixed Price</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1">
                    English Description
                  </label>
                  <textarea
                    rows={3}
                    value={editingItem.descriptionEn}
                    onChange={(e) => {
                      setEditingItem({...editingItem, descriptionEn: e.target.value});
                      setItemDirty(true);
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1">
                    Arabic Description
                  </label>
                  <textarea
                    rows={3}
                    dir="rtl"
                    value={editingItem.descriptionAr}
                    onChange={(e) => {
                      setEditingItem({...editingItem, descriptionAr: e.target.value});
                      setItemDirty(true);
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white font-arabic"
                  />
                </div>
              </div>

              {/* Image Upload & Preview */}
              <div className="p-4 rounded-xl bg-[#0B0A09] border border-white/10 space-y-3">
                <div className="text-xs font-mono-tabular text-[#F59E0B]">Product Image</div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-28 h-24 rounded-lg bg-[#F7F6F3] overflow-hidden shrink-0 flex items-center justify-center">
                    {editingItem.imageUrl ? (
                      <img
                        src={editingItem.imageUrl}
                        alt={editingItem.nameEn || 'Preview'}
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      <UtensilsCrossed className="w-6 h-6 text-[#1C1917]/35" />
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={editingItem.imageUrl}
                      onChange={(e) => {
                        setEditingItem({...editingItem, imageUrl: e.target.value});
                        setItemDirty(true);
                      }}
                      placeholder="/assets/menu/... or /uploads/..."
                      className="w-full px-3 py-2 rounded-lg bg-[#151311] border border-white/15 text-xs text-white"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{itemUploading ? 'Uploading...' : 'Upload Photo'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setItemUploading(true);
                            try {
                              const url = await uploadImage(file);
                              setEditingItem((prev) =>
                                prev ? {...prev, imageUrl: url} : prev
                              );
                              setItemDirty(true);
                              notify('success', 'Uploaded photo to server.');
                            } catch (err) {
                              notify(
                                'error',
                                err instanceof Error ? err.message : 'Upload failed.'
                              );
                            } finally {
                              setItemUploading(false);
                            }
                          }}
                        />
                      </label>

                      {editingItem.imageUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem({...editingItem, imageUrl: ''});
                            setItemDirty(true);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-[#F5F2EB]/75 hover:text-white cursor-pointer"
                        >
                          Remove Image
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Multi-Tier Pricing Editor */}
              <div className="p-4 rounded-xl bg-[#0B0A09] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-mono-tabular text-[#F59E0B]">
                    Pricing Tiers (Product vs Meal in JD)
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextTier: PriceTier = {
                        id: `tier-${Date.now().toString(36)}`,
                        labelEn: 'Option',
                        labelAr: '',
                        productPrice: null,
                        mealPrice: null,
                      };
                      setEditingItem({
                        ...editingItem,
                        prices: [...editingItem.prices, nextTier],
                      });
                      setItemDirty(true);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Tier</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {editingItem.prices.map((tier, idx) => (
                    <div
                      key={tier.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#151311] p-2.5 rounded-lg border border-white/10"
                    >
                      <input
                        type="text"
                        placeholder="Label EN (e.g. 150gm)"
                        value={tier.labelEn}
                        onChange={(e) => {
                          const next = [...editingItem.prices];
                          next[idx] = {...tier, labelEn: e.target.value};
                          setEditingItem({...editingItem, prices: next});
                          setItemDirty(true);
                        }}
                        className="sm:col-span-3 px-2.5 py-1.5 rounded bg-[#0B0A09] border border-white/15 text-xs text-white"
                      />
                      <input
                        type="text"
                        dir="rtl"
                        placeholder="AR (e.g. 150 غم)"
                        value={tier.labelAr}
                        onChange={(e) => {
                          const next = [...editingItem.prices];
                          next[idx] = {...tier, labelAr: e.target.value};
                          setEditingItem({...editingItem, prices: next});
                          setItemDirty(true);
                        }}
                        className="sm:col-span-3 px-2.5 py-1.5 rounded bg-[#0B0A09] border border-white/15 text-xs text-white font-arabic"
                      />
                      <input
                        type="number"
                        step="0.05"
                        min="0"
                        placeholder="Product JD"
                        value={tier.productPrice ?? ''}
                        onChange={(e) => {
                          const next = [...editingItem.prices];
                          next[idx] = {
                            ...tier,
                            productPrice: e.target.value === '' ? null : Number(e.target.value),
                          };
                          setEditingItem({...editingItem, prices: next});
                          setItemDirty(true);
                        }}
                        className="sm:col-span-2 px-2.5 py-1.5 rounded bg-[#0B0A09] border border-white/15 text-xs text-white font-mono-tabular"
                      />
                      <input
                        type="number"
                        step="0.05"
                        min="0"
                        placeholder="Meal JD"
                        value={tier.mealPrice ?? ''}
                        onChange={(e) => {
                          const next = [...editingItem.prices];
                          next[idx] = {
                            ...tier,
                            mealPrice: e.target.value === '' ? null : Number(e.target.value),
                          };
                          setEditingItem({...editingItem, prices: next});
                          setItemDirty(true);
                        }}
                        className="sm:col-span-3 px-2.5 py-1.5 rounded bg-[#0B0A09] border border-white/15 text-xs text-white font-mono-tabular"
                      />
                      <button
                        type="button"
                        disabled={editingItem.prices.length <= 1}
                        onClick={() => {
                          const next = editingItem.prices.filter((_, i) => i !== idx);
                          setEditingItem({...editingItem, prices: next});
                          setItemDirty(true);
                        }}
                        aria-label="Remove tier"
                        className="sm:col-span-1 p-1.5 rounded text-[#F5F2EB]/60 hover:text-red-400 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flags & Review Note */}
              <div className="space-y-3">
                <div className="flex flex-wrap gap-4 text-xs">
                  {(
                    [
                      {key: 'visible', label: 'Visible on Public /menu'},
                      {key: 'featured', label: 'Featured Item'},
                      {key: 'spicy', label: 'Spicy'},
                      {key: 'needsReview', label: 'Flagged for Manual Review'},
                    ] as const
                  ).map((flag) => (
                    <label key={flag.key} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingItem[flag.key]}
                        onChange={(e) => {
                          setEditingItem({...editingItem, [flag.key]: e.target.checked});
                          setItemDirty(true);
                        }}
                        className="rounded border-white/25 accent-[#EA580C]"
                      />
                      <span>{flag.label}</span>
                    </label>
                  ))}
                </div>

                {editingItem.needsReview && (
                  <div>
                    <label className="block text-xs font-mono-tabular text-amber-300 mb-1">
                      Review Note
                    </label>
                    <input
                      type="text"
                      value={editingItem.reviewNote}
                      onChange={(e) => {
                        setEditingItem({...editingItem, reviewNote: e.target.value});
                        setItemDirty(true);
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-[#0B0A09] border border-amber-500/40 text-xs text-amber-100"
                    />
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={tryCloseItemEditor}
                  className="px-4 py-2 rounded-xl border border-white/15 text-sm text-[#F5F2EB]/80 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={itemSaving}
                  className="px-6 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-sm font-semibold text-white cursor-pointer"
                >
                  {itemSaving ? 'Saving...' : 'Save Menu Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY EDITOR MODAL */}
      {editingCategory && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingCategory(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Edit Category"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl bg-[#151311] border border-white/15 p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                {editingCategory.id ? `Edit Category` : 'New Category'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                className="p-2 rounded-lg hover:bg-white/10 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSaveCategory(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1">
                    Name (EN) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCategory.nameEn}
                    onChange={(e) => {
                      setEditingCategory({...editingCategory, nameEn: e.target.value});
                      setCategoryDirty(true);
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1">
                    Name (AR)
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={editingCategory.nameAr}
                    onChange={(e) => {
                      setEditingCategory({...editingCategory, nameAr: e.target.value});
                      setCategoryDirty(true);
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white font-arabic"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1">
                  Subtitle (EN)
                </label>
                <input
                  type="text"
                  value={editingCategory.subtitleEn}
                  onChange={(e) => {
                    setEditingCategory({...editingCategory, subtitleEn: e.target.value});
                    setCategoryDirty(true);
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1">
                  Subtitle (AR)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={editingCategory.subtitleAr}
                  onChange={(e) => {
                    setEditingCategory({...editingCategory, subtitleAr: e.target.value});
                    setCategoryDirty(true);
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white font-arabic"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1">
                  Category Banner Note (EN)
                </label>
                <input
                  type="text"
                  value={editingCategory.bannerNoteEn}
                  onChange={(e) => {
                    setEditingCategory({...editingCategory, bannerNoteEn: e.target.value});
                    setCategoryDirty(true);
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-tabular text-[#F5F2EB]/70 mb-1">
                  Category Banner Note (AR)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={editingCategory.bannerNoteAr}
                  onChange={(e) => {
                    setEditingCategory({...editingCategory, bannerNoteAr: e.target.value});
                    setCategoryDirty(true);
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0A09] border border-white/15 text-sm text-white font-arabic"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="px-4 py-2 rounded-xl border border-white/15 text-sm text-[#F5F2EB]/80 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={categorySaving}
                  className="px-5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-sm font-semibold text-white cursor-pointer"
                >
                  {categorySaving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UNSAVED CHANGES CONFIRM */}
      {confirmDiscardOpen && (
        <div className="fixed inset-0 z-[90] bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#151311] border border-white/15 p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">Discard unsaved edits?</h3>
            <p className="text-sm text-[#F5F2EB]/70">
              You have unsaved changes on this menu item. Closing now will discard them.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDiscardOpen(false)}
                className="px-4 py-2 rounded-lg border border-white/15 text-xs font-semibold text-white cursor-pointer"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDiscardOpen(false);
                  setItemDirty(false);
                  setEditingItem(null);
                }}
                className="px-4 py-2 rounded-lg bg-red-600 text-xs font-semibold text-white cursor-pointer"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[90] bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#151311] border border-white/15 p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">
              Confirm Delete {deleteTarget.kind === 'category' ? 'Category' : 'Item'}
            </h3>
            <p className="text-sm text-[#F5F2EB]/75">
              Are you sure you want to permanently remove <strong>{deleteTarget.name}</strong>?
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-white/15 text-xs font-semibold text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-semibold text-white cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
