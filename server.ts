import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { DESIGN_TEMPLATES, createStarterInvitationFromTemplate } from './src/data/designs.ts';
import type { InvitationRecord, RsvpEntry, WishEntry } from './src/types/invitation.ts';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'chiitra-db.json');

interface ChiitraDb {
  invitations: InvitationRecord[];
}

function createInitialSeed(): ChiitraDb {
  const shahi = DESIGN_TEMPLATES.find((d) => d.id === 'shahi-darbar') || DESIGN_TEMPLATES[0];
  const resham = DESIGN_TEMPLATES.find((d) => d.id === 'resham-khaam') || DESIGN_TEMPLATES[0];
  const coffret = DESIGN_TEMPLATES.find((d) => d.id === 'coffret-keepsake') || DESIGN_TEMPLATES[0];

  const inv1 = createStarterInvitationFromTemplate(shahi, {
    id: 'inv_ishani_souvik',
    slug: 'ishani-weds-souvik',
    clientName: 'Ishani Chowdhury & Souvik Rahman',
    clientPhone: '+880 1711-234567',
    orderStatus: 'paid-live',
    paymentMethod: 'bKash',
    views: 142,
    rsvps: [
      {
        id: 'rsvp_1',
        guestName: 'Karim Chacha & Family',
        side: 'bride',
        attending: true,
        guestCount: 4,
        eventIds: ['ev_holud', 'ev_biye', 'ev_walima'],
        createdAt: '2026-12-01T14:20:00.000Z',
      },
      {
        id: 'rsvp_2',
        guestName: 'Dr. Hasan & Family',
        side: 'groom',
        attending: true,
        guestCount: 3,
        eventIds: ['ev_biye', 'ev_walima'],
        createdAt: '2026-12-02T09:45:00.000Z',
      },
      {
        id: 'rsvp_3',
        guestName: 'Nusrat Apu (London)',
        side: 'bride',
        attending: false,
        guestCount: 0,
        eventIds: [],
        createdAt: '2026-12-02T18:10:00.000Z',
      },
    ],
    wishes: [
      {
        id: 'wish_1',
        guestName: 'Karim Chacha & Family',
        message: 'May Allah bless your union with endless barakah, warmth, and laughter.',
        approved: true,
        createdAt: '2026-12-01T14:20:00.000Z',
      },
      {
        id: 'wish_2',
        guestName: 'Nusrat Apu (London)',
        message: 'The palace doors opening brought tears to my eyes! Sending all my love from London.',
        approved: true,
        createdAt: '2026-12-02T18:10:00.000Z',
      },
      {
        id: 'wish_3',
        guestName: 'Tanvir & Sara',
        message: 'Counting down the days to dance at your Holud!',
        approved: false,
        createdAt: '2026-12-03T11:05:00.000Z',
      },
    ],
  });

  const inv2 = createStarterInvitationFromTemplate(resham, {
    id: 'inv_nadia_tariq',
    slug: 'nadia-and-tariq',
    clientName: 'Nadia Islam & Tariq Mahmud',
    clientPhone: '+880 1819-554433',
    orderStatus: 'paid-live',
    paymentMethod: 'Nagad',
    partnerOneName: 'Nadia Islam',
    partnerTwoName: 'Tariq Mahmud',
    brideFamilyTitle: 'Islam Family',
    brideParents: 'Mrs. Shahnaz Islam & Late Md. Rafiqul Islam',
    groomFamilyTitle: 'Mahmud Family',
    groomParents: 'Mrs. Taslima Mahmud & Mr. Anwar Mahmud',
    hashtag: '#NadiaTariq2026',
    views: 64,
    rsvps: [
      {
        id: 'rsvp_4',
        guestName: 'Mahin & Family',
        side: 'groom',
        attending: true,
        guestCount: 2,
        eventIds: ['ev_biye', 'ev_walima'],
        createdAt: '2026-12-03T07:15:00.000Z',
      },
    ],
    wishes: [
      {
        id: 'wish_4',
        guestName: 'Mahin & Family',
        message: 'Wishing Nadia and Tariq a lifetime of togetherness!',
        approved: true,
        createdAt: '2026-12-03T07:15:00.000Z',
      },
    ],
  });

  const inv3 = createStarterInvitationFromTemplate(coffret, {
    id: 'inv_zara_21',
    slug: 'zara-turns-21',
    clientName: 'Zara Rahman',
    clientPhone: '+880 1601-641561',
    orderStatus: 'unpaid',
    paymentMethod: 'bKash',
    views: 18,
  });

  return { invitations: [inv1, inv2, inv3] };
}

