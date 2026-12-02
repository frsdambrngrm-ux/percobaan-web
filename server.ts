import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { db, uploadsDir, publicMediaDir } from './src/server/db.ts';

const app = express();
const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

app.use(express.json({ limit: '8mb' }));

// Security headers suitable for iframe preview & modern browsers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Serve authentic static media from public/media
app.use('/media', express.static(path.resolve(process.cwd(), 'public', 'media')));

// Serve public admin-uploaded media safely with path confinement
app.get('/api/media/public/:filename', (req, res) => {
  const filename = path.basename(req.params.filename || '');
  if (!filename || !/^[a-zA-Z0-9._-]+$/.test(filename)) {
    return res.status(400).json({ error: 'Invalid filename' });
  }
  const resolvedPath = path.resolve(publicMediaDir, filename);
  if (!resolvedPath.startsWith(publicMediaDir + path.sep) || !fs.existsSync(resolvedPath)) {
    return res.status(404).json({ error: 'Media not found' });
  }
  return res.sendFile(resolvedPath);
});

// Helper: verify HMAC session token
interface SessionPayload {
  role: 'admin';
  exp: number;
}

function signToken(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (parsed.role !== 'admin' || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing admin token' });
  }
  const token = auth.slice('Bearer '.length).trim();
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Unauthorized: Session expired or invalid' });
  }
  next();
}

function saveBase64Upload(
  dataUrl: string,
  originalName: string,
  targetDir: string,
  allowPdf: boolean
): { storedName: string; cleanOriginalName: string } {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
    throw new Error('Invalid file data payload');
  }
  const match = dataUrl.match(/^data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new Error('Malformed base64 file upload');
  }
  const mime = match[1].toLowerCase();
  const base64 = match[2];
  const allowedMimes: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
  };
  if (allowPdf) {
    allowedMimes['application/pdf'] = '.pdf';
  }
  const ext = allowedMimes[mime];
  if (!ext) {
    throw new Error('Unsupported file format. Accepted: JPG, PNG, WEBP' + (allowPdf ? ', PDF' : ''));
  }
  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    throw new Error('File must be under 5 MB');
  }

  const storedName = `${crypto.randomUUID()}${ext}`;
  const resolved = path.resolve(targetDir, storedName);
  if (!resolved.startsWith(targetDir + path.sep)) {
    throw new Error('Invalid destination path');
  }
  fs.writeFileSync(resolved, buffer);
  const cleanOriginalName = path.basename(originalName || `upload${ext}`).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  return { storedName, cleanOriginalName };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return url.startsWith('/media/') || url.startsWith('/api/media/public/');
  }
}

// ---------------------------------------------------------------------------
// PUBLIC READ ROUTES
// ---------------------------------------------------------------------------

app.get('/api/summary', (_req, res) => {
  try {
    const regStats = db.prepare(`
      SELECT
        COUNT(*) as total_registrations,
        SUM(CASE WHEN category = '5K' AND payment_status != 'rejected' THEN 1 ELSE 0 END) as count_5k,
        SUM(CASE WHEN category = '2K' AND payment_status != 'rejected' THEN 1 ELSE 0 END) as count_2k,
        SUM(CASE WHEN payment_status = 'verified' THEN 1 ELSE 0 END) as verified_registrations,
        COALESCE(SUM(CASE WHEN payment_status = 'verified' THEN donation_contribution ELSE 0 END), 0) as verified_reg_donations
      FROM registrations
    `).get() as Record<string, number>;

    const donStats = db.prepare(`
      SELECT
        COUNT(*) as total_donations,
        SUM(CASE WHEN status = 'verified' THEN 1 ELSE 0 END) as verified_donations_count,
        COALESCE(SUM(CASE WHEN status = 'verified' THEN amount ELSE 0 END), 0) as verified_voluntary_donations
      FROM donations
    `).get() as Record<string, number>;

    const verifiedTotal = (regStats.verified_reg_donations || 0) + (donStats.verified_voluntary_donations || 0);
    res.json({
      targetAmount: 50000000,
      quota5k: 300,
      quota2k: 200,
      count5k: regStats.count_5k || 0,
      count2k: regStats.count_2k || 0,
      totalRegistrations: regStats.total_registrations || 0,
      verifiedRegistrations: regStats.verified_registrations || 0,
      verifiedRegDonations: regStats.verified_reg_donations || 0,
      verifiedVoluntaryDonations: donStats.verified_voluntary_donations || 0,
      verifiedDonationsCount: donStats.verified_donations_count || 0,
      verifiedTotal,
    });
  } catch (err) {
    console.error('Summary error:', err);
    res.status(500).json({ error: 'Unable to load fundraising summary' });
  }
});

