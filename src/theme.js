import { Platform } from 'react-native';

export const colors = {
  background: '#070A12',
  surface: '#111726',
  surfaceLight: '#1A2236',
  border: '#232C42',
  text: '#F4F6FB',
  textMuted: '#8A94AD',
  textFaint: '#5B6580',
  accent: '#F5B942',
  accentSoft: 'rgba(245, 185, 66, 0.14)',
  danger: '#FF6B6B',
  overlay: 'rgba(7, 10, 18, 0.72)',
};

export const fonts = {
  display: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
};
