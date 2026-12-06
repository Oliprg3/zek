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

export async function POST(request: Request): Promise<Response> {
  let body: Record<string, unknown> | null = null;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({error: 'Invalid inquiry payload.'}, {status: 400});
  }

  if (!body || typeof body !== 'object') {
    return Response.json({error: 'Invalid inquiry payload.'}, {status: 400});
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
    return Response.json(
      {error: 'Please check the highlighted inquiry fields.', fieldErrors},
      {status: 400},
    );
  }

  const timeline = ALLOWED_TIMELINES.has(timelineRaw)
    ? timelineRaw
    : 'Standard (2–4 weeks)';
  const preferredReply =
    preferredRaw === 'Email' || preferredRaw === 'Phone Call' || preferredRaw === 'Telegram'
      ? preferredRaw
      : 'Telegram';

  const refId = buildReferenceId();
  const submittedAt = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

  const formattedDispatch = [
    `NEW PROJECT INQUIRY (${refId})`,
    `Zekaryas General Metal Works`,
    `----------------------------------------`,
    `Client: ${fullName}`,
    `Phone: ${phone}`,
    email ? `Email: ${email}` : null,
    `Service: ${service}`,
    location ? `Site Location: ${location}` : null,
    dimensions ? `Dimensions / Qty: ${dimensions}` : null,
    estimateSummary ? `Configurator Spec: ${estimateSummary}` : null,
    `Timeline: ${timeline}`,
    `Preferred Reply: ${preferredReply}`,
    ``,
    `Project Scope:`,
    details,
    ``,
    `Received: ${submittedAt}`,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  const channels: Array<{
    channel: 'telegram' | 'email';
    status: 'sent' | 'standby' | 'failed';
    detail: string;
  }> = [];

  const tgToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const tgChat = process.env.TELEGRAM_CHAT_ID?.trim();
  if (tgToken && tgChat) {
    try {
      const telegramHtml = [
        `<b>NEW PROJECT INQUIRY · ${escapeHtml(refId)}</b>`,
        `<b>Zekaryas General Metal Works</b>`,
        ``,
        `<b>Client:</b> ${escapeHtml(fullName)}`,
        `<b>Phone:</b> ${escapeHtml(phone)}`,
        email ? `<b>Email:</b> ${escapeHtml(email)}` : null,
        `<b>Service:</b> ${escapeHtml(service)}`,
        location ? `<b>Site Location:</b> ${escapeHtml(location)}` : null,
        dimensions ? `<b>Dimensions / Qty:</b> ${escapeHtml(dimensions)}` : null,
        estimateSummary ? `<b>Configurator Spec:</b> ${escapeHtml(estimateSummary)}` : null,
        `<b>Timeline:</b> ${escapeHtml(timeline)}`,
        `<b>Preferred Reply:</b> ${escapeHtml(preferredReply)}`,
        ``,
        `<b>Project Scope:</b>`,
        escapeHtml(details),
        ``,
        `<i>Received: ${escapeHtml(submittedAt)}</i>`,
      ]
        .filter((line): line is string => line !== null)
        .join('\n');

      const tgRes = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          chat_id: tgChat,
          text: telegramHtml,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
      });
      channels.push(
        tgRes.ok
          ? {
              channel: 'telegram',
              status: 'sent',
              detail: 'Instant project alert delivered to the workshop Telegram channel.',
            }
          : {
              channel: 'telegram',
              status: 'failed',
              detail: 'Telegram delivery could not be completed with the configured credentials.',
            },
      );
    } catch {
      channels.push({
        channel: 'telegram',
        status: 'failed',
        detail: 'Network error while sending the Telegram notification.',
      });
    }
  } else {
    channels.push({
      channel: 'telegram',
      status: 'standby',
      detail: 'Inquiry recorded. Tap "Send on Telegram" below to dispatch this pre-filled message directly.',
    });
  }

  const emailTo = process.env.WORKSHOP_EMAIL_TO?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const smtpFrom = process.env.SMTP_FROM?.trim() || 'inquiries@zekaryasmetalworks.com';

  if (resendKey && emailTo) {
    try {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: smtpFrom,
          to: [emailTo],
          reply_to: email || undefined,
          subject: `[${refId}] ${service} Inquiry — ${fullName}`,
          text: formattedDispatch,
        }),
      });
      channels.push(
        emailRes.ok
          ? {
              channel: 'email',
              status: 'sent',
              detail: 'Formatted inquiry emailed to the workshop inbox.',
            }
          : {
              channel: 'email',
              status: 'failed',
              detail: 'Email dispatch service rejected the request.',
            },
      );
    } catch {
      channels.push({
        channel: 'email',
        status: 'failed',
        detail: 'Network error while connecting to the email service.',
      });
    }
  } else {
    channels.push({
      channel: 'email',
      status: 'standby',
      detail: 'Inquiry recorded. Tap "Send via Email" below to send directly from your mail app.',
    });
  }

  return Response.json(
    {
      referenceId: refId,
      submittedAt,
      saved: true,
      channels,
      formattedDispatch,
    },
    {status: 201},
  );
}
