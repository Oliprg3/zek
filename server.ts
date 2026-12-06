import 'dotenv/config';
import express from 'express';
import type {Request, Response} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_SERVICES = new Set([
  'Metal Fabrication',
  'Custom Structure Creation',
  'Security Doors & Gates',
  'Window Frames',
  'Repair & Restoration',
]);

const ALLOWED_TIMELINES = new Set([
  'Urgent (Within 1 week)',
  'Standard (2–4 weeks)',
  'Planned Project (1–3 months)',
  'Estimate / Consultation Only',
  'Direct Project Inquiry',
]);

interface InquiryInput {
  fullName: string;
  phone: string;
  email: string;
  service: string;
  location: string;
  dimensions: string;
  timeline: string;
  details: string;
  estimateSummary: string;
  preferredReply: 'Telegram' | 'Phone Call' | 'Email';
}

interface ChannelResult {
  channel: 'email' | 'telegram';
  status: 'sent' | 'standby' | 'failed';
  detail: string;
}

interface StoredInquiryRecord {
  referenceId: string;
  submittedAt: string;
  fullName: string;
  phone: string;
  email: string;
  service: string;
  location: string;
  dimensions: string;
  timeline: string;
  preferredReply: InquiryInput['preferredReply'];
  estimateSummary: string;
  details: string;
  channels: ChannelResult[];
  formattedDispatch: string;
}

const DATA_DIR = path.resolve(__dirname, 'data');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');

function readStoredInquiries(): StoredInquiryRecord[] {
  try {
    if (!fs.existsSync(INQUIRIES_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(INQUIRIES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredInquiryRecord[]) : [];
  } catch {
    return [];
  }
}

function appendStoredInquiry(record: StoredInquiryRecord): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, {recursive: true});
    }
    const existing = readStoredInquiries();
    const updated = [record, ...existing].slice(0, 200);
    fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(updated, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Failed to persist inquiry record:', err);
    return false;
  }
}

const rateLimitStore = new Map<string, {count: number; resetAt: number}>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 15;

function checkRateLimit(clientIp: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(clientIp);
  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(clientIp, {count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS});
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15 && /^[+\d\s().-]+$/.test(phone);
}

function buildReferenceId(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.floor(100 + Math.random() * 900);
  return `ZMW-${stamp}-${rand}`;
}

function formatTelegramHtml(refId: string, data: InquiryInput, submittedAt: string): string {
  const lines = [
    `<b>NEW PROJECT INQUIRY · ${escapeHtml(refId)}</b>`,
    `<b>Zekaryas General Metal Works</b>`,
    ``,
    `<b>Client:</b> ${escapeHtml(data.fullName)}`,
    `<b>Phone:</b> ${escapeHtml(data.phone)}`,
    data.email ? `<b>Email:</b> ${escapeHtml(data.email)}` : null,
    `<b>Service:</b> ${escapeHtml(data.service)}`,
    data.location ? `<b>Site Location:</b> ${escapeHtml(data.location)}` : null,
    data.dimensions ? `<b>Dimensions / Qty:</b> ${escapeHtml(data.dimensions)}` : null,
    data.estimateSummary ? `<b>Configurator Spec:</b> ${escapeHtml(data.estimateSummary)}` : null,
    `<b>Timeline:</b> ${escapeHtml(data.timeline)}`,
    `<b>Preferred Reply:</b> ${escapeHtml(data.preferredReply)}`,
    ``,
    `<b>Project Scope:</b>`,
    escapeHtml(data.details),
    ``,
    `<i>Received: ${escapeHtml(submittedAt)}</i>`,
  ];
  return lines.filter((line): line is string => line !== null).join('\n');
}

function formatPlainPreview(refId: string, data: InquiryInput, submittedAt: string): string {
  const lines = [
    `NEW PROJECT INQUIRY (${refId})`,
    `Zekaryas General Metal Works`,
    `----------------------------------------`,
    `Client: ${data.fullName}`,
    `Phone: ${data.phone}`,
    data.email ? `Email: ${data.email}` : null,
    `Service: ${data.service}`,
    data.location ? `Site Location: ${data.location}` : null,
    data.dimensions ? `Dimensions / Qty: ${data.dimensions}` : null,
    data.estimateSummary ? `Configurator Spec: ${data.estimateSummary}` : null,
    `Timeline: ${data.timeline}`,
    `Preferred Reply: ${data.preferredReply}`,
    ``,
    `Project Scope:`,
    data.details,
    ``,
    `Received: ${submittedAt}`,
  ];
  return lines.filter((line): line is string => line !== null).join('\n');
}

