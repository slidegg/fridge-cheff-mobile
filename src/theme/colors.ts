// Warm, appetite-friendly palette — tomato/coral accent, fresh green, golden yellow.
// Both schemes implement the same interface so components never branch on scheme directly.

export interface ThemeColors {
  bg: string;
  bgSurface: string;
  bgGradient: readonly [string, string];

  glass: string;
  glassBorder: string;
  glassBorderStrong: string;

  accent: string;
  accentDim: string;
  accentBorder: string;
  accentGradient: readonly [string, string];

  text: string;
  textSub: string;
  textMuted: string;

  success: string;
  successDim: string;
  error: string;
  errorDim: string;
  warning: string;
  warningDim: string;

  protein: string;
  proteinDim: string;
  calories: string;
  caloriesDim: string;
  tasty: string;
  tastyDim: string;

  separator: string;
  overlay: string;
}

export const darkColors: ThemeColors = {
  bg: '#15100C',
  bgSurface: '#1D1611',
  bgGradient: ['#1F160F', '#15100C'],

  glass: 'rgba(255,255,255,0.045)',
  glassBorder: 'rgba(255,255,255,0.09)',
  glassBorderStrong: 'rgba(255,255,255,0.16)',

  accent: '#FF6B4A',
  accentDim: 'rgba(255,107,74,0.14)',
  accentBorder: 'rgba(255,107,74,0.40)',
  accentGradient: ['#FF8A60', '#FF5630'],

  text: '#FBF2EC',
  textSub: 'rgba(251,242,236,0.60)',
  textMuted: 'rgba(251,242,236,0.34)',

  success: '#4ADE80',
  successDim: 'rgba(74,222,128,0.13)',
  error: '#FF5470',
  errorDim: 'rgba(255,84,112,0.13)',
  warning: '#FFB020',
  warningDim: 'rgba(255,176,32,0.11)',

  protein: '#FF8A60',
  proteinDim: 'rgba(255,138,96,0.13)',
  calories: '#4ADE80',
  caloriesDim: 'rgba(74,222,128,0.13)',
  tasty: '#FFC857',
  tastyDim: 'rgba(255,200,87,0.13)',

  separator: 'rgba(255,255,255,0.07)',
  overlay: 'rgba(0,0,0,0.75)',
};

export const lightColors: ThemeColors = {
  bg: '#FFF8F2',
  bgSurface: '#FFEFE2',
  bgGradient: ['#FFF1E4', '#FFF8F2'],

  glass: 'rgba(34,20,12,0.045)',
  glassBorder: 'rgba(34,20,12,0.09)',
  glassBorderStrong: 'rgba(34,20,12,0.16)',

  accent: '#F0502B',
  accentDim: 'rgba(240,80,43,0.10)',
  accentBorder: 'rgba(240,80,43,0.38)',
  accentGradient: ['#FF8254', '#F0502B'],

  text: '#2A1A10',
  textSub: 'rgba(42,26,16,0.64)',
  textMuted: 'rgba(42,26,16,0.40)',

  success: '#1F9A57',
  successDim: 'rgba(31,154,87,0.10)',
  error: '#D7294A',
  errorDim: 'rgba(215,41,74,0.10)',
  warning: '#C9780A',
  warningDim: 'rgba(201,120,10,0.10)',

  protein: '#E0612F',
  proteinDim: 'rgba(224,97,47,0.10)',
  calories: '#1F9A57',
  caloriesDim: 'rgba(31,154,87,0.10)',
  tasty: '#C98A14',
  tastyDim: 'rgba(201,138,20,0.10)',

  separator: 'rgba(34,20,12,0.08)',
  overlay: 'rgba(0,0,0,0.45)',
};

export type ColorScheme = 'dark' | 'light';
