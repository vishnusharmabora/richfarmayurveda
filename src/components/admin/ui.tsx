import { ReactNode, useEffect } from 'react';
import { X } from 'lucide-react';

const STATUS_STYLES: Record<string, string> = {
  Pending: 'bg-gold-100 text-gold-800',
  Confirmed: 'bg-green-100 text-green-800',
  Shipped: 'bg-[#E3ECF1] text-[#2F5468]',
  'Out for Delivery': 'bg-[#F3E6DA] text-[#8A4B22]',
  Delivered: 'bg-green-700 text-ivory-50',
  Cancelled: 'bg-clay-50 text-clay-600',
  paid: 'bg-green-100 text-green-800',
  pending: 'bg-gold-100 text-gold-800',
  failed: 'bg-clay-50 text-clay-600',
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-ivory-300/60 text-ink-muted',
};

export function StatusBadge({ status, className = '' }: { status: string; className?: string }) {
  return <span className={`badge ${STATUS_STYLES[status] || 'bg-ivory-200 text-ink-soft'} ${className}`}>{status}</span>;
}

export function Field({ label, hint, children, className = '' }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="admin-label">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-[12px] text-ink-muted">{hint}</p>}
    </div>
  );
}

export function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />;
}

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
  size = 'md',
}: {
  open: boolean;
  title: string;
  subtitle?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'lg';
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-green-950/45 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div
        className={`relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-ivory-50 shadow-lift animate-scale-in sm:rounded-3xl ${
          size === 'lg' ? 'sm:max-w-3xl' : 'sm:max-w-lg'
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink/[0.07] px-7 py-5">
          <div>
            <h2 className="font-display text-2xl font-light text-green-950">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[13px] text-ink-muted">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="admin-icon-btn -mr-2" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-7 py-6">{children}</div>
        {footer && <div className="flex justify-end gap-3 border-t border-ink/[0.07] bg-ivory-100 px-7 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-700">{icon}</span>
      <p className="mt-4 font-display text-xl text-green-950">{title}</p>
      {text && <p className="mt-1 max-w-xs text-sm text-ink-muted">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function SkeletonRows({ cols, rows = 5 }: { cols: number; rows?: number }) {
  return (
    <>
      {[...Array(rows)].map((_, i) => (
        <tr key={i}>
          <td colSpan={cols}>
            <div className="h-5 rounded-lg animate-shimmer" />
          </td>
        </tr>
      ))}
    </>
  );
}