function formatEmailHtml(refId: string, data: InquiryInput, submittedAt: string): string {
  const row = (label: string, value: string) =>
    `<tr>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:13px;width:160px;">${escapeHtml(label)}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:14px;font-weight:500;">${escapeHtml(value)}</td>
    </tr>`;

  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,sans-serif;color:#0f172a;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #cbd5e1;">
      <tr>
        <td style="background:#0f172a;color:#ffffff;padding:20px 24px;">
          <div style="font-size:12px;color:#94a3b8;letter-spacing:0.04em;">ZEKARYAS GENERAL METAL WORKS</div>
          <div style="font-size:20px;font-weight:700;margin-top:4px;">Client Inquiry · ${escapeHtml(refId)}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 24px;">
          <table width="100%" cellpadding="0" cellspacing="0">
            ${row('Client Name', data.fullName)}
            ${row('Phone Number', data.phone)}
            ${data.email ? row('Email Address', data.email) : ''}
            ${row('Requested Service', data.service)}
            ${data.location ? row('Site Location', data.location) : ''}
            ${data.dimensions ? row('Dimensions / Qty', data.dimensions) : ''}
            ${data.estimateSummary ? row('Configurator Spec', data.estimateSummary) : ''}
            ${row('Target Timeline', data.timeline)}
            ${row('Preferred Reply', data.preferredReply)}
            ${row('Submitted At', submittedAt)}
          </table>
          <div style="margin-top:20px;padding:16px;background:#f1f5f9;border:1px solid #e2e8f0;">
            <div style="font-size:12px;font-weight:700;color:#334155;margin-bottom:6px;">PROJECT SCOPE</div>
            <div style="font-size:14px;line-height:1.6;color:#0f172a;white-space:pre-wrap;">${escapeHtml(data.details)}</div>
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function dispatchTelegram(telegramHtml: string): Promise<ChannelResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    return {
      channel: 'telegram',
      status: 'standby',
      detail: 'Inquiry recorded in workshop queue. Tap "Send on Telegram" below to dispatch this pre-filled message directly.',
    };
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        chat_id: chatId,
        text: telegramHtml,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    if (!response.ok) {
      return {
        channel: 'telegram',
        status: 'failed',
        detail: 'Telegram delivery could not be completed with the configured credentials.',
      };
    }

    return {
      channel: 'telegram',
      status: 'sent',
      detail: 'Instant project alert delivered to the workshop Telegram channel.',
    };
  } catch {
    return {
      channel: 'telegram',
      status: 'failed',
      detail: 'Network error while sending the Telegram notification.',
    };
  }
}

