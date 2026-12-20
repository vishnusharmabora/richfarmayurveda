/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Warm neutrals in place of Tailwind's cool grey, so older `gray-*` classes match the paper palette.
        gray: {
          50: '#FAF7F1',
          100: '#F2EDE3',
          200: '#E4DCCD',
          300: '#CEC4B2',
          400: '#A39B8B',
          500: '#7B766A',
          600: '#5F5B51',
          700: '#47463E',
          800: '#2F322B',
          900: '#1D2A1F',
        },
        // Forest: the brand's deep herbal green. Kept under the name `green` so every page re-skins.
        green: {
          50: '#F2F5EF',
          100: '#E3EADD',
          200: '#C7D5BC',
          300: '#A2B993',
          400: '#7C9B6B',
          500: '#5C7F4D',
          600: '#46673B',
          700: '#33512E',
          800: '#263E24',
          900: '#18291A',
          950: '#0F1B11',
        },
        // Turmeric brass: the accent.
        gold: {
          50: '#FBF6EA',
          100: '#F5EACB',
          200: '#ECD69C',
          300: '#E0BD69',
          400: '#D4A445',
          500: '#C58C2E',
          600: '#A97425',
          700: '#885B1F',
          800: '#6A461A',
        },
        // Paper tones for backgrounds.
        ivory: {
          DEFAULT: '#F8F4EC',
          50: '#FDFBF7',
          100: '#F8F4EC',
          200: '#F1EADC',
          300: '#E7DCC6',
          400: '#D6C6A6',
        },
        ink: {
          DEFAULT: '#1D2A1F',
          soft: '#4A5649',
          muted: '#7D857A',
        },
        clay: {
          DEFAULT: '#B0532F',
          50: '#FBEFEA',
          600: '#9A4626',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
        deva: ['"Tiro Devanagari Hindi"', '"Noto Serif Devanagari"', 'serif'],
      },
      boxShadow: {
        // Hairline plus a soft warm shadow: every `shadow-sm` card reads as paper on paper.
        sm: '0 0 0 1px rgba(29, 42, 31, 0.07), 0 1px 2px rgba(29, 42, 31, 0.04)',
        soft: '0 0 0 1px rgba(29, 42, 31, 0.06), 0 18px 40px -18px rgba(29, 42, 31, 0.25)',
        lift: '0 0 0 1px rgba(29, 42, 31, 0.06), 0 28px 60px -24px rgba(29, 42, 31, 0.35)',
      },
      borderRadius: {
        arch: '999px 999px 1.25rem 1.25rem',
      },
      backgroundImage: {
        'hero-gradient': 'radial-gradient(120% 140% at 85% 0%, #33512E 0%, #18291A 55%, #0F1B11 100%)',
      },
      letterSpacing: {
        eyebrow: '0.22em',
      },
      maxWidth: {
        site: '84rem',
      },
    },
  },
  plugins: [],
};
