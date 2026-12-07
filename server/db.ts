import fs from 'fs';
import path from 'path';
import {DatabaseSync} from 'node:sqlite';
import {
  DEFAULT_SETTINGS,
  type AdminMenuPayload,
  type MenuCategoryRecord,
  type MenuItemRecord,
  type PriceTier,
  type PublicMenuPayload,
  type RestaurantSettings,
} from '../shared/menuTypes.ts';
import {SEED_CATEGORIES, SEED_ITEMS} from './seedData.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_PATH = path.join(DATA_DIR, '99grill.sqlite');

fs.mkdirSync(DATA_DIR, {recursive: true});
fs.mkdirSync(UPLOADS_DIR, {recursive: true});

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    nameEn TEXT NOT NULL,
    nameAr TEXT NOT NULL DEFAULT '',
    subtitleEn TEXT NOT NULL DEFAULT '',
    subtitleAr TEXT NOT NULL DEFAULT '',
    bannerNoteEn TEXT NOT NULL DEFAULT '',
    bannerNoteAr TEXT NOT NULL DEFAULT '',
    sortOrder INTEGER NOT NULL DEFAULT 0,
    visible INTEGER NOT NULL DEFAULT 1,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS items (
    id TEXT PRIMARY KEY,
    categoryId TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    nameEn TEXT NOT NULL,
    nameAr TEXT NOT NULL DEFAULT '',
    descriptionEn TEXT NOT NULL DEFAULT '',
    descriptionAr TEXT NOT NULL DEFAULT '',
    badgeEn TEXT NOT NULL DEFAULT '',
    badgeAr TEXT NOT NULL DEFAULT '',
    spicy INTEGER NOT NULL DEFAULT 0,
    featured INTEGER NOT NULL DEFAULT 0,
    visible INTEGER NOT NULL DEFAULT 1,
    sortOrder INTEGER NOT NULL DEFAULT 0,
    imageUrl TEXT NOT NULL DEFAULT '',
    pricingMode TEXT NOT NULL DEFAULT 'tiered-matrix',
    pricesJson TEXT NOT NULL DEFAULT '[]',
    extraNoteEn TEXT NOT NULL DEFAULT '',
    extraNoteAr TEXT NOT NULL DEFAULT '',
    needsReview INTEGER NOT NULL DEFAULT 0,
    reviewNote TEXT NOT NULL DEFAULT '',
    updatedAt TEXT NOT NULL,
    FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE RESTRICT
  );

  CREATE TABLE IF NOT EXISTS settings (
    id TEXT PRIMARY KEY,
    dataJson TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_auth (
    id TEXT PRIMARY KEY,
    passwordHash TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );
`);

function slugify(value: string): string {
  const cleaned = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `item-${Date.now()}`;
}

function seedDatabaseIfEmpty(): void {
  const catCountRow = db.prepare('SELECT COUNT(*) AS count FROM categories').get() as {
    count: number;
  };
  if (catCountRow.count === 0) {
    const insertCat = db.prepare(`
      INSERT INTO categories (
        id, slug, nameEn, nameAr, subtitleEn, subtitleAr,
        bannerNoteEn, bannerNoteAr, sortOrder, visible, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertItem = db.prepare(`
      INSERT INTO items (
        id, categoryId, slug, nameEn, nameAr, descriptionEn, descriptionAr,
        badgeEn, badgeAr, spicy, featured, visible, sortOrder, imageUrl,
        pricingMode, pricesJson, extraNoteEn, extraNoteAr, needsReview, reviewNote, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    db.exec('BEGIN');
    try {
      for (const cat of SEED_CATEGORIES) {
        insertCat.run(
          cat.id,
          cat.slug,
          cat.nameEn,
          cat.nameAr,
          cat.subtitleEn,
          cat.subtitleAr,
          cat.bannerNoteEn,
          cat.bannerNoteAr,
          cat.sortOrder,
          cat.visible ? 1 : 0,
          cat.updatedAt
        );
      }

      for (const item of SEED_ITEMS) {
        insertItem.run(
          item.id,
          item.categoryId,
          item.slug,
          item.nameEn,
          item.nameAr,
          item.descriptionEn,
          item.descriptionAr,
          item.badgeEn,
          item.badgeAr,
          item.spicy ? 1 : 0,
          item.featured ? 1 : 0,
          item.visible ? 1 : 0,
          item.sortOrder,
          item.imageUrl,
          item.pricingMode,
          JSON.stringify(item.prices),
          item.extraNoteEn,
          item.extraNoteAr,
          item.needsReview ? 1 : 0,
          item.reviewNote,
          item.updatedAt
        );
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  const settingsRow = db.prepare('SELECT id FROM settings WHERE id = ?').get('default');
  if (!settingsRow) {
    db.prepare('INSERT INTO settings (id, dataJson, updatedAt) VALUES (?, ?, ?)').run(
      'default',
      JSON.stringify(DEFAULT_SETTINGS),
      DEFAULT_SETTINGS.updatedAt
    );
  }
}

seedDatabaseIfEmpty();

interface RawCategoryRow {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  subtitleEn: string;
  subtitleAr: string;
  bannerNoteEn: string;
  bannerNoteAr: string;
  sortOrder: number;
  visible: number;
  updatedAt: string;
}

interface RawItemRow {
  id: string;
  categoryId: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  badgeEn: string;
  badgeAr: string;
  spicy: number;
  featured: number;
  visible: number;
  sortOrder: number;
  imageUrl: string;
  pricingMode: string;
  pricesJson: string;
  extraNoteEn: string;
  extraNoteAr: string;
  needsReview: number;
  reviewNote: string;
  updatedAt: string;
}

function mapCategoryRow(row: RawCategoryRow): MenuCategoryRecord {
  return {
    id: row.id,
    slug: row.slug,
    nameEn: row.nameEn,
    nameAr: row.nameAr,
    subtitleEn: row.subtitleEn,
    subtitleAr: row.subtitleAr,
    bannerNoteEn: row.bannerNoteEn,
    bannerNoteAr: row.bannerNoteAr,
    sortOrder: Number(row.sortOrder),
    visible: Boolean(row.visible),
    updatedAt: row.updatedAt,
  };
}

function mapItemRow(row: RawItemRow): MenuItemRecord {
  let prices: PriceTier[] = [];
  try {
    const parsed = JSON.parse(row.pricesJson);
    if (Array.isArray(parsed)) {
      prices = parsed;
    }
  } catch {
    prices = [];
  }

  return {
    id: row.id,
    categoryId: row.categoryId,
    slug: row.slug,
    nameEn: row.nameEn,
    nameAr: row.nameAr,
    descriptionEn: row.descriptionEn,
    descriptionAr: row.descriptionAr,
    badgeEn: row.badgeEn,
    badgeAr: row.badgeAr,
    spicy: Boolean(row.spicy),
    featured: Boolean(row.featured),
    visible: Boolean(row.visible),
    sortOrder: Number(row.sortOrder),
    imageUrl: row.imageUrl,
    pricingMode: (row.pricingMode as MenuItemRecord['pricingMode']) || 'tiered-matrix',
    prices,
    extraNoteEn: row.extraNoteEn,
    extraNoteAr: row.extraNoteAr,
    needsReview: Boolean(row.needsReview),
    reviewNote: row.reviewNote,
    updatedAt: row.updatedAt,
  };
}

export function getSettings(): RestaurantSettings {
  const row = db
    .prepare('SELECT dataJson, updatedAt FROM settings WHERE id = ?')
    .get('default') as {dataJson: string; updatedAt: string} | undefined;
  if (!row) {
    return DEFAULT_SETTINGS;
  }
  try {
    const parsed = JSON.parse(row.dataJson) as Partial<RestaurantSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      updatedAt: row.updatedAt || parsed.updatedAt || DEFAULT_SETTINGS.updatedAt,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function updateSettings(patch: Partial<RestaurantSettings>): RestaurantSettings {
  const current = getSettings();
  const now = new Date().toISOString();
  const next: RestaurantSettings = {
    ...current,
    ...patch,
    updatedAt: now,
  };
  db.prepare(
    'INSERT INTO settings (id, dataJson, updatedAt) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET dataJson = excluded.dataJson, updatedAt = excluded.updatedAt'
  ).run('default', JSON.stringify(next), now);
  return next;
}

export function getPublicMenu(): PublicMenuPayload {
  const categories = (
    db
      .prepare('SELECT * FROM categories WHERE visible = 1 ORDER BY sortOrder ASC, nameEn ASC')
      .all() as unknown as RawCategoryRow[]
  ).map(mapCategoryRow);

  const visibleCatIds = new Set(categories.map((c) => c.id));
  const items = (
    db
      .prepare('SELECT * FROM items WHERE visible = 1 ORDER BY sortOrder ASC, nameEn ASC')
      .all() as unknown as RawItemRow[]
  )
    .map(mapItemRow)
    .filter((item) => visibleCatIds.has(item.categoryId));

  return {
    categories,
    items,
    settings: getSettings(),
  };
}

export function getAdminMenu(): AdminMenuPayload {
  const categories = (
    db
      .prepare('SELECT * FROM categories ORDER BY sortOrder ASC, nameEn ASC')
      .all() as unknown as RawCategoryRow[]
  ).map(mapCategoryRow);

  const items = (
    db
      .prepare('SELECT * FROM items ORDER BY sortOrder ASC, nameEn ASC')
      .all() as unknown as RawItemRow[]
  ).map(mapItemRow);

  const visibleProducts = items.filter((item) => item.visible).length;
  const needsReviewCount = items.filter((item) => item.needsReview).length;
  const allTimestamps = [
    ...categories.map((c) => c.updatedAt),
    ...items.map((i) => i.updatedAt),
  ].sort();

  return {
    categories,
    items,
    settings: getSettings(),
    stats: {
      totalProducts: items.length,
      visibleProducts,
      hiddenProducts: items.length - visibleProducts,
      totalCategories: categories.length,
      needsReviewCount,
      lastUpdatedAt: allTimestamps.length > 0 ? allTimestamps[allTimestamps.length - 1] : null,
    },
  };
}

export function upsertCategory(
  input: Partial<MenuCategoryRecord> & {nameEn: string}
): MenuCategoryRecord {
  const now = new Date().toISOString();
  const id = input.id?.trim() || `cat-${slugify(input.nameEn)}-${Date.now().toString(36)}`;
  const existing = db
    .prepare('SELECT * FROM categories WHERE id = ?')
    .get(id) as RawCategoryRow | undefined;

  let baseSlug = slugify(input.slug?.trim() || input.nameEn);
  const slugConflict = db
    .prepare('SELECT id FROM categories WHERE slug = ? AND id != ?')
    .get(baseSlug, id) as {id: string} | undefined;
  if (slugConflict) {
    baseSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
  }

  let sortOrder = input.sortOrder;
  if (typeof sortOrder !== 'number' || Number.isNaN(sortOrder)) {
    if (existing) {
      sortOrder = existing.sortOrder;
    } else {
      const maxRow = db
        .prepare('SELECT COALESCE(MAX(sortOrder), 0) AS maxOrder FROM categories')
        .get() as {maxOrder: number};
      sortOrder = Number(maxRow.maxOrder) + 1;
    }
  }

  const record: MenuCategoryRecord = {
    id,
    slug: baseSlug,
    nameEn: input.nameEn.trim(),
    nameAr: (input.nameAr ?? existing?.nameAr ?? '').trim(),
    subtitleEn: (input.subtitleEn ?? existing?.subtitleEn ?? '').trim(),
    subtitleAr: (input.subtitleAr ?? existing?.subtitleAr ?? '').trim(),
    bannerNoteEn: (input.bannerNoteEn ?? existing?.bannerNoteEn ?? '').trim(),
    bannerNoteAr: (input.bannerNoteAr ?? existing?.bannerNoteAr ?? '').trim(),
    sortOrder,
    visible: input.visible !== undefined ? Boolean(input.visible) : existing ? Boolean(existing.visible) : true,
    updatedAt: now,
  };

  db.prepare(`
    INSERT INTO categories (
      id, slug, nameEn, nameAr, subtitleEn, subtitleAr,
      bannerNoteEn, bannerNoteAr, sortOrder, visible, updatedAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      slug = excluded.slug,
      nameEn = excluded.nameEn,
      nameAr = excluded.nameAr,
      subtitleEn = excluded.subtitleEn,
      subtitleAr = excluded.subtitleAr,
      bannerNoteEn = excluded.bannerNoteEn,
      bannerNoteAr = excluded.bannerNoteAr,
      sortOrder = excluded.sortOrder,
      visible = excluded.visible,
      updatedAt = excluded.updatedAt
  `).run(
    record.id,
    record.slug,
    record.nameEn,
    record.nameAr,
    record.subtitleEn,
    record.subtitleAr,
    record.bannerNoteEn,
    record.bannerNoteAr,
    record.sortOrder,
    record.visible ? 1 : 0,
    record.updatedAt
  );

  return record;
}

export function reorderCategories(orderedIds: string[]): MenuCategoryRecord[] {
  const now = new Date().toISOString();
  const stmt = db.prepare('UPDATE categories SET sortOrder = ?, updatedAt = ? WHERE id = ?');
  db.exec('BEGIN');
  try {
    orderedIds.forEach((id, idx) => {
      stmt.run(idx + 1, now, id);
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return (
    db
      .prepare('SELECT * FROM categories ORDER BY sortOrder ASC, nameEn ASC')
      .all() as unknown as RawCategoryRow[]
  ).map(mapCategoryRow);
}

export function deleteCategory(id: string): {ok: true} | {ok: false; reason: string; count: number} {
  const itemCount = db
    .prepare('SELECT COUNT(*) AS count FROM items WHERE categoryId = ?')
    .get(id) as {count: number};
  if (itemCount.count > 0) {
    return {
      ok: false,
      reason: `Cannot delete this category while it still contains ${itemCount.count} menu item(s). Move or delete those items first, or hide the category instead.`,
      count: Number(itemCount.count),
    };
  }
  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  return {ok: true};
}

export function upsertItem(
  input: Partial<MenuItemRecord> & {nameEn: string; categoryId: string}
): MenuItemRecord {
  const now = new Date().toISOString();
  const id = input.id?.trim() || `item-${slugify(input.nameEn)}-${Date.now().toString(36)}`;
  const existing = db
    .prepare('SELECT * FROM items WHERE id = ?')
    .get(id) as RawItemRow | undefined;

  let baseSlug = slugify(input.slug?.trim() || input.nameEn);
  const slugConflict = db
    .prepare('SELECT id FROM items WHERE slug = ? AND id != ?')
    .get(baseSlug, id) as {id: string} | undefined;
  if (slugConflict) {
    baseSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
  }

  let sortOrder = input.sortOrder;
  if (typeof sortOrder !== 'number' || Number.isNaN(sortOrder)) {
    if (existing) {
      sortOrder = existing.sortOrder;
    } else {
      const maxRow = db
        .prepare('SELECT COALESCE(MAX(sortOrder), 0) AS maxOrder FROM items WHERE categoryId = ?')
        .get(input.categoryId) as {maxOrder: number};
      sortOrder = Number(maxRow.maxOrder) + 1;
    }
  }

  const parsedExisting = existing ? mapItemRow(existing) : null;
  const prices: PriceTier[] = Array.isArray(input.prices)
    ? input.prices.map((tier, index) => ({
        id: tier.id?.trim() || `tier-${index + 1}`,
        labelEn: String(tier.labelEn ?? '').trim() || 'Standard',
        labelAr: String(tier.labelAr ?? '').trim(),
        productPrice:
          tier.productPrice === null || tier.productPrice === undefined || tier.productPrice === ('' as unknown)
            ? null
            : Number(tier.productPrice),
        mealPrice:
          tier.mealPrice === null || tier.mealPrice === undefined || tier.mealPrice === ('' as unknown)
            ? null
            : Number(tier.mealPrice),
        noteEn: tier.noteEn ? String(tier.noteEn).trim() : undefined,
        noteAr: tier.noteAr ? String(tier.noteAr).trim() : undefined,
      }))
    : parsedExisting?.prices ?? [];

  const record: MenuItemRecord = {
    id,
    categoryId: input.categoryId,
    slug: baseSlug,
    nameEn: input.nameEn.trim(),
    nameAr: (input.nameAr ?? parsedExisting?.nameAr ?? '').trim(),
    descriptionEn: (input.descriptionEn ?? parsedExisting?.descriptionEn ?? '').trim(),
    descriptionAr: (input.descriptionAr ?? parsedExisting?.descriptionAr ?? '').trim(),
    badgeEn: (input.badgeEn ?? parsedExisting?.badgeEn ?? '').trim(),
    badgeAr: (input.badgeAr ?? parsedExisting?.badgeAr ?? '').trim(),
    spicy: input.spicy !== undefined ? Boolean(input.spicy) : parsedExisting?.spicy ?? false,
    featured: input.featured !== undefined ? Boolean(input.featured) : parsedExisting?.featured ?? false,
    visible: input.visible !== undefined ? Boolean(input.visible) : parsedExisting?.visible ?? true,
    sortOrder,
    imageUrl: (input.imageUrl ?? parsedExisting?.imageUrl ?? '').trim(),
    pricingMode: input.pricingMode ?? parsedExisting?.pricingMode ?? 'tiered-matrix',
    prices,
    extraNoteEn: (input.extraNoteEn ?? parsedExisting?.extraNoteEn ?? '').trim(),
    extraNoteAr: (input.extraNoteAr ?? parsedExisting?.extraNoteAr ?? '').trim(),
    needsReview:
      input.needsReview !== undefined ? Boolean(input.needsReview) : parsedExisting?.needsReview ?? false,
    reviewNote: (input.reviewNote ?? parsedExisting?.reviewNote ?? '').trim(),
    updatedAt: now,
  };

  db.prepare(`
    INSERT INTO items (
      id, categoryId, slug, nameEn, nameAr, descriptionEn, descriptionAr,
      badgeEn, badgeAr, spicy, featured, visible, sortOrder, imageUrl,
      pricingMode, pricesJson, extraNoteEn, extraNoteAr, needsReview, reviewNote, updatedAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      categoryId = excluded.categoryId,
      slug = excluded.slug,
      nameEn = excluded.nameEn,
      nameAr = excluded.nameAr,
      descriptionEn = excluded.descriptionEn,
      descriptionAr = excluded.descriptionAr,
      badgeEn = excluded.badgeEn,
      badgeAr = excluded.badgeAr,
      spicy = excluded.spicy,
      featured = excluded.featured,
      visible = excluded.visible,
      sortOrder = excluded.sortOrder,
      imageUrl = excluded.imageUrl,
      pricingMode = excluded.pricingMode,
      pricesJson = excluded.pricesJson,
      extraNoteEn = excluded.extraNoteEn,
      extraNoteAr = excluded.extraNoteAr,
      needsReview = excluded.needsReview,
      reviewNote = excluded.reviewNote,
      updatedAt = excluded.updatedAt
  `).run(
    record.id,
    record.categoryId,
    record.slug,
    record.nameEn,
    record.nameAr,
    record.descriptionEn,
    record.descriptionAr,
    record.badgeEn,
    record.badgeAr,
    record.spicy ? 1 : 0,
    record.featured ? 1 : 0,
    record.visible ? 1 : 0,
    record.sortOrder,
    record.imageUrl,
    record.pricingMode,
    JSON.stringify(record.prices),
    record.extraNoteEn,
    record.extraNoteAr,
    record.needsReview ? 1 : 0,
    record.reviewNote,
    record.updatedAt
  );

  return record;
}

export function deleteItem(id: string): boolean {
  const result = db.prepare('DELETE FROM items WHERE id = ?').run(id);
  return Number(result.changes) > 0;
}

export function getSavedAdminHash(): string | null {
  const row = db
    .prepare('SELECT passwordHash FROM admin_auth WHERE id = ?')
    .get('owner') as {passwordHash: string} | undefined;
  return row?.passwordHash ?? null;
}

export function saveInitialAdminHashIfEmpty(passwordHash: string): boolean {
  const existing = getSavedAdminHash();
  if (existing) {
    return false;
  }
  const now = new Date().toISOString();
  const result = db
    .prepare('INSERT OR IGNORE INTO admin_auth (id, passwordHash, updatedAt) VALUES (?, ?, ?)')
    .run('owner', passwordHash, now);
  return Number(result.changes) > 0;
}
