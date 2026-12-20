import { ReactNode, useEffect, useState } from 'react';
import { BotanicalPanel } from './brand/Botanical';

interface Props {
  src?: string | null;
  alt: string;
  className?: string;
  /** Shown when there is no src or the file fails to load. Defaults to a drawn botanical panel. */
  fallback?: ReactNode;
  tone?: string;
  loading?: 'lazy' | 'eager';
}

export default function SmartImage({ src, alt, className = '', fallback, tone, loading = 'lazy' }: Props) {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  if (failed) {
    return <>{fallback ?? <BotanicalPanel tone={tone} />}</>;
  }

  return (
    <img
      src={src || undefined}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
