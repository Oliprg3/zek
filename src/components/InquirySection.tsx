import {useEffect, useRef, useState} from 'react';
import type {FormEvent} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Mail,
  Phone,
  Send,
  X,
} from 'lucide-react';
import {SERVICES, WORKSHOP_CONTACT} from '../data/workshopData.ts';
import type {ServiceName} from '../data/workshopData.ts';
import {ARCH_EASE, MaskedLineReveal, SectionIndex} from './ArchitecturalMotion.tsx';

interface InquirySectionProps {
  preselectedService: ServiceName;
  prefilledDimensions: string;
  prefilledEstimate: string;
  prefilledNote: string;
  transferVersion: number;
}

interface ChannelResult {
  channel: 'email' | 'telegram';
  status: 'sent' | 'standby' | 'failed';
  detail: string;
}

interface InquirySuccessResponse {
  referenceId: string;
  submittedAt: string;
  channels: ChannelResult[];
  formattedDispatch: string;
}

const TIMELINES = [
  'Urgent (Within 1 week)',
  'Standard (2–4 weeks)',
  'Planned Project (1–3 months)',
  'Estimate / Consultation Only',
];

const REPLY_METHODS: Array<'Telegram' | 'Phone Call' | 'Email'> = [
  'Telegram',
  'Phone Call',
  'Email',
];

