/**
 * CUT – Dark + warm gold/beige palette.
 * Premium barbershop vibe, minimal.
 */
export const colors = {
  // Backgrounds
  background: '#0D0D0D',
  backgroundPure: '#000000',
  surface: '#161616',
  surfaceElevated: '#1E1E1E',

  // Gold / beige accents
  gold: '#C9A962',
  goldMuted: '#A68B4B',
  goldSubtle: '#2A2619',
  beige: '#D4C4A8',

  // Text
  text: '#F5F5F5',
  textSecondary: '#A3A3A3',
  textMuted: '#737373',
  listSubtext: '#CCCCCC',

  // Borders & dividers
  border: '#2A2A2A',
  borderLight: '#333333',
  listSeparator: '#1A1A1A',

  // Hero / reference
  heroOverlay: 'rgba(0, 0, 0, 0.6)',

  // CTA (reference: white button, black text)
  ctaText: '#000000',

  // Semantic
  success: '#22C55E',
  error: '#EF4444',
  warning: '#EAB308',
} as const;

export type ColorKey = keyof typeof colors;