function readDb(): ChiitraDb {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as ChiitraDb;
    if (!Array.isArray(parsed.invitations)) {
      throw new Error('Invalid DB shape');
    }
    return parsed;
  } catch {
    const seed = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
}

function writeDb(db: ChiitraDb): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '') || `invite-${Date.now()}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Ensure DB exists on startup
  readDb();

  // List all client invitations
  app.get('/api/invitations', (_req, res) => {
    const db = readDb();
    res.json({ invitations: db.invitations });
  });

  // Get single invitation by slug (or id)
  app.get('/api/invitations/:slug', (req, res) => {
    const db = readDb();
    const { slug } = req.params;
    const track = req.query.track === '1';
    const idx = db.invitations.findIndex((i) => i.slug === slug || i.id === slug);
    if (idx === -1) {
      res.status(404).json({ error: 'Invitation not found' });
      return;
    }
    if (track) {
      db.invitations[idx].views = (db.invitations[idx].views || 0) + 1;
      const guestId = typeof req.query.guest === 'string' ? req.query.guest : '';
      if (guestId) {
        const guest = db.invitations[idx].guests.find((g) => g.id === guestId);
        if (guest && !guest.openedAt) {
          guest.openedAt = new Date().toISOString();
        }
      }
      writeDb(db);
    }
    res.json({ invitation: db.invitations[idx] });
  });

  // Create new client invitation
  app.post('/api/invitations', (req, res) => {
    const db = readDb();
    const payload = req.body as Partial<InvitationRecord>;
    if (!payload.designId || !payload.partnerOneName) {
      res.status(400).json({ error: 'Design and primary name are required' });
      return;
    }
    const baseSlug = sanitizeSlug(payload.slug || `${payload.partnerOneName}-${payload.partnerTwoName || ''}`);
    let uniqueSlug = baseSlug;
    let counter = 2;
    while (db.invitations.some((i) => i.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${counter++}`;
    }

    const now = new Date().toISOString();
    const record: InvitationRecord = {
      ...(payload as InvitationRecord),
      id: payload.id || `inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      slug: uniqueSlug,
      views: payload.views ?? 0,
      rsvps: payload.rsvps ?? [],
      wishes: payload.wishes ?? [],
      guests: payload.guests ?? [],
      createdAt: now,
      updatedAt: now,
    };

    db.invitations.unshift(record);
    writeDb(db);
    res.status(201).json({ invitation: record });
  });

  // Update existing client invitation
  app.put('/api/invitations/:id', (req, res) => {
    const db = readDb();
    const { id } = req.params;
    const idx = db.invitations.findIndex((i) => i.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Invitation not found' });
      return;
    }
    const updates = req.body as Partial<InvitationRecord>;
    const existing = db.invitations[idx];

    let nextSlug = existing.slug;
    if (updates.slug && updates.slug !== existing.slug) {
      const candidate = sanitizeSlug(updates.slug);
      const conflict = db.invitations.some((i, iIdx) => iIdx !== idx && i.slug === candidate);
      if (conflict) {
        res.status(409).json({ error: 'That custom URL slug is already used by another client.' });
        return;
      }
      nextSlug = candidate;
    }

    const updated: InvitationRecord = {
      ...existing,
      ...updates,
      id: existing.id,
      slug: nextSlug,
      updatedAt: new Date().toISOString(),
    };

    db.invitations[idx] = updated;
    writeDb(db);
    res.json({ invitation: updated });
  });

  // Delete invitation
  app.delete('/api/invitations/:id', (req, res) => {
    const db = readDb();
    const { id } = req.params;
    const next = db.invitations.filter((i) => i.id !== id);
    if (next.length === db.invitations.length) {
      res.status(404).json({ error: 'Invitation not found' });
      return;
    }
    db.invitations = next;
    writeDb(db);
    res.json({ ok: true });
  });

  // Submit RSVP & optional wish from guest
  app.post('/api/invitations/:slug/rsvp', (req, res) => {
    const db = readDb();
    const { slug } = req.params;
    const idx = db.invitations.findIndex((i) => i.slug === slug || i.id === slug);
    if (idx === -1) {
      res.status(404).json({ error: 'Invitation not found' });
      return;
    }
    const { guestName, side, attending, guestCount, eventIds, wishMessage } = req.body as {
      guestName?: string;
      side?: 'bride' | 'groom';
      attending?: boolean;
      guestCount?: number;
      eventIds?: string[];
      wishMessage?: string;
    };

    const cleanName = (guestName || '').trim();
    if (!cleanName) {
      res.status(400).json({ error: 'Guest name is required' });
      return;
    }

    const now = new Date().toISOString();
    const rsvpEntry: RsvpEntry = {
      id: `rsvp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      guestName: cleanName,
      side: side === 'groom' ? 'groom' : 'bride',
      attending: Boolean(attending),
      guestCount: attending ? Math.max(1, Math.min(25, Number(guestCount) || 1)) : 0,
      eventIds: attending && Array.isArray(eventIds) ? eventIds : [],
      createdAt: now,
    };

    db.invitations[idx].rsvps.unshift(rsvpEntry);

    let wishEntry: WishEntry | undefined;
    if (wishMessage && wishMessage.trim()) {
      wishEntry = {
        id: `wish_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        guestName: cleanName,
        message: wishMessage.trim().slice(0, 400),
        approved: false, // Host/Chiitra approves before displaying publicly
        createdAt: now,
      };
      db.invitations[idx].wishes.unshift(wishEntry);
    }

    db.invitations[idx].updatedAt = now;
    writeDb(db);

    res.status(201).json({ rsvp: rsvpEntry, wish: wishEntry, invitation: db.invitations[idx] });
  });

  // Approve or hide guest wish
  app.patch('/api/invitations/:id/wishes/:wishId', (req, res) => {
    const db = readDb();
    const { id, wishId } = req.params;
    const { approved } = req.body as { approved: boolean };
    const inv = db.invitations.find((i) => i.id === id);
    if (!inv) {
      res.status(404).json({ error: 'Invitation not found' });
      return;
    }
    const wish = inv.wishes.find((w) => w.id === wishId);
    if (!wish) {
      res.status(404).json({ error: 'Wish not found' });
      return;
    }
    wish.approved = Boolean(approved);
    inv.updatedAt = new Date().toISOString();
    writeDb(db);
    res.json({ invitation: inv });
  });

  // Export RSVPs CSV for caterer
  app.get('/api/invitations/:id/export-csv', (req, res) => {
    const db = readDb();
    const inv = db.invitations.find((i) => i.id === req.params.id || i.slug === req.params.id);
    if (!inv) {
      res.status(404).send('Invitation not found');
      return;
    }

    const eventMap = new Map(inv.events.map((e) => [e.id, e.name]));
    const rows = [
      ['Guest Name', 'Family Side', 'Attending', 'Headcount', 'Events', 'Submitted At'],
      ...inv.rsvps.map((r) => [
        `"${r.guestName.replace(/"/g, '""')}"`,
        r.side === 'bride' ? 'Bride Side' : 'Groom Side',
        r.attending ? 'Yes' : 'Regrets',
        String(r.guestCount),
        `"${r.eventIds.map((eid) => eventMap.get(eid) || eid).join('; ').replace(/"/g, '""')}"`,
        r.createdAt,
      ]),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${inv.slug}-rsvps.csv"`);
    res.send(rows.map((r) => r.join(',')).join('\n'));
  });

  // Download full source archive (.zip)
  app.get(['/chiitra-full-code.zip', '/api/download-source'], (_req, res) => {
    const zipPath = path.join(DATA_DIR, 'chiitra-full-code.zip');
    if (!fs.existsSync(zipPath)) {
      res.status(404).json({ error: 'Source archive not prepared yet' });
      return;
    }
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="chiitra-full-code.zip"');
    res.sendFile(zipPath);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Chiitra server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
