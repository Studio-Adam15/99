import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express from 'express';
import {createServer as createViteServer} from 'vite';
import {
  isSafeActionUrl,
  type MenuCategoryRecord,
  type MenuItemRecord,
  type RestaurantSettings,
} from './shared/menuTypes.ts';
import {
  deleteCategory,
  deleteItem,
  getAdminMenu,
  getPublicMenu,
  getSettings,
  reorderCategories,
  UPLOADS_DIR,
  updateSettings,
  upsertCategory,
  upsertItem,
} from './server/db.ts';
import {
  getAuthStatus,
  handleAdminLogin,
  handleInitialSetup,
  requireAdminAuth,
} from './server/auth.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_IMAGE_MIMES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

function hasValidImageSignature(buf: Buffer, ext: string): boolean {
  if (buf.length < 12) return false;
  if (ext === '.jpg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === '.png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (ext === '.webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');

  app.use(express.json({limit: '7mb'}));

  // Public uploaded media serving with path confinement and nosniff
  app.get('/uploads/:filename', (req, res) => {
    const rawName = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
      res.status(400).send('Invalid file name');
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).send('Not found');
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved);
  });

  // Public API routes
  app.get('/api/health', (_req, res) => {
    res.json({ok: true});
  });

  app.get('/api/menu', (_req, res) => {
    res.json(getPublicMenu());
  });

  app.get('/api/settings', (_req, res) => {
    res.json({settings: getSettings()});
  });

  // Admin auth routes
  app.get('/api/admin/auth/status', (req, res) => {
    res.json(getAuthStatus(req));
  });

  app.post('/api/admin/auth/setup', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const result = handleInitialSetup(password);
    if (!result.ok) {
      res.status(result.status).json({error: result.error});
      return;
    }
    res.json({token: result.token, expiresAt: result.expiresAt});
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const result = handleAdminLogin(password);
    if (!result.ok) {
      res.status(result.status).json({error: result.error});
      return;
    }
    res.json({token: result.token, expiresAt: result.expiresAt});
  });

  // Protected Admin routes
  app.get('/api/admin/menu', requireAdminAuth, (_req, res) => {
    res.json(getAdminMenu());
  });

  app.post('/api/admin/items', requireAdminAuth, (req, res) => {
    const body = req.body as Partial<MenuItemRecord>;
    if (!body?.nameEn || typeof body.nameEn !== 'string' || !body.nameEn.trim()) {
      res.status(400).json({error: 'English product name is required.'});
      return;
    }
    if (!body?.categoryId || typeof body.categoryId !== 'string') {
      res.status(400).json({error: 'Category selection is required.'});
      return;
    }
    if (body.imageUrl && !isSafeActionUrl(body.imageUrl)) {
      res.status(400).json({error: 'Invalid image URL protocol.'});
      return;
    }

    try {
      const saved = upsertItem({
        ...body,
        nameEn: body.nameEn,
        categoryId: body.categoryId,
      });
      res.json({item: saved});
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to save menu item.';
      res.status(400).json({error: message});
    }
  });

  app.put('/api/admin/items/:id', requireAdminAuth, (req, res) => {
    const body = req.body as Partial<MenuItemRecord>;
    if (!body?.nameEn || typeof body.nameEn !== 'string' || !body.nameEn.trim()) {
      res.status(400).json({error: 'English product name is required.'});
      return;
    }
    if (!body?.categoryId || typeof body.categoryId !== 'string') {
      res.status(400).json({error: 'Category selection is required.'});
      return;
    }
    if (body.imageUrl && !isSafeActionUrl(body.imageUrl)) {
      res.status(400).json({error: 'Invalid image URL protocol.'});
      return;
    }

    try {
      const saved = upsertItem({
        ...body,
        id: req.params.id,
        nameEn: body.nameEn,
        categoryId: body.categoryId,
      });
      res.json({item: saved});
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update menu item.';
      res.status(400).json({error: message});
    }
  });

  app.delete('/api/admin/items/:id', requireAdminAuth, (req, res) => {
    const deleted = deleteItem(req.params.id);
    if (!deleted) {
      res.status(404).json({error: 'Menu item not found.'});
      return;
    }
    res.json({ok: true});
  });

  app.post('/api/admin/categories', requireAdminAuth, (req, res) => {
    const body = req.body as Partial<MenuCategoryRecord>;
    if (!body?.nameEn || typeof body.nameEn !== 'string' || !body.nameEn.trim()) {
      res.status(400).json({error: 'English category name is required.'});
      return;
    }
    try {
      const category = upsertCategory({...body, nameEn: body.nameEn});
      res.json({category});
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to save category.';
      res.status(400).json({error: message});
    }
  });

  app.put('/api/admin/categories/reorder', requireAdminAuth, (req, res) => {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? req.body.orderedIds.filter((id: unknown): id is string => typeof id === 'string')
      : [];
    if (orderedIds.length === 0) {
      res.status(400).json({error: 'orderedIds array is required.'});
      return;
    }
    const categories = reorderCategories(orderedIds);
    res.json({categories});
  });

  app.put('/api/admin/categories/:id', requireAdminAuth, (req, res) => {
    const body = req.body as Partial<MenuCategoryRecord>;
    if (!body?.nameEn || typeof body.nameEn !== 'string' || !body.nameEn.trim()) {
      res.status(400).json({error: 'English category name is required.'});
      return;
    }
    try {
      const category = upsertCategory({...body, id: req.params.id, nameEn: body.nameEn});
      res.json({category});
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update category.';
      res.status(400).json({error: message});
    }
  });

  app.delete('/api/admin/categories/:id', requireAdminAuth, (req, res) => {
    const result = deleteCategory(req.params.id);
    if (!result.ok) {
      res.status(409).json({error: result.reason, count: result.count});
      return;
    }
    res.json({ok: true});
  });

  app.put('/api/admin/settings', requireAdminAuth, (req, res) => {
    const patch = (req.body || {}) as Partial<RestaurantSettings>;
    const urlFields: Array<keyof RestaurantSettings> = [
      'orderingUrl',
      'whatsappUrl',
      'phoneHref',
      'instagramUrl',
      'facebookUrl',
      'talabatUrl',
      'logoUrl',
      'socialPreviewUrl',
    ];
    for (const field of urlFields) {
      const val = patch[field];
      if (typeof val === 'string' && !isSafeActionUrl(val)) {
        res.status(400).json({error: `Unsafe URL in field: ${field}`});
        return;
      }
    }
    const settings = updateSettings(patch);
    res.json({settings});
  });

  app.post('/api/admin/upload', requireAdminAuth, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({error: 'Provide a valid base64 JPEG, PNG, or WEBP image.'});
      return;
    }

    const mime = match[1].toLowerCase();
    const ext = ALLOWED_IMAGE_MIMES[mime];
    if (!ext) {
      res.status(400).json({error: 'Only JPEG, PNG, and WEBP image formats are supported.'});
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({error: 'Image must be smaller than 4 MB.'});
      return;
    }

    if (!hasValidImageSignature(buffer, ext)) {
      res.status(400).json({error: 'File content does not match declared image format.'});
      return;
    }

    const filename = `${crypto.randomUUID()}${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({error: 'Invalid upload path.'});
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.json({url: `/uploads/${filename}`});
  });

  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`99Grill server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start 99Grill server:', err);
  process.exit(1);
});