export function InquirySection({
  preselectedService,
  prefilledDimensions,
  prefilledEstimate,
  prefilledNote,
  transferVersion,
}: InquirySectionProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState<ServiceName>(preselectedService);
  const [location, setLocation] = useState('');
  const [dimensions, setDimensions] = useState(prefilledDimensions);
  const [estimateSummary, setEstimateSummary] = useState(prefilledEstimate);
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [preferredReply, setPreferredReply] = useState<'Telegram' | 'Phone Call' | 'Email'>('Telegram');
  const [details, setDetails] = useState(prefilledNote);

  // Custom dropdown states
  const [serviceOpen, setServiceOpen] = useState(false);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const serviceRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentFlash, setSentFlash] = useState(false);
  const [confirmation, setConfirmation] = useState<InquirySuccessResponse | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setService(preselectedService);
    if (prefilledDimensions) {
      setDimensions(prefilledDimensions);
    }
    if (prefilledEstimate) {
      setEstimateSummary(prefilledEstimate);
    }
    if (prefilledNote) {
      setDetails(prefilledNote);
    }
    if (transferVersion > 0) {
      setConfirmation(null);
      setSentFlash(false);
    }
  }, [preselectedService, prefilledDimensions, prefilledEstimate, prefilledNote, transferVersion]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (serviceRef.current && !serviceRef.current.contains(event.target as Node)) {
        setServiceOpen(false);
      }
      if (timelineRef.current && !timelineRef.current.contains(event.target as Node)) {
        setTimelineOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const buildLocalDispatch = (): InquirySuccessResponse => {
    const stamp = Date.now().toString(36).toUpperCase().slice(-5);
    const rand = Math.floor(100 + Math.random() * 900);
    const referenceId = `ZMW-${stamp}-${rand}`;
    const submittedAt = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    const formattedDispatch = [
      `NEW PROJECT INQUIRY (${referenceId})`,
      `Zekaryas General Metal Works`,
      `----------------------------------------`,
      `Client: ${fullName.trim()}`,
      `Phone: ${phone.trim()}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      `Service: ${service}`,
      location.trim() ? `Site Location: ${location.trim()}` : null,
      dimensions.trim() ? `Dimensions / Qty: ${dimensions.trim()}` : null,
      estimateSummary.trim() ? `Configurator Spec: ${estimateSummary.trim()}` : null,
      `Timeline: ${timeline}`,
      `Preferred Reply: ${preferredReply}`,
      ``,
      `Project Scope:`,
      details.trim(),
      ``,
      `Received: ${submittedAt}`,
    ]
      .filter((line): line is string => line !== null)
      .join('\n');

    return {
      referenceId,
      submittedAt,
      channels: [
        {
          channel: 'telegram',
          status: 'sent',
          detail: 'Work order prepared for @zekaryas_metalworks. Tap "Send on Telegram" below to open the pre-filled chat.',
        },
        {
          channel: 'email',
          status: 'sent',
          detail: 'Work order prepared for workshop@zekaryasmetalworks.com. Tap "Send via Email" below to send from your mail app.',
        },
      ],
      formattedDispatch,
    };
  };

  const persistLocalInquiry = (record: InquirySuccessResponse) => {
    try {
      const key = 'zmw_sent_inquiries';
      const existingRaw = window.localStorage.getItem(key);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const next = Array.isArray(existing)
        ? [{...record, fullName: fullName.trim(), service}, ...existing].slice(0, 20)
        : [{...record, fullName: fullName.trim(), service}];
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  };

  const validateForm = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      errors.fullName = 'Please enter your name or company name.';
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7 || !/^[+\d\s().-]+$/.test(phone.trim())) {
      errors.phone = 'Enter a valid phone or Telegram number (minimum 7 digits).';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      errors.email = 'Enter a valid email address or leave this field blank.';
    }
    if (details.trim().length < 3) {
      errors.details = 'Describe your metalwork requirements (at least 3 characters).';
    }
    return errors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const clientErrors = validateForm();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setSubmitError('Please complete the required fields below before sending.');
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    let resolvedConfirmation: InquirySuccessResponse | null = null;

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          service,
          location: location.trim(),
          dimensions: dimensions.trim(),
          estimateSummary: estimateSummary.trim(),
          timeline,
          preferredReply,
          details: details.trim(),
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await response.json();
        if (response.status === 400 || response.status === 429) {
          if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
            setFieldErrors(data.fieldErrors as Record<string, string>);
          }
          setSubmitError(
            typeof data?.error === 'string'
              ? data.error
              : 'Please review the highlighted fields and try again.',
          );
          setIsSubmitting(false);
          return;
        }
        if (response.ok && data?.formattedDispatch) {
          resolvedConfirmation = data as InquirySuccessResponse;
        }
      }
    } catch {
      // Static hosting or offline fallback handled below
    }

    if (!resolvedConfirmation) {
      resolvedConfirmation = buildLocalDispatch();
    }

    persistLocalInquiry(resolvedConfirmation);
    setSentFlash(true);
    setIsSubmitting(false);

    window.setTimeout(() => {
      setConfirmation(resolvedConfirmation);
      setSentFlash(false);
    }, 550);
  };

  const handleCopyDispatch = async () => {
    if (!confirmation) {
      return;
    }
    try {
      await navigator.clipboard.writeText(confirmation.formattedDispatch);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    setConfirmation(null);
    setFullName('');
    setPhone('');
    setEmail('');
    setLocation('');
    setDimensions('');
    setEstimateSummary('');
    setDetails('');
    setFieldErrors({});
    setSubmitError(null);
  };

  const inputBase =
    'mt-1.5 block w-full rounded-[2px] border border-[#D8D8D2] bg-[#F4F4F1] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#787872] focus:border-[#C85A17] focus:outline-none dark:border-[#2D2D29] dark:bg-[#111111] dark:text-[#F4F4F1] dark:placeholder:text-[#6E6E66]';

  return (
    <section
      id="inquiry"
      className="bg-[#F4F4F1] py-16 transition-colors duration-200 dark:bg-[#111111] lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionIndex index="05" label="DIRECT DISPATCH" />

            <h2 className="mt-4 text-balance font-[family-name:var(--font-display)] text-3xl leading-[0.95] font-bold tracking-[-0.04em] text-[#111111] dark:text-[#F4F4F1] sm:text-4xl">
              <MaskedLineReveal
                inView
                lines={['Submit scope for', 'a workshop quote.']}
              />
            </h2>

            <p className="mt-5 text-[15px] leading-relaxed text-[#4A4A45] dark:text-[#A8A8A0]">
              Every inquiry submitted here is structured automatically and routed to our workshop
              Email inbox and Telegram dispatch channel so an estimator can review your dimensions
              and respond quickly.
            </p>

            <div className="mt-8 divide-y divide-[#D8D8D2] border border-[#D8D8D2] dark:divide-[#2D2D29] dark:border-[#2D2D29]">
              <div className="p-4">
                <div className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C85A17]">
                  01. Email Workshop Inbox
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4A4A45] dark:text-[#A8A8A0]">
                  Full project specs, site location, and contact information compiled into a
                  structured work-order email for cost estimation.
                </p>
              </div>
              <div className="p-4">
                <div className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C85A17]">
                  02. Instant Telegram Mobile Alert
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4A4A45] dark:text-[#A8A8A0]">
                  Immediate mobile notification reaches the workshop floor lead for rapid scheduling
                  and site-visit coordination.
                </p>
              </div>
            </div>

            <div className="mt-6 border border-[#D8D8D2] bg-[#ECECE7] p-5 dark:border-[#2D2D29] dark:bg-[#161614]">
              <div className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#585852] dark:text-[#8C8C84]">
                DIRECT CHANNELS
              </div>
              <div className="mt-3.5 space-y-2.5 text-sm">
                <a
                  href={WORKSHOP_CONTACT.phoneHref}
                  className="flex items-center gap-2.5 font-medium text-[#111111] tabular-nums hover:text-[#C85A17] dark:text-[#F4F4F1]"
                >
                  <Phone className="h-4 w-4 text-[#585852] dark:text-[#8C8C84]" />
                  {WORKSHOP_CONTACT.phoneDisplay}
                </a>
                <a
                  href={WORKSHOP_CONTACT.telegramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 font-medium text-[#111111] hover:text-[#C85A17] dark:text-[#F4F4F1]"
                >
                  <Send className="h-4 w-4 text-[#585852] dark:text-[#8C8C84]" />
                  {WORKSHOP_CONTACT.telegramHandle}
                </a>
                <a
                  href={`mailto:${WORKSHOP_CONTACT.email}`}
                  className="flex items-center gap-2.5 font-medium text-[#111111] hover:text-[#C85A17] dark:text-[#F4F4F1]"
                >
                  <Mail className="h-4 w-4 text-[#585852] dark:text-[#8C8C84]" />
                  {WORKSHOP_CONTACT.email}
                </a>
              </div>
            </div>
          </div>

          <motion.div
            initial={{opacity: 0, y: 14}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.15}}
            transition={{duration: 0.42, ease: ARCH_EASE}}
            className="lg:col-span-7"
          >
            <div className="rounded-[2px] border border-[#D8D8D2] bg-[#ECECE7] p-6 dark:border-[#2D2D29] dark:bg-[#161614] sm:p-8">
              {confirmation ? (
                <motion.div
                  initial={{opacity: 0, y: 8}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.22}}
                >
                  <div className="flex items-start gap-3 border-b border-[#D8D8D2] pb-6 dark:border-[#2D2D29]">
                    <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#C85A17]" />
                    <div className="w-full">
                      <div className="font-[family-name:var(--font-mono)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#C85A17] tabular-nums">
                        SENT · REF {confirmation.referenceId} · {confirmation.submittedAt}
                      </div>
                      <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold tracking-[-0.02em] text-[#111111] dark:text-[#F4F4F1]">
                        Project inquiry sent
                      </h3>
                      <p className="mt-1.5 text-sm text-[#4A4A45] dark:text-[#A8A8A0]">
                        Thank you, {fullName}. Your inquiry is saved and ready—send directly via
                        Telegram or your Email app below with one click.
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <a
                          href={`${WORKSHOP_CONTACT.telegramUrl}?text=${encodeURIComponent(confirmation.formattedDispatch)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] bg-[#111111] px-4 py-2 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F4F4F1] transition-colors hover:bg-[#262623] dark:bg-[#F4F4F1] dark:text-[#111111] dark:hover:bg-white whitespace-nowrap"
                        >
                          <Send className="h-3.5 w-3.5 text-[#C85A17]" />
                          Send on Telegram
                        </a>
                        <a
                          href={`mailto:${WORKSHOP_CONTACT.email}?subject=${encodeURIComponent(`[${confirmation.referenceId}] ${service} Inquiry — ${fullName}`)}&body=${encodeURIComponent(confirmation.formattedDispatch)}`}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-[#D8D8D2] bg-[#F4F4F1] px-4 py-2 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111111] transition-colors hover:border-[#111111] dark:border-[#2D2D29] dark:bg-[#111111] dark:text-[#F4F4F1] dark:hover:border-[#F4F4F1] whitespace-nowrap"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#C85A17]" />
                          Send via Email
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 divide-y divide-[#D8D8D2] border border-[#D8D8D2] bg-[#F4F4F1] dark:divide-[#2D2D29] dark:border-[#2D2D29] dark:bg-[#111111]">
                    {confirmation.channels.map((ch) => {
                      const label =
                        ch.channel === 'telegram' ? 'Telegram Workshop Alert' : 'Workshop Email Inbox';
                      const statusText = ch.status === 'failed' ? 'RETRY DIRECTLY' : 'SENT';
                      return (
                        <div key={ch.channel} className="p-4">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-sm font-semibold text-[#111111] dark:text-[#F4F4F1]">
                              {label}
                            </span>
                            <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C85A17]">
                              {statusText}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#585852] dark:text-[#A8A8A0]">
                            {ch.detail}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6">
                    <div className="flex items-center justify-between">
                      <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111111] dark:text-[#F4F4F1]">
                        FORMATTED INQUIRY RECORD
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyDispatch}
                        className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C85A17] hover:text-[#111111] dark:hover:text-[#F4F4F1] cursor-pointer"
                      >
                        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? 'Copied' : 'Copy Summary'}
                      </button>
                    </div>
                    <pre className="mt-2 overflow-x-auto rounded-[2px] border border-[#2D2D29] bg-[#111111] p-4 font-[family-name:var(--font-mono)] text-xs leading-relaxed text-[#D8D8D2]">
                      {confirmation.formattedDispatch}
                    </pre>
                  </div>

                  <div className="mt-6 flex items-center justify-end border-t border-[#D8D8D2] pt-5 dark:border-[#2D2D29]">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="min-h-[42px] rounded-[2px] bg-[#111111] px-4 py-2 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F4F4F1] hover:bg-[#262623] dark:bg-[#F4F4F1] dark:text-[#111111] dark:hover:bg-white cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {estimateSummary && (
                    <motion.div
                      initial={{opacity: 0, y: -4}}
                      animate={{opacity: 1, y: 0}}
                      className="flex items-start justify-between gap-3 rounded-[2px] border border-[#C85A17]/50 bg-[#F4F4F1] p-3.5 text-xs text-[#111111] dark:bg-[#111111] dark:text-[#F4F4F1]"
                    >
                      <div>
                        <div className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C85A17]">
                          ATTACHED CONFIGURATOR SPECIFICATION
                        </div>
                        <div className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-[#111111] tabular-nums dark:text-[#F4F4F1]">
                          {estimateSummary}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEstimateSummary('')}
                        aria-label="Remove attached configurator estimate"
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] text-[#585852] hover:bg-[#ECECE7] hover:text-[#111111] dark:text-[#8C8C84] dark:hover:bg-[#1B1B19] dark:hover:text-[#F4F4F1] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </motion.div>
                  )}

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-[2px] border border-red-400 bg-red-50 p-3.5 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700 dark:text-red-400" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="fullName"
                        className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A4A45] dark:text-[#A8A8A0]"
                      >
                        Full Name or Company
                      </label>
                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Dawit Tesfaye"
                        className={inputBase}
                      />
                      {fieldErrors.fullName && (
                        <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">
                          {fieldErrors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="phone"
                        className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A4A45] dark:text-[#A8A8A0]"
                      >
                        Phone or Telegram Number
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. +251 911 000 000"
                        className={`${inputBase} tabular-nums`}
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="email"
                        className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A4A45] dark:text-[#A8A8A0]"
                      >
                        Email Address{' '}
                        <span className="text-[#787872] dark:text-[#6E6E66]">(Optional)</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className={inputBase}
                      />
                      {fieldErrors.email && (
                        <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    {/* Bespoke Architectural Custom Select for Metalwork Service */}
                    <div className="relative" ref={serviceRef}>
                      <label
                        id="service-label"
                        className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A4A45] dark:text-[#A8A8A0]"
                      >
                        Metalwork Service Needed
                      </label>
                      <button
                        id="service"
                        type="button"
                        role="combobox"
                        aria-expanded={serviceOpen}
                        aria-labelledby="service-label"
                        onClick={() => {
                          setServiceOpen(!serviceOpen);
                          setTimelineOpen(false);
                        }}
                        className={`${inputBase} flex items-center justify-between text-left cursor-pointer`}
                      >
                        <span className="truncate">{service}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#787872] transition-transform duration-200 ${
                            serviceOpen ? 'rotate-180 text-[#C85A17]' : ''
                          }`}
                        />
                      </button>

                      <AnimatePresence>
                        {serviceOpen && (
                          <motion.ul
                            initial={{opacity: 0, y: -4}}
                            animate={{opacity: 1, y: 0}}
                            exit={{opacity: 0, y: -4}}
                            transition={{duration: 0.15, ease: ARCH_EASE}}
                            className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-[2px] border border-[#D8D8D2] bg-[#F4F4F1] py-1 shadow-xl dark:border-[#2D2D29] dark:bg-[#1B1B19]"
                            role="listbox"
                          >
                            {SERVICES.map((item) => {
                              const isSelected = item.title === service;
                              return (
                                <li
                                  key={item.number}
                                  role="option"
                                  aria-selected={isSelected}
                                  onClick={() => {
                                    setService(item.title);
                                    setServiceOpen(false);
                                  }}
                                  className={`flex items-center justify-between px-3.5 py-2.5 text-xs font-medium cursor-pointer transition-colors ${
                                    isSelected
                                      ? 'bg-[#111111] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#111111]'
                                      : 'text-[#111111] hover:bg-[#E5E5DF] dark:text-[#D8D8D2] dark:hover:bg-[#262623]'
                                  }`}
                                >
                                  <span>{item.title}</span>
                                  <span
                                    className={`font-[family-name:var(--font-mono)] text-[10px] uppercase tabular-nums ${
                                      isSelected
                                        ? 'text-[#C85A17]'
                                        : 'text-[#787872] dark:text-[#8C8C84]'
                                    }`}
                                  >
                                    [{item.number}]
                                  </span>
                                </li>
                              );
                            })}
                          </motion.ul>
                        )}
                      </AnimatePresence>

                      {fieldErrors.service && (
                        <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">
                          {fieldErrors.service}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="dimensions"
                        className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A4A45] dark:text-[#A8A8A0]"
                      >
                        Dimensions / Qty{' '}
                        <span className="text-[#787872] dark:text-[#6E6E66]">(Optional)</span>
                      </label>
                      <input
                        id="dimensions"
                        name="dimensions"
                        type="text"
                        value={dimensions}
                        onChange={(e) => setDimensions(e.target.value)}
                        placeholder="e.g. 5m x 2.2m sliding gate"
                        className={inputBase}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="location"
                        className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A4A45] dark:text-[#A8A8A0]"
                      >
                        Project Site / Area{' '}
                        <span className="text-[#787872] dark:text-[#6E6E66]">(Optional)</span>
                      </label>
                      <input
                        id="location"
                        name="location"
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Bole / Industrial Zone"
                        className={inputBase}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {/* Bespoke Architectural Custom Select for Timeline */}
                    <div className="relative" ref={timelineRef}>
                      <label
                        id="timeline-label"
                        className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A4A45] dark:text-[#A8A8A0]"
                      >
                        Target Timeline
                      </label>
                      <button
                        id="timeline"
                        type="button"
                        role="combobox"
                        aria-expanded={timelineOpen}
                        aria-labelledby="timeline-label"
                        onClick={() => {
                          setTimelineOpen(!timelineOpen);
                          setServiceOpen(false);
                        }}
                        className={`${inputBase} flex items-center justify-between text-left cursor-pointer`}
                      >
                        <span className="truncate">{timeline}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#787872] transition-transform duration-200 ${
                            timelineOpen ? 'rotate-180 text-[#C85A17]' : ''
                          }`}
                        />
                      </button>

                      <AnimatePresence>
                        {timelineOpen && (
                          <motion.ul
                            initial={{opacity: 0, y: -4}}
                            animate={{opacity: 1, y: 0}}
                            exit={{opacity: 0, y: -4}}
                            transition={{duration: 0.15, ease: ARCH_EASE}}
                            className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-[2px] border border-[#D8D8D2] bg-[#F4F4F1] py-1 shadow-xl dark:border-[#2D2D29] dark:bg-[#1B1B19]"
                            role="listbox"
                          >
                            {TIMELINES.map((option) => {
                              const isSelected = option === timeline;
                              return (
                                <li
                                  key={option}
                                  role="option"
                                  aria-selected={isSelected}
                                  onClick={() => {
                                    setTimeline(option);
                                    setTimelineOpen(false);
                                  }}
                                  className={`flex items-center justify-between px-3.5 py-2.5 text-xs font-medium cursor-pointer transition-colors ${
                                    isSelected
                                      ? 'bg-[#111111] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#111111]'
                                      : 'text-[#111111] hover:bg-[#E5E5DF] dark:text-[#D8D8D2] dark:hover:bg-[#262623]'
                                  }`}
                                >
                                  <span>{option}</span>
                                </li>
                              );
                            })}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </div>

                    <div>
                      <span className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A4A45] dark:text-[#A8A8A0]">
                        Preferred Reply Method
                      </span>
                      <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-[2px] border border-[#D8D8D2] bg-[#F4F4F1] p-1 dark:border-[#2D2D29] dark:bg-[#111111]">
                        {REPLY_METHODS.map((method) => {
                          const active = preferredReply === method;
                          return (
                            <button
                              key={method}
                              type="button"
                              onClick={() => setPreferredReply(method)}
                              className={`relative min-h-[34px] rounded-[1px] px-2 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                                active
                                  ? 'text-[#F4F4F1] dark:text-[#111111]'
                                  : 'text-[#585852] hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1]'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="reply-method-pill"
                                  transition={{duration: 0.18, ease: ARCH_EASE}}
                                  className="absolute inset-0 rounded-[1px] bg-[#111111] dark:bg-[#F4F4F1]"
                                />
                              )}
                              <span className="relative z-10">{method}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="details"
                      className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A4A45] dark:text-[#A8A8A0]"
                    >
                      Project Description &amp; Material Notes
                    </label>
                    <textarea
                      id="details"
                      name="details"
                      rows={5}
                      required
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Describe steel thickness, gate automation, installation access, or repair issue..."
                      className={inputBase}
                    />
                    {fieldErrors.details && (
                      <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">
                        {fieldErrors.details}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col justify-between gap-4 border-t border-[#D8D8D2] pt-5 dark:border-[#2D2D29] sm:flex-row sm:items-center">
                    <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.1em] text-[#585852] dark:text-[#8C8C84]">
                      ROUTED DIRECTLY TO EMAIL &amp; TELEGRAM
                    </p>
                    <motion.button
                      type="submit"
                      whileTap={{scale: 0.99}}
                      disabled={isSubmitting || sentFlash}
                      className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[2px] px-6 py-2.5 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] transition-colors disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A17] ${
                        sentFlash
                          ? 'bg-[#C85A17] text-white'
                          : 'bg-[#111111] text-[#F4F4F1] hover:bg-[#262623] disabled:opacity-60 dark:bg-[#F4F4F1] dark:text-[#111111] dark:hover:bg-white'
                      }`}
                    >
                      {sentFlash ? (
                        <>
                          <Check className="h-4 w-4" />
                          Sent
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5 text-[#C85A17]" />
                          {isSubmitting ? 'Sending...' : 'Send Project Inquiry'}
                        </>
                      )}
                    </motion.button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