app.get('/api/agenda', (_req, res) => {
  try {
    const items = db.prepare(`
      SELECT a.*, s.name as speaker_name, s.role_en as speaker_role_en, s.role_id as speaker_role_id,
             s.organization as speaker_org, s.photo_url as speaker_photo
      FROM agenda_items a
      LEFT JOIN speakers s ON a.speaker_id = s.id
      WHERE a.is_published = 1
      ORDER BY a.sort_order ASC, a.id ASC
    `).all();
    const speakers = db.prepare('SELECT * FROM speakers ORDER BY sort_order ASC, id ASC').all();
    res.json({ items, speakers });
  } catch (err) {
    console.error('Agenda error:', err);
    res.status(500).json({ error: 'Unable to load event agenda' });
  }
});

app.get('/api/articles', (_req, res) => {
  try {
    const rows = db.prepare(`
      SELECT * FROM articles WHERE is_published = 1 ORDER BY is_featured DESC, published_date DESC, id DESC
    `).all();
    res.json(rows);
  } catch (err) {
    console.error('Articles error:', err);
    res.status(500).json({ error: 'Unable to load articles' });
  }
});

app.get('/api/gallery', (_req, res) => {
  try {
    const rows = db.prepare(`
      SELECT * FROM gallery_items WHERE is_published = 1 ORDER BY id DESC
    `).all();
    res.json(rows);
  } catch (err) {
    console.error('Gallery error:', err);
    res.status(500).json({ error: 'Unable to load gallery' });
  }
});

app.get('/api/donations/public', (_req, res) => {
  try {
    const wall = db.prepare(`
      SELECT id, CASE WHEN is_anonymous = 1 THEN 'Anonymous Supporter' ELSE donor_name END as display_name,
             amount, is_anonymous, message, created_at
      FROM donations
      WHERE status = 'verified'
      ORDER BY created_at DESC
      LIMIT 30
    `).all();
    const reports = db.prepare('SELECT * FROM transparency_reports ORDER BY created_at DESC').all();
    res.json({ wall, reports });
  } catch (err) {
    console.error('Public donations error:', err);
    res.status(500).json({ error: 'Unable to load donation records' });
  }
});

// Lookup own registration status without leaking other participants' PII
app.get('/api/registrations/lookup', (req, res) => {
  const code = String(req.query.code || '').trim().toUpperCase();
  const email = String(req.query.email || '').trim().toLowerCase();
  if (!code || !email) {
    return res.status(400).json({ error: 'Registration ID and email are required' });
  }
  const row = db.prepare(`
    SELECT id, category, full_name, jersey_size, registration_fee, donation_contribution, payment_status, created_at
    FROM registrations
    WHERE id = ? AND lower(email) = ?
  `).get(code, email);
  if (!row) {
    return res.status(404).json({ error: 'No matching registration found' });
  }
  res.json(row);
});

// ---------------------------------------------------------------------------
// PUBLIC WRITE ROUTES (Registrations & Donations)
// ---------------------------------------------------------------------------

