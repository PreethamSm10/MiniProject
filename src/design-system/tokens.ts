// PayPact Design System Tokens — Dark Fintech
// Single source of truth for all design decisions

export const colors = {
  // Base backgrounds (dark mode only per spec)
  bg: {
    base: '#0D0D0D',        // Primary background
    elevated: '#1A1A1A',    // Cards, modals
    overlay: '#141414',     // Dropdowns, popovers
    border: '#2A2A2A',      // Borders, dividers
    borderHover: '#3A3A3A', // Hover borders
  },

  // Single accent — Emerald
  accent: {
    primary: '#10B981',     // Main accent
    hover: '#059669',       // Hover state
    active: '#047857',      // Active/pressed
    muted: '#064E3B',       // Subtle backgrounds
    glow: 'rgba(16, 185, 129, 0.3)', // Glow effects
  },

  // Text colors
  text: {
    primary: '#FFFFFF',     // Headings
    secondary: '#A3A3A3',   // Body text
    muted: '#737373',       // Labels, captions
    inverse: '#0D0D0D',     // On accent
    placeholder: '#525252', // Input placeholders
  },

  // Semantic status colors
  status: {
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
  },

  // Hero gradient (dark mode)
  hero: {
    from: '#FFFFFF',
    to: '#9B9B9B',
  },
} as const;

export const spacing = {
  // Only these values allowed (per spec)
  '2px': '2px',
  '4px': '4px',
  '8px': '8px',
  '12px': '12px',
  '16px': '16px',
  '24px': '24px',
  '32px': '32px',
  '40px': '40px',
  '48px': '48px',
  '64px': '64px',
  '80px': '80px',
  '96px': '96px',
} as const;

export const radius = {
  // Nested radius formula: inner = outer - gap (when gap < 32px, result > 2)
  none: '0',
  sm: '4px',    // Buttons, badges, inputs
  md: '8px',    // Cards
  lg: '12px',   // Modals, large cards
  xl: '16px',   // XL containers
  full: '9999px', // Pills, avatars
} as const;

export const typography = {
  // Font families
  fonts: {
    sans: ['Manrope', 'system-ui', 'sans-serif'],
    mono: ['Geist Mono', 'monospace'],
  },

  // Font weights (no ultra-bold/900 per spec)
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },

  // Named text styles ONLY (per spec)
  // Use these class names, not raw Tailwind sizes
  styles: {
    // Headings
    'heading-1': { size: 'text-5xl', weight: 'font-bold', leading: 'leading-tight', tracking: 'tracking-tight' },   // 48px
    'heading-2': { size: 'text-4xl', weight: 'font-bold', leading: 'leading-tight', tracking: 'tracking-tight' },   // 36px
    'heading-3': { size: 'text-3xl', weight: 'font-semibold', leading: 'leading-snug', tracking: 'tracking-tight' }, // 30px
    'heading-4': { size: 'text-2xl', weight: 'font-semibold', leading: 'leading-snug', tracking: 'tracking-tight' }, // 24px
    'heading-5': { size: 'text-xl', weight: 'font-semibold', leading: 'leading-snug' },                            // 20px
    'heading-6': { size: 'text-lg', weight: 'font-semibold', leading: 'leading-snug' },                            // 18px

    // Titles
    'title-1': { size: 'text-base', weight: 'font-semibold', leading: 'leading-normal' },                          // 16px
    'title-2': { size: 'text-sm', weight: 'font-semibold', leading: 'leading-normal' },                            // 14px
    'title-3': { size: 'text-xs', weight: 'font-semibold', leading: 'leading-normal' },                            // 12px
    'title-4': { size: 'text-xs', weight: 'font-medium', leading: 'leading-normal' },                              // 12px
    'title-5': { size: 'text-[10px]', weight: 'font-medium', leading: 'leading-normal' },                          // 10px

    // Body
    'body-1': { size: 'text-lg', weight: 'font-regular', leading: 'leading-relaxed' },                             // 18px
    'body-2': { size: 'text-base', weight: 'font-regular', leading: 'leading-relaxed' },                           // 16px
    'body-3': { size: 'text-sm', weight: 'font-regular', leading: 'leading-relaxed' },                             // 14px
    'body-4': { size: 'text-sm', weight: 'font-regular', leading: 'leading-normal' },                              // 14px
    'body-5': { size: 'text-xs', weight: 'font-regular', leading: 'leading-normal' },                              // 12px
    'body-6': { size: 'text-[10px]', weight: 'font-regular', leading: 'leading-normal' },                          // 10px

    // Buttons
    'button-lg': { size: 'text-base', weight: 'font-semibold', leading: 'leading-none' },                          // 16px
    'button-sm': { size: 'text-sm', weight: 'font-semibold', leading: 'leading-none' },                            // 14px
    'button-xsm': { size: 'text-xs', weight: 'font-semibold', leading: 'leading-none' },                           // 12px

    // Captions
    'caption-1': { size: 'text-xs', weight: 'font-medium', leading: 'leading-normal' },                            // 12px
    'caption-2': { size: 'text-xs', weight: 'font-regular', leading: 'leading-normal' },                           // 12px
    'caption-3': { size: 'text-[10px]', weight: 'font-medium', leading: 'leading-normal' },                        // 10px
    'caption-4': { size: 'text-[10px]', weight: 'font-regular', leading: 'leading-normal' },                       // 10px
    'caption-5': { size: 'text-[9px]', weight: 'font-medium', leading: 'leading-normal' },                         // 9px
  },
} as const;

export const motion = {
  // Base curve per spec
  base: 'cubic-bezier(0.22, 1, 0.36, 1)',
  durations: {
    fast: '200ms',
    base: '300ms',
    normal: '500ms',
    slow: '800ms',
  },
  // Scroll reveal
  scrollReveal: {
    distance: '32px',
    duration: '600ms',
    delay: '100ms',
  },
  // Tagline reveal
  taglineReveal: {
    opacityStart: '0.3',
    opacityEnd: '1',
    stagger: '80ms',
  },
} as const;

export const shadows = {
  none: 'none',
  sm: '0 1px 2px rgba(0, 0, 0, 0.3)',
  md: '0 4px 12px rgba(0, 0, 0, 0.4)',
  lg: '0 12px 32px rgba(0, 0, 0, 0.5)',
  glow: '0 0 24px rgba(16, 185, 129, 0.2)',
} as const;

export const breakpoints = {
  sm: '390px',   // Mobile check point per spec
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

export const zIndex = {
  dropdown: 100,
  sticky: 200,
  modal: 300,
  popover: 400,
  toast: 500,
  tooltip: 600,
} as const;

// Helper to generate Tailwind config
export const tailwindConfig = {
  colors: {
    paypact: {
      bg: colors.bg,
      accent: colors.accent,
      text: colors.text,
      status: colors.status,
      hero: colors.hero,
    },
  },
  spacing: spacing,
  borderRadius: radius,
  fontFamily: {
    sans: typography.fonts.sans,
    mono: typography.fonts.mono,
  },
  fontWeight: typography.weights,
  boxShadow: shadows,
  transitionTimingFunction: {
    'paypact-base': motion.base,
  },
  transitionDuration: {
    '200': motion.durations.fast,
    '300': motion.durations.base,
    '500': motion.durations.normal,
    '800': motion.durations.slow,
  },
  screens: breakpoints,
  zIndex: zIndex,
} as const;

export type ColorToken = keyof typeof colors;
export type SpacingToken = keyof typeof spacing;
export type RadiusToken = keyof typeof radius;
export type TextStyleToken = keyof typeof typography.styles;