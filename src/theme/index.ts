export const Colors = {
  primary: '#5200cc',
  primaryLight: '#6B21F5',
  primaryMuted: 'rgba(82, 0, 204, 0.1)',
  primaryBorder: 'rgba(82, 0, 204, 0.15)',

  backgroundLight: '#f7f5f8',
  backgroundDark: '#170f23',

  white: '#FFFFFF',
  black: '#000000',

  slate900: '#0f172a',
  slate800: '#1e293b',
  slate700: '#334155',
  slate600: '#475569',
  slate500: '#64748b',
  slate400: '#94a3b8',
  slate300: '#cbd5e1',
  slate200: '#e2e8f0',
  slate100: '#f1f5f9',
  slate50:  '#f8fafc',

  emerald600: '#059669',
  emerald100: '#d1fae5',
  amber600:   '#d97706',
  amber100:   '#fef3c7',
  red500:     '#ef4444',
  red100:     '#fee2e2',
  yellow500:  '#eab308',
  blue600:    '#2563eb',
  purple600:  '#9333ea',

  success: '#059669',
  warning: '#d97706',
  error:   '#ef4444',
  info:    '#2563eb',
} as const;

export const Typography = {
  family: 'Inter',

  xs:   10,
  sm:   12,
  base: 14,
  md:   16,
  lg:   18,
  xl:   20,
  '2xl': 24,
  '3xl': 30,

  regular:   '400' as const,
  medium:    '500' as const,
  semibold:  '600' as const,
  bold:      '700' as const,
  extrabold: '800' as const,
} as const;

export const Spacing = {
  xs:  4,
  sm:  8,
  md:  12,
  lg:  16,
  xl:  20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
} as const;

export const Radius = {
  sm:   4,
  md:   8,
  lg:   12,
  xl:   16,
  '2xl': 20,
  full: 9999,
} as const;

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
  },
  primary: {
    shadowColor: '#5200cc',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
} as const;