app.post('/api/registrations', (req, res) => {
  try {
    const {
      category,
      fullName,
      email,
      whatsapp,
      dob,
      gender,
      address,
      jerseySize,
      emergencyContact,
      paymentProofData,
      paymentProofName,
    } = req.body || {};

    if (category !== '5K' && category !== '2K') {
      return res.status(400).json({ error: 'Invalid race category' });
    }
    const cleanName = String(fullName || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanWa = String(whatsapp || '').trim();
    const cleanDob = String(dob || '').trim();
    const cleanGender = String(gender || '').trim();
    const cleanAddress = String(address || '').trim();
    const cleanSize = String(jerseySize || '').trim();
    const cleanEmergency = String(emergencyContact || '').trim();

    if (cleanName.length < 2 || cleanName.length > 120) {
      return res.status(400).json({ error: 'Valid full name is required' });
    }
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({ error: 'Valid email address is required' });
    }
    if (cleanWa.length < 8 || cleanWa.length > 25) {
      return res.status(400).json({ error: 'Valid WhatsApp number is required' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDob)) {
      return res.status(400).json({ error: 'Valid date of birth is required' });
    }
    if (!['Male', 'Female', 'Other', 'Laki-laki', 'Perempuan', 'Lainnya'].includes(cleanGender)) {
      return res.status(400).json({ error: 'Gender selection is required' });
    }
    if (cleanAddress.length < 5 || cleanAddress.length > 400) {
      return res.status(400).json({ error: 'Complete address is required' });
    }
    if (!['XS', 'S', 'M', 'L', 'XL', 'XXL'].includes(cleanSize)) {
      return res.status(400).json({ error: 'Valid jersey size is required' });
    }
    if (cleanEmergency.length < 5 || cleanEmergency.length > 150) {
      return res.status(400).json({ error: 'Emergency contact is required' });
    }

    // Check category quota
    const quotaLimit = category === '5K' ? 300 : 200;
    const currentCount = (db.prepare(
      "SELECT COUNT(*) as c FROM registrations WHERE category = ? AND payment_status != 'rejected'"
    ).get(category) as { c: number }).c;

    if (currentCount >= quotaLimit) {
      return res.status(409).json({ error: `Registration quota for ${category} is currently full` });
    }

    const { storedName, cleanOriginalName } = saveBase64Upload(
      String(paymentProofData || ''),
      String(paymentProofName || 'proof.jpg'),
      uploadsDir,
      true
    );

    const fee = category === '5K' ? 150000 : 100000;
    const donation = category === '5K' ? 50000 : 25000;
    const uniqueSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const id = `GS27-${category}-${uniqueSuffix}`;

    db.prepare(`
      INSERT INTO registrations (
        id, category, full_name, email, whatsapp, dob, gender, address,
        jersey_size, emergency_contact, payment_proof_file, payment_proof_name,
        registration_fee, donation_contribution, payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `).run(
      id,
      category,
      cleanName,
      cleanEmail,
      cleanWa,
      cleanDob,
      cleanGender,
      cleanAddress,
      cleanSize,
      cleanEmergency,
      storedName,
      cleanOriginalName,
      fee,
      donation
    );

    res.status(201).json({
      id,
      category,
      fullName: cleanName,
      jerseySize: cleanSize,
      registrationFee: fee,
      donationContribution: donation,
      paymentStatus: 'pending',
    });
  } catch (err: any) {
    console.error('Registration error:', err);
    res.status(400).json({ error: err.message || 'Unable to submit registration' });
  }
});

app.post('/api/donations', (req, res) => {
  try {
    const { donorName, email, amount, isAnonymous, message, paymentProofData, paymentProofName } = req.body || {};
    const numAmount = Math.round(Number(amount));
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = isAnonymous ? 'Anonymous Supporter' : String(donorName || '').trim();
    const cleanMessage = String(message || '').trim().slice(0, 300);

    if (!isAnonymous && cleanName.length < 2) {
      return res.status(400).json({ error: 'Donor name is required unless anonymous' });
    }
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({ error: 'Valid email address is required' });
    }
    if (!Number.isFinite(numAmount) || numAmount < 10000 || numAmount > 500000000) {
      return res.status(400).json({ error: 'Minimum donation is Rp10,000' });
    }

    const { storedName, cleanOriginalName } = saveBase64Upload(
      String(paymentProofData || ''),
      String(paymentProofName || 'donation_proof.jpg'),
      uploadsDir,
      true
    );

    const id = `DON-27-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    db.prepare(`
      INSERT INTO donations (id, donor_name, email, amount, is_anonymous, message, payment_proof_file, payment_proof_name, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `).run(id, cleanName, cleanEmail, numAmount, isAnonymous ? 1 : 0, cleanMessage, storedName, cleanOriginalName);

    res.status(201).json({ id, amount: numAmount, status: 'pending' });
  } catch (err: any) {
    console.error('Donation error:', err);
    res.status(400).json({ error: err.message || 'Unable to submit donation' });
  }
});

// ---------------------------------------------------------------------------
// ADMIN AUTHENTICATION ROUTES
// ---------------------------------------------------------------------------

app.get('/api/admin/auth-status', (_req, res) => {
  const envPass = process.env.ADMIN_PASSCODE;
  if (envPass && envPass.trim().length > 0) {
    return res.json({ mode: 'env_configured', configured: true });
  }
  const existing = db.prepare('SELECT id FROM admin_auth WHERE id = 1').get();
  if (existing) {
    return res.json({ mode: 'claimed', configured: true });
  }
  return res.json({ mode: 'setup_required', configured: false });
});

app.post('/api/admin/setup', (req, res) => {
  const envPass = process.env.ADMIN_PASSCODE;
  if (envPass && envPass.trim().length > 0) {
    return res.status(403).json({ error: 'Admin passcode is managed via server environment configuration.' });
  }
  const existing = db.prepare('SELECT id FROM admin_auth WHERE id = 1').get();
  if (existing) {
    return res.status(409).json({ error: 'Admin access has already been claimed.' });
  }
  const password = String(req.body?.password || '');
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Admin password must be between 8 and 128 characters.' });
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  db.prepare('INSERT INTO admin_auth (id, password_hash, salt) VALUES (1, ?, ?)').run(hash, salt);
  const token = signToken({ role: 'admin', exp: Date.now() + 1000 * 60 * 60 * 8 });
  res.status(201).json({ token });
});

app.post('/api/admin/login', (req, res) => {
  const password = String(req.body?.password || '');
  const envPass = process.env.ADMIN_PASSCODE;

  if (envPass && envPass.trim().length > 0) {
    const inputDigest = crypto.createHash('sha256').update(password).digest();
    const envDigest = crypto.createHash('sha256').update(envPass.trim()).digest();
    if (!crypto.timingSafeEqual(inputDigest, envDigest)) {
      return res.status(401).json({ error: 'Incorrect administrator passcode' });
    }
    const token = signToken({ role: 'admin', exp: Date.now() + 1000 * 60 * 60 * 8 });
    return res.json({ token });
  }

  const record = db.prepare('SELECT password_hash, salt FROM admin_auth WHERE id = 1').get() as
    | { password_hash: string; salt: string }
    | undefined;
  if (!record) {
    return res.status(400).json({ error: 'Administrator password not configured yet' });
  }
  const derived = crypto.scryptSync(password, record.salt, 64);
  const expected = Buffer.from(record.password_hash, 'hex');
  if (derived.length !== expected.length || !crypto.timingSafeEqual(derived, expected)) {
    return res.status(401).json({ error: 'Incorrect administrator password' });
  }
  const token = signToken({ role: 'admin', exp: Date.now() + 1000 * 60 * 60 * 8 });
  res.json({ token });
});

// ---------------------------------------------------------------------------
// PROTECTED ADMIN ROUTES
// ---------------------------------------------------------------------------

app.get('/api/admin/uploads/:filename', requireAdmin, (req, res) => {
  const filename = path.basename(req.params.filename || '');
  if (!filename || !/^[a-zA-Z0-9._-]+$/.test(filename)) {
    return res.status(400).json({ error: 'Invalid filename' });
  }
  const resolved = path.resolve(uploadsDir, filename);
  if (!resolved.startsWith(uploadsDir + path.sep) || !fs.existsSync(resolved)) {
    return res.status(404).json({ error: 'File not found' });
  }
  res.sendFile(resolved);
});

app.post('/api/admin/upload-public', requireAdmin, (req, res) => {
  try {
    const { dataUrl, fileName } = req.body || {};
    const { storedName } = saveBase64Upload(String(dataUrl || ''), String(fileName || 'photo.jpg'), publicMediaDir, false);
    res.status(201).json({ url: `/api/media/public/${storedName}` });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Upload failed' });
  }
});

// Participants management
app.get('/api/admin/registrations', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM registrations ORDER BY created_at DESC').all();
  res.json(rows);
});

app.patch('/api/admin/registrations/:id/status', requireAdmin, (req, res) => {
  const status = String(req.body?.status || '');
  if (!['pending', 'verified', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const info = db.prepare('UPDATE registrations SET payment_status = ? WHERE id = ?').run(status, req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Registration not found' });
  res.json({ ok: true, id: req.params.id, status });
});

// Donations & transparency management
app.get('/api/admin/donations', requireAdmin, (_req, res) => {
  const donations = db.prepare('SELECT * FROM donations ORDER BY created_at DESC').all();
  const reports = db.prepare('SELECT * FROM transparency_reports ORDER BY created_at DESC').all();
  res.json({ donations, reports });
});

app.patch('/api/admin/donations/:id/status', requireAdmin, (req, res) => {
  const status = String(req.body?.status || '');
  if (!['pending', 'verified', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const info = db.prepare('UPDATE donations SET status = ? WHERE id = ?').run(status, req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Donation not found' });
  res.json({ ok: true, id: req.params.id, status });
});

app.post('/api/admin/transparency', requireAdmin, (req, res) => {
  const { periodLabel, fundsReceived, expensesAmount, distributedAmount, partnerName, notesEn, notesId, docReference } = req.body || {};
  if (!periodLabel || !partnerName) {
    return res.status(400).json({ error: 'Period label and partner name are required' });
  }
  const info = db.prepare(`
    INSERT INTO transparency_reports (period_label, funds_received, expenses_amount, distributed_amount, partner_name, notes_en, notes_id, doc_reference)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(periodLabel).trim(),
    Math.max(0, Number(fundsReceived) || 0),
    Math.max(0, Number(expensesAmount) || 0),
    Math.max(0, Number(distributedAmount) || 0),
    String(partnerName).trim(),
    String(notesEn || '').trim(),
    String(notesId || '').trim(),
    String(docReference || '').trim()
  );
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

app.delete('/api/admin/transparency/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM transparency_reports WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Agenda management
app.get('/api/admin/agenda', requireAdmin, (_req, res) => {
  const items = db.prepare('SELECT * FROM agenda_items ORDER BY sort_order ASC, id ASC').all();
  const speakers = db.prepare('SELECT * FROM speakers ORDER BY sort_order ASC, id ASC').all();
  res.json({ items, speakers });
});

app.post('/api/admin/agenda', requireAdmin, (req, res) => {
  const { timeRange, titleEn, titleId, descriptionEn, descriptionId, stage, speakerId, sortOrder, isPublished } = req.body || {};
  if (!timeRange || !titleEn || !titleId) {
    return res.status(400).json({ error: 'Time range and bilingual titles are required' });
  }
  const info = db.prepare(`
    INSERT INTO agenda_items (time_range, title_en, title_id, description_en, description_id, stage, speaker_id, sort_order, is_published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(timeRange).trim(),
    String(titleEn).trim(),
    String(titleId).trim(),
    String(descriptionEn || '').trim(),
    String(descriptionId || '').trim(),
    String(stage || 'Main Stage').trim(),
    speakerId ? Number(speakerId) : null,
    Number(sortOrder) || 0,
    isPublished === false ? 0 : 1
  );
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

app.put('/api/admin/agenda/:id', requireAdmin, (req, res) => {
  const { timeRange, titleEn, titleId, descriptionEn, descriptionId, stage, speakerId, sortOrder, isPublished } = req.body || {};
  db.prepare(`
    UPDATE agenda_items
    SET time_range = ?, title_en = ?, title_id = ?, description_en = ?, description_id = ?, stage = ?, speaker_id = ?, sort_order = ?, is_published = ?
    WHERE id = ?
  `).run(
    String(timeRange).trim(),
    String(titleEn).trim(),
    String(titleId).trim(),
    String(descriptionEn || '').trim(),
    String(descriptionId || '').trim(),
    String(stage || 'Main Stage').trim(),
    speakerId ? Number(speakerId) : null,
    Number(sortOrder) || 0,
    isPublished ? 1 : 0,
    Number(req.params.id)
  );
  res.json({ ok: true });
});

app.delete('/api/admin/agenda/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM agenda_items WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Speakers management
app.post('/api/admin/speakers', requireAdmin, (req, res) => {
  const { name, roleEn, roleId, organization, bioEn, bioId, photoUrl, sortOrder } = req.body || {};
  if (!name || !roleEn || !roleId) {
    return res.status(400).json({ error: 'Speaker name and bilingual roles are required' });
  }
  const safePhoto = isValidHttpUrl(String(photoUrl || '')) ? String(photoUrl) : '/media/rainforest-leuser.jpg';
  const info = db.prepare(`
    INSERT INTO speakers (name, role_en, role_id, organization, bio_en, bio_id, photo_url, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(name).trim(),
    String(roleEn).trim(),
    String(roleId).trim(),
    String(organization || '').trim(),
    String(bioEn || '').trim(),
    String(bioId || '').trim(),
    safePhoto,
    Number(sortOrder) || 0
  );
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

app.put('/api/admin/speakers/:id', requireAdmin, (req, res) => {
  const { name, roleEn, roleId, organization, bioEn, bioId, photoUrl, sortOrder } = req.body || {};
  const safePhoto = isValidHttpUrl(String(photoUrl || '')) ? String(photoUrl) : '/media/rainforest-leuser.jpg';
  db.prepare(`
    UPDATE speakers
    SET name = ?, role_en = ?, role_id = ?, organization = ?, bio_en = ?, bio_id = ?, photo_url = ?, sort_order = ?
    WHERE id = ?
  `).run(
    String(name).trim(),
    String(roleEn).trim(),
    String(roleId).trim(),
    String(organization || '').trim(),
    String(bioEn || '').trim(),
    String(bioId || '').trim(),
    safePhoto,
    Number(sortOrder) || 0,
    Number(req.params.id)
  );
  res.json({ ok: true });
});

app.delete('/api/admin/speakers/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM speakers WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Articles management
app.get('/api/admin/articles', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM articles ORDER BY published_date DESC, id DESC').all();
  res.json(rows);
});

app.post('/api/admin/articles', requireAdmin, (req, res) => {
  const { titleEn, titleId, summaryEn, summaryId, category, publisher, publishedDate, imageUrl, imageCredit, sourceUrl, isFeatured, isPublished } = req.body || {};
  if (!titleEn || !titleId || !publisher) {
    return res.status(400).json({ error: 'Titles and publisher are required' });
  }
  const slug = String(titleEn).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60) + '-' + crypto.randomBytes(2).toString('hex');
  const safeImg = isValidHttpUrl(String(imageUrl || '')) ? String(imageUrl) : '/media/nasa-borneo-sumatra-fires.jpg';
  const safeSource = isValidHttpUrl(String(sourceUrl || '')) ? String(sourceUrl) : 'https://www.bnpb.go.id/';
  const info = db.prepare(`
    INSERT INTO articles (slug, title_en, title_id, summary_en, summary_id, category, publisher, published_date, image_url, image_credit, source_url, is_featured, is_published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    slug,
    String(titleEn).trim(),
    String(titleId).trim(),
    String(summaryEn || '').trim(),
    String(summaryId || '').trim(),
    ['karhutla', 'conservation', 'official'].includes(category) ? category : 'karhutla',
    String(publisher).trim(),
    String(publishedDate || new Date().toISOString().slice(0, 10)),
    safeImg,
    String(imageCredit || 'Editorial Archive').trim(),
    safeSource,
    isFeatured ? 1 : 0,
    isPublished === false ? 0 : 1
  );
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

app.put('/api/admin/articles/:id', requireAdmin, (req, res) => {
  const { titleEn, titleId, summaryEn, summaryId, category, publisher, publishedDate, imageUrl, imageCredit, sourceUrl, isFeatured, isPublished } = req.body || {};
  const safeImg = isValidHttpUrl(String(imageUrl || '')) ? String(imageUrl) : '/media/nasa-borneo-sumatra-fires.jpg';
  const safeSource = isValidHttpUrl(String(sourceUrl || '')) ? String(sourceUrl) : 'https://www.bnpb.go.id/';
  db.prepare(`
    UPDATE articles
    SET title_en = ?, title_id = ?, summary_en = ?, summary_id = ?, category = ?, publisher = ?, published_date = ?, image_url = ?, image_credit = ?, source_url = ?, is_featured = ?, is_published = ?
    WHERE id = ?
  `).run(
    String(titleEn).trim(),
    String(titleId).trim(),
    String(summaryEn || '').trim(),
    String(summaryId || '').trim(),
    ['karhutla', 'conservation', 'official'].includes(category) ? category : 'karhutla',
    String(publisher).trim(),
    String(publishedDate || new Date().toISOString().slice(0, 10)),
    safeImg,
    String(imageCredit || '').trim(),
    safeSource,
    isFeatured ? 1 : 0,
    isPublished ? 1 : 0,
    Number(req.params.id)
  );
  res.json({ ok: true });
});

app.delete('/api/admin/articles/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM articles WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Gallery management
app.get('/api/admin/gallery', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM gallery_items ORDER BY id DESC').all();
  res.json(rows);
});

app.post('/api/admin/gallery', requireAdmin, (req, res) => {
  const { titleEn, titleId, category, mediaType, mediaUrl, credit, captionEn, captionId, isPublished } = req.body || {};
  if (!titleEn || !titleId || !mediaUrl) {
    return res.status(400).json({ error: 'Titles and media URL are required' });
  }
  const safeMedia = isValidHttpUrl(String(mediaUrl)) ? String(mediaUrl) : '/media/rainforest-leuser.jpg';
  const validCats = ['preparation', 'community', 'environment', 'tree_of_hope', 'donation_wall', 'eco_market', 'race_day'];
  const info = db.prepare(`
    INSERT INTO gallery_items (title_en, title_id, category, media_type, media_url, credit, caption_en, caption_id, is_published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(titleEn).trim(),
    String(titleId).trim(),
    validCats.includes(category) ? category : 'preparation',
    mediaType === 'video' ? 'video' : 'image',
    safeMedia,
    String(credit || 'Green Steps Archive').trim(),
    String(captionEn || '').trim(),
    String(captionId || '').trim(),
    isPublished === false ? 0 : 1
  );
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

app.patch('/api/admin/gallery/:id/toggle', requireAdmin, (req, res) => {
  const isPublished = req.body?.isPublished ? 1 : 0;
  db.prepare('UPDATE gallery_items SET is_published = ? WHERE id = ?').run(isPublished, Number(req.params.id));
  res.json({ ok: true });
});

app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM gallery_items WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// VITE / STATIC SPA FALLBACK
// ---------------------------------------------------------------------------

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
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
    console.log(`GREEN STEPS 2027 server listening on http://localhost:${PORT}`);
  });
}

startServer();
