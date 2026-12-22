/**
 * SnapFrame Configuration
 * Centralized settings for layouts, themes, filters, timer, and stickers.
 */

export const SESSION_CONFIG = {
  // Session countdown starts at 99 as shown in Figma
  DURATION_SECONDS: 99,
  // Grace period when timer reaches 0 before hard reset
  GRACE_PERIOD_SECONDS: 10,
};

export const LAYOUTS = [
  {
    id: '1',
    name: 'Layout 1',
    title: '4 Pose Strip',
    sizeLabel: 'Size: 6x2 (Strip) 4 Pose',
    photoCount: 4,
    aspect: 'strip', // vertical strip 1 column x 4 rows
    description: 'Classic vertical photobooth strip with 4 poses stacked vertically.',
    badge: '6x2 Strip',
  },
  {
    id: '2',
    name: 'Layout 2',
    title: '4 Pose 2x2 Grid',
    sizeLabel: 'Size: 6x4 (4R) 4 Pose',
    photoCount: 4,
    aspect: 'grid', // landscape 2x2 grid
    description: 'Postcard format with 4 photos arranged in a 2x2 balanced grid.',
    badge: '6x4 (4R)',
  },
  {
    id: '3',
    name: 'Layout 3',
    title: '2 Pose Split Card',
    sizeLabel: 'Size: 6x4 (4R) 2 Pose',
    photoCount: 2,
    aspect: 'split', // 2 photos on left, branding/note on right
    description: 'Modern split card with 2 vertical shots on the left and note card on the right.',
    badge: '6x4 (4R)',
  },
  {
    id: '4',
    name: 'Layout 4',
    title: '2 Pose Portrait',
    sizeLabel: 'Size: 6x4 (4R) 2 Pose',
    photoCount: 2,
    aspect: 'duo', // portrait card with 2 photos stacked vertically
    description: 'Minimalist portrait card with 2 large stacked poses and signature footer.',
    badge: '6x4 (4R)',
  },
];

export const THEMES = [
  {
    id: 'ohana',
    name: 'Ohana',
    subtitle: 'Tropical Blue & Hibiscus',
    description: 'Breezy island blues with playful tropical hibiscus vibes.',
    emoji: '🌺',
    primaryColor: '#4F86F7',
    accentColor: '#FF6584',
    frameBg: '#E9F2FF',
    frameBorder: '#3262D4',
    gradient: 'from-blue-100 to-sky-200',
    tag: 'Tropical',
  },
  {
    id: 'dream',
    name: 'Dream',
    subtitle: 'Night Sky & Aurora',
    description: 'Enchanting twilight purple, shimmering starlight & glow.',
    emoji: '✨',
    primaryColor: '#8B5CF6',
    accentColor: '#C9B8F5',
    frameBg: '#1B1E3F',
    frameTextColor: '#FFFFFF',
    frameBorder: '#5B4FBF',
    gradient: 'from-indigo-200 via-purple-100 to-pink-100',
    tag: 'Twilight',
  },
  {
    id: 'flower-shop',
    name: 'Flower Shop',
    subtitle: 'Cream & Floral Blue',
    description: 'Charming vintage florist aesthetic with cream and petals.',
    emoji: '💐',
    primaryColor: '#E6A15C',
    accentColor: '#F9B8D3',
    frameBg: '#FFF9F2',
    frameBorder: '#C98B50',
    gradient: 'from-amber-100 via-rose-50 to-orange-100',
    tag: 'Botanical',
  },
  {
    id: 'cute-pastel',
    name: 'Cute Pastel',
    subtitle: 'Candy Sweets & Lilac',
    description: 'Soft baby pinks, pastel mint, and dreamy cotton candy.',
    emoji: '🎀',
    primaryColor: '#EC4899',
    accentColor: '#FBCFE8',
    frameBg: '#FFF0F5',
    frameBorder: '#F472B6',
    gradient: 'from-pink-100 via-purple-50 to-rose-100',
    tag: 'Pastel',
  },
];

export const FILTERS = [
  {
    id: 'none',
    name: 'None',
    css: 'none',
  },
  {
    id: 'bw',
    name: 'B&W',
    css: 'grayscale(100%) contrast(110%)',
  },
  {
    id: 'vintage',
    name: 'Vintage',
    css: 'sepia(50%) contrast(95%) brightness(105%) saturate(120%)',
  },
  {
    id: 'cool',
    name: 'Cool',
    css: 'saturate(110%) hue-rotate(180deg) brightness(105%)',
  },
  {
    id: 'warm',
    name: 'Warm',
    css: 'sepia(25%) saturate(135%) brightness(102%) contrast(105%)',
  },
];

export const INITIAL_STICKERS = [
  { id: 'fl-1', category: 'flowers', emoji: '🌸', name: 'Cherry Blossom' },
  { id: 'fl-2', category: 'flowers', emoji: '🌺', name: 'Hibiscus' },
  { id: 'fl-3', category: 'flowers', emoji: '🌼', name: 'Daisy' },
  { id: 'fl-4', category: 'flowers', emoji: '🌷', name: 'Tulip' },
  { id: 'fl-5', category: 'flowers', emoji: '🌻', name: 'Sunflower' },
  { id: 'cu-1', category: 'cute', emoji: '💖', name: 'Sparkle Heart' },
  { id: 'cu-2', category: 'cute', emoji: '🎀', name: 'Ribbon' },
  { id: 'cu-3', category: 'cute', emoji: '⭐', name: 'Star' },
  { id: 'cu-4', category: 'cute', emoji: '✨', name: 'Sparkles' },
  { id: 'cu-5', category: 'cute', emoji: '🐰', name: 'Bunny' },
  { id: 'cu-6', category: 'cute', emoji: '🧸', name: 'Teddy' },
  { id: 'tx-1', category: 'phrases', text: 'SMILE! 😊', name: 'Smile' },
  { id: 'tx-2', category: 'phrases', text: 'I LOVE U MOST 💕', name: 'Love2' },
  { id: 'tx-3', category: 'phrases', text: 'BESTIES ✨', name: 'Besties' },
  { id: 'tx-4', category: 'phrases', text: 'SNAPFRAME 📸', name: 'Snap' },
  { id: 'tx-5', category: 'phrases', text: 'I LOVE YOU 💖', name: 'Love' },
];