async function dispatchEmail(
  refId: string,
  data: InquiryInput,
  plainText: string,
  htmlBody: string,
): Promise<ChannelResult> {
  const recipient = process.env.WORKSHOP_EMAIL_TO?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPort = Number(process.env.SMTP_PORT) || 587;
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser || 'inquiries@zekaryasmetalworks.com';

  const subject = `[${refId}] ${data.service} Inquiry — ${data.fullName}`;

  if (resendKey && recipient) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: smtpFrom,
          to: [recipient],
          reply_to: data.email || undefined,
          subject,
          text: plainText,
          html: htmlBody,
        }),
      });

      if (!response.ok) {
        return {
          channel: 'email',
          status: 'failed',
          detail: 'Email dispatch service rejected the request.',
        };
      }

      return {
        channel: 'email',
        status: 'sent',
        detail: 'Formatted inquiry emailed to the workshop inbox.',
      };
    } catch {
      return {
        channel: 'email',
        status: 'failed',
        detail: 'Network error while connecting to the email service.',
      };
    }
  }

  if (smtpHost && smtpUser && smtpPass && recipient) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: smtpFrom,
        to: recipient,
        replyTo: data.email || undefined,
        subject,
        text: plainText,
        html: htmlBody,
      });

      return {
        channel: 'email',
        status: 'sent',
        detail: 'Formatted inquiry emailed to the workshop inbox via SMTP.',
      };
    } catch {
      return {
        channel: 'email',
        status: 'failed',
        detail: 'SMTP delivery could not be completed with the configured server.',
      };
    }
  }

  return {
    channel: 'email',
    status: 'standby',
    detail: 'Inquiry recorded in workshop queue. Tap "Send via Email" below to send directly from your mail app.',
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '32kb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ok: true});
  });

  app.get('/api/dispatch-capabilities', (_req: Request, res: Response) => {
    const telegramConfigured = Boolean(
      process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim(),
    );
    const emailConfigured = Boolean(
      process.env.WORKSHOP_EMAIL_TO?.trim() &&
        (process.env.RESEND_API_KEY?.trim() ||
          (process.env.SMTP_HOST?.trim() &&
            process.env.SMTP_USER?.trim() &&
            process.env.SMTP_PASS?.trim())),
    );
    res.json({telegramConfigured, emailConfigured});
  });

  app.post('/api/inquiries', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many inquiry submissions from this connection. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({error: 'Invalid inquiry payload.'});
      return;
    }

    const fullName = cleanText(body.fullName, 100);
    const phone = cleanText(body.phone, 32);
    const email = cleanText(body.email, 120);
    const service = cleanText(body.service, 60);
    const location = cleanText(body.location, 120);
    const dimensions = cleanText(body.dimensions, 120);
    const estimateSummary = cleanText(body.estimateSummary, 240);
    const timelineRaw = cleanText(body.timeline, 60);
    const details = cleanText(body.details, 2000);
    const preferredRaw = cleanText(body.preferredReply, 20);

    const fieldErrors: Record<string, string> = {};

    if (fullName.length < 2) {
      fieldErrors.fullName = 'Please enter your full name or company name.';
    }
    if (!phone || !isValidPhone(phone)) {
      fieldErrors.phone = 'Please provide a valid phone or Telegram number (at least 7 digits).';
    }
    if (email && !isValidEmail(email)) {
      fieldErrors.email = 'Please enter a valid email address.';
    }
    if (!ALLOWED_SERVICES.has(service)) {
      fieldErrors.service = 'Please select one of our metalwork services.';
    }
    if (details.length < 3) {
      fieldErrors.details = 'Please describe your project scope (at least 3 characters).';
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        error: 'Please check the highlighted inquiry fields.',
        fieldErrors,
      });
      return;
    }

    const timeline = ALLOWED_TIMELINES.has(timelineRaw)
      ? timelineRaw
      : 'Standard (2–4 weeks)';

    const preferredReply: InquiryInput['preferredReply'] =
      preferredRaw === 'Email' || preferredRaw === 'Phone Call' || preferredRaw === 'Telegram'
        ? preferredRaw
        : 'Telegram';

    const sanitized: InquiryInput = {
      fullName,
      phone,
      email,
      service,
      location,
      dimensions,
      timeline,
      details,
      estimateSummary,
      preferredReply,
    };

    const refId = buildReferenceId();
    const submittedAt = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

    const telegramHtml = formatTelegramHtml(refId, sanitized, submittedAt);
    const plainPreview = formatPlainPreview(refId, sanitized, submittedAt);
    const emailHtml = formatEmailHtml(refId, sanitized, submittedAt);

    const [telegramResult, emailResult] = await Promise.all([
      dispatchTelegram(telegramHtml),
      dispatchEmail(refId, sanitized, plainPreview, emailHtml),
    ]);

    const channels = [telegramResult, emailResult];
    const saved = appendStoredInquiry({
      referenceId: refId,
      submittedAt,
      fullName: sanitized.fullName,
      phone: sanitized.phone,
      email: sanitized.email,
      service: sanitized.service,
      location: sanitized.location,
      dimensions: sanitized.dimensions,
      timeline: sanitized.timeline,
      preferredReply: sanitized.preferredReply,
      estimateSummary: sanitized.estimateSummary,
      details: sanitized.details,
      channels,
      formattedDispatch: plainPreview,
    });

    res.status(201).json({
      referenceId: refId,
      submittedAt,
      saved,
      channels,
      formattedDispatch: plainPreview,
    });
  });

  if (!IS_PROD) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Zekaryas General Metal Works server listening on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
