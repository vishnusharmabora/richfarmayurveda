import { Link } from 'react-router-dom';

const LOGO_SRC = '/WhatsApp_Image_2026-06-14_at_2.54.44_PM.jpeg';

interface ImageProps {
  className?: string;
  /** On dark backgrounds the logo sits on a white tile so its white background reads as intended. */
  onDark?: boolean;
}

/** The original Rich Farm Ayurveda logo. The slight zoom trims the grey frame drawn into the image file. */
export function LogoImage({ className = 'h-14 w-14', onDark = false }: ImageProps) {
  return (
    <span
      className={`inline-block overflow-hidden ${onDark ? 'rounded-xl bg-white p-0.5 shadow-md' : 'rounded-lg'} ${className}`}
    >
      <img
        src={LOGO_SRC}
        alt="Rich Farm Ayurveda"
        className={`h-full w-full scale-[1.12] object-contain ${onDark ? '' : 'mix-blend-multiply'}`}
      />
    </span>
  );
}

interface LogoProps {
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  to?: string;
}

export default function Logo({ tone = 'dark', size = 'md', to = '/' }: LogoProps) {
  const box = size === 'lg' ? 'h-28 w-28' : size === 'sm' ? 'h-14 w-14' : 'h-[92px] w-[92px]';
  return (
    <Link to={to} className="group inline-flex items-center" aria-label="Rich Farm Ayurveda home">
      <LogoImage
        onDark={tone === 'light'}
        className={`${box} transition-all duration-500 group-hover:scale-105`}
      />
    </Link>
  );
}
