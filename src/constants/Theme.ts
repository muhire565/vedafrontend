export const COLORS = {
  primary: '#3b82f6', // Blue 500
  secondary: '#64748b', // Slate 500
  success: '#22c55e', // Green 500
  danger: '#ef4444', // Red 500
  warning: '#f59e0b', // Amber 500
  info: '#06b6d4', // Cyan 500
  background: '#ffffff',
  surface: '#f8fafc',
  text: '#1e293b', // Slate 800
  textLight: '#64748b', // Slate 500
  border: '#e2e8f0', // Slate 200
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const SIZES = {
  base: 16,
  font: 14,
  radius: 8,
  padding: 24,
};

export const FONTS = {
  h1: { fontSize: 32, fontWeight: '700' as const, lineHeight: 40 },
  h2: { fontSize: 24, fontWeight: '700' as const, lineHeight: 32 },
  h3: { fontSize: 20, fontWeight: '600' as const, lineHeight: 28 },
  h4: { fontSize: 18, fontWeight: '600' as const, lineHeight: 26 },
  body1: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  body2: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  button: { fontSize: 16, fontWeight: '600' as const, lineHeight: 24 },
};

export default { COLORS, SPACING, SIZES, FONTS };
