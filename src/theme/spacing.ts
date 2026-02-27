/**
 * CUT – Spacing scale. Large spacing, rounded corners, premium barbershop feel.
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 20,
  lg: 28,
  xl: 40,
  '2xl': 56,
} as const;

/** Top margin for screen title (first element). */
export const screenTitleTop = spacing['2xl'];
/** Margin between subtitle and content under a title. */
export const subtitleGap = spacing.md;
/** Margin between major sections on a screen. */
export const sectionGap = spacing.xl;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
} as const;
