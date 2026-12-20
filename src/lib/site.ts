// Store details and brand imagery in one place. Edit these values; the pages read from here.

export const SITE = {
  name: 'Rich Farm Ayurveda',
  // TODO: confirm the real phone, email and address before launch.
  phone: '+91 70145 61194',
  email: 'support@richfarmayurveda.com',
  address: 'Rich Farm, Natural Valley, Kalwar, Jaipur, Rajasthan, India, 303706',
  freeDeliveryMin: 499,
  coupon: { code: 'AYUR15', text: '15% off orders above ₹299' },
  // Add full profile URLs to show the icons in the footer. Empty values are hidden.
  social: {
    instagram: '',
    facebook: '',
    youtube: '',
  },
};

// Put the image files in public/images/. A missing image falls back to a drawn botanical panel.
export const IMAGES = {
  hero: '/images/hero.jpg',
  story: '/images/story.jpg',
  ritual: '/images/ritual.jpg',
  login: '/images/login.jpg',
};

export const HERBS = [
  { en: 'Ashwagandha', hi: 'अश्वगंधा' },
  { en: 'Tulsi', hi: 'तुलसी' },
  { en: 'Brahmi', hi: 'ब्राह्मी' },
  { en: 'Triphala', hi: 'त्रिफला' },
  { en: 'Amla', hi: 'आंवला' },
  { en: 'Neem', hi: 'नीम' },
  { en: 'Shatavari', hi: 'शतावरी' },
  { en: 'Giloy', hi: 'गिलोय' },
  { en: 'Haldi', hi: 'हल्दी' },
  { en: 'Bhringraj', hi: 'भृंगराज' },
];

// Shop-by-category tiles. `value` must match a product category in lib/types.ts.
export const CATEGORY_TILES = [
  { value: 'digestive', label: 'Digestive Health', hi: 'पाचन', blurb: 'Churnas for a calm, steady gut', image: '/images/cat-digestive.jpg', tone: '#C58C2E' },
  { value: 'immunity', label: 'Immunity', hi: 'रोग प्रतिरोधक', blurb: 'Daily defence, the old way', image: '/images/cat-immunity.jpg', tone: '#5C7F4D' },
  { value: 'wellness', label: 'Wellness', hi: 'स्वास्थ्य', blurb: 'Balance for body and mind', image: '/images/cat-wellness.jpg', tone: '#885B1F' },
  { value: 'hair', label: 'Hair Care', hi: 'केश', blurb: 'Oils steeped in bhringraj', image: '/images/cat-hair.jpg', tone: '#33512E' },
  { value: 'skin', label: 'Skin Care', hi: 'त्वचा', blurb: 'Ubtans and herbal glow', image: '/images/cat-skin.jpg', tone: '#B0532F' },
];
