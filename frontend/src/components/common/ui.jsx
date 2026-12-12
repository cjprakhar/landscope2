import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Info, Loader2, RefreshCw, SearchX } from 'lucide-react';
import { SAMPLE_DATA_NOTE, TONE } from '../../utils/scoring';

export function Logo({ light = false, compact = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={light ? '#F7F7F2' : '#174C3C'} />
        <path d="M7 22.5c3-1.2 5.5-1.2 9 0s6 1.2 9 0" fill="none" stroke={light ? '#174C3C' : '#A9BDAE'} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M16 7a5.5 5.5 0 0 0-5.5 5.5c0 4 5.5 8.5 5.5 8.5s5.5-4.5 5.5-8.5A5.5 5.5 0 0 0 16 7z" fill="#C49A52" />
        <circle cx="16" cy="12.5" r="2" fill={light ? '#F7F7F2' : '#174C3C'} />
      </svg>
      {!compact && (
        <span className={`font-display text-[22px] leading-none ${light ? 'text-white' : 'text-ink'}`}>LandScope</span>
      )}
    </span>
  );
}

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`animate-spin ${className}`} aria-label="Loading" />;
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted" role="status">
      <Spinner className="h-6 w-6 text-forest" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function Badge({ tone = 'neutral', children, className = '' }) {
  return <span className={`badge ${TONE[tone]?.badge || TONE.neutral.badge} ${className}`}>{children}</span>;
}

export function ProgressBar({ value, max = 100, tone = 'brand', label, className = 'h-1.5' }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={`w-full overflow-hidden rounded-full bg-line ${className}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
      <div className={`h-full rounded-full ${TONE[tone].bar} transition-[width] duration-700 ease-out`} style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Circular overall-score indicator. */
export function ScoreRing({ score, size = 56, stroke = 5, tone = 'brand', label = 'Overall score', light = false }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${score} out of 100`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill={light ? 'rgba(255,255,255,0.92)' : 'none'} stroke={light ? 'rgba(255,255,255,0.5)' : '#E7E9E4'} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={TONE[tone].hex} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: 'stroke-dashoffset .7s ease' }} />
      </svg>
      <span className="num absolute inset-0 flex items-center justify-center font-semibold text-ink" style={{ fontSize: size * 0.32 }}>
        {score}
      </span>
    </div>
  );
}
export const ScoreIndicator = ScoreRing;

export function InfoTip({ text, className = '', light = false }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <span ref={ref} className={`relative inline-flex align-middle ${className}`}>
      <button
        type="button"
        aria-describedby={open ? id : undefined}
        aria-label="How is this calculated?"
        onClick={() => setOpen((o) => !o)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className={`rounded-full p-0.5 transition ${light ? 'text-white/70 hover:text-white' : 'text-muted hover:text-forest'}`}
      >
        <Info className="h-4 w-4" />
      </button>
      {open && (
        <span id={id} role="tooltip" className="absolute left-1/2 top-full z-50 mt-2 w-64 -translate-x-1/2 animate-fade-in rounded-lg bg-forest-deep px-3 py-2 text-left font-sans text-xs font-normal normal-case leading-relaxed tracking-normal text-white shadow-pop">
          {text}
        </span>
      )}
    </span>
  );
}

export function EmptyState({ icon: Icon = SearchX, title, message, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-forest-50 text-forest">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-display text-2xl">{title}</h3>
      {message && <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center" role="alert">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-danger-bg text-danger">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="font-display text-2xl">We couldn&apos;t load this</h3>
      <p className="mt-2 max-w-md text-sm text-muted">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary mt-6">
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
      )}
    </div>
  );
}

/** The consistent sample-data disclosure shown wherever locality statistics appear. */
export function SampleDataNote({ className = '', light = false }) {
  return (
    <p className={`flex items-start gap-2 text-xs leading-relaxed ${light ? 'text-white/80' : 'text-muted'} ${className}`}>
      <Info className="mt-px h-3.5 w-3.5 shrink-0" />
      <span>{SAMPLE_DATA_NOTE} Coordinates are approximate.</span>
    </p>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, action, as: H = 'h2', size = 'md' }) {
  const sizes = { sm: 'text-xl', md: 'text-[28px] sm:text-[32px]', lg: 'text-4xl sm:text-5xl' };
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <H className={`display ${sizes[size]}`}>{title}</H>
        {subtitle && <p className="mt-2 text-[15px] leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** Compact header for cards/panels. */
export function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', danger, busy, onConfirm, onCancel }) {
  const confirmRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && !busy && onCancel();
    document.addEventListener('keydown', onKey);
    setTimeout(() => confirmRef.current?.focus(), 0);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, busy, onCancel]);
  if (!open) return null;
  // Portalled to <body>: animated (transformed) page containers would otherwise trap position: fixed.
  return createPortal(
    <div className="fixed inset-0 z-[900] flex animate-fade-in items-center justify-center bg-forest-deep/40 p-4 backdrop-blur-[2px]" onClick={() => !busy && onCancel()}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-msg" className="card w-full max-w-md animate-fade-up p-6 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex gap-4">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${danger ? 'bg-danger-bg text-danger' : 'bg-forest-50 text-forest'}`}>
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 id="confirm-title" className="text-lg font-semibold">{title}</h3>
            <p id="confirm-msg" className="mt-1.5 text-sm leading-relaxed text-muted">{message}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button className="btn-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
          <button ref={confirmRef} className={danger ? 'btn-danger' : 'btn-primary'} onClick={onConfirm} disabled={busy}>
            {busy && <Spinner className="h-4 w-4" />} {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
