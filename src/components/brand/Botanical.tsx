import { useId } from 'react';

/** A hand-drawn style herb sprig, used as an ornament. */
export function Sprig({ className = '', color = 'currentColor' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 120 220" className={className} fill="none" stroke={color} strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
      <path d="M60 215C58 160 62 110 60 10" />
      <path d="M60 40c-14-6-22-18-22-30 13 2 22 14 22 30z" />
      <path d="M60 40c14-6 22-18 22-30-13 2-22 14-22 30z" />
      <path d="M60 80c-20-4-32-18-34-34 17 2 31 16 34 34z" />
      <path d="M60 80c20-4 32-18 34-34-17 2-31 16-34 34z" />
      <path d="M60 125c-24-2-40-18-44-38 21 1 39 18 44 38z" />
      <path d="M60 125c24-2 40-18 44-38-21 1-39 18-44 38z" />
      <path d="M60 170c-22 0-38-14-42-32 20 0 37 14 42 32z" />
      <path d="M60 170c22 0 38-14 42-32-20 0-37 14-42 32z" />
      <path d="M38 10c6 12 14 22 22 30M82 10c-6 12-14 22-22 30" opacity=".5" />
    </svg>
  );
}

/** A small decorative divider: line, diamond, line. */
export function Flourish({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-10 bg-current opacity-40" />
      <svg viewBox="0 0 12 12" className="h-2.5 w-2.5">
        <path d="M6 0l6 6-6 6-6-6z" fill="currentColor" />
      </svg>
      <span className="h-px w-10 bg-current opacity-40" />
    </div>
  );
}

/** A slowly turning round seal with text on its rim. */
export function Seal({
  text = 'PURE · ROOTED · AYURVEDIC · FARM TO HOME · ',
  className = 'h-32 w-32',
  tone = 'light',
}: {
  text?: string;
  className?: string;
  tone?: 'light' | 'dark';
}) {
  const id = useId().replace(/:/g, '');
  const fg = tone === 'light' ? '#F8F4EC' : '#18291A';
  const bg = tone === 'light' ? '#C58C2E' : '#ECD69C';
  return (
    <div className={className} aria-hidden="true">
      <div className="relative h-full w-full">
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full animate-spin-slow">
        <defs>
          <path id={`seal-${id}`} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <circle cx="100" cy="100" r="98" fill={bg} />
        <text fill={fg} fontSize="15.5" fontWeight="600" letterSpacing="4.2" fontFamily="DM Sans, sans-serif">
          <textPath href={`#seal-${id}`}>{text}</textPath>
        </text>
      </svg>
      <svg viewBox="0 0 64 64" className="absolute inset-[30%]">
        <path d="M32 54V20" stroke={fg} strokeWidth="2" strokeLinecap="round" />
        <path d="M32 22c-1-8 3-14 10-16 1 8-3 14-10 16z" fill={fg} />
        <path d="M32 33c-2-7-9-10-16-9 2 7 9 10 16 9z" fill={fg} />
        <path d="M32 42c2-7 9-10 16-9-2 7-9 10-16 9z" fill={fg} />
      </svg>
      </div>
    </div>
  );
}

/**
 * A drawn botanical panel. It stands in for any photo that has not been added yet,
 * so the layout looks finished before the real images arrive.
 */
export function BotanicalPanel({ tone = '#33512E', label, className = '' }: { tone?: string; label?: string; className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`} style={{ backgroundColor: tone }}>
      <svg className="absolute inset-0 h-full w-full opacity-[0.16]" aria-hidden="true">
        <defs>
          <pattern id={`dots-${id}`} width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.1" fill="#F8F4EC" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#dots-${id})`} />
      </svg>
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(90% 70% at 50% 100%, rgba(248,244,236,0.22), transparent 70%)' }}
      />
      <div className="absolute inset-x-0 bottom-0 flex h-[74%] justify-center">
        <Sprig className="h-full text-ivory-50/80 animate-sway" />
      </div>
      {label && (
        <span className="absolute inset-x-4 top-[27%] text-center font-display text-lg italic text-ivory-50/90">{label}</span>
      )}
    </div>
  );
}
