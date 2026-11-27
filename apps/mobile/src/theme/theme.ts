export interface AppThemeColors {
  isDark: boolean;
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  accentLime: string;
  navBg: string;
  navActiveBg: string;
  navActiveText: string;
  danger: string;
}

export const lightTheme: AppThemeColors = {
  isDark: false,
  background: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2F7',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  primary: '#0F766E',
  accentLime: '#D9F99D',
  navBg: '#111827',
  navActiveBg: '#D9F99D',
  navActiveText: '#0F172A',
  danger: '#DC2626',
};

export const darkTheme: AppThemeColors = {
  isDark: true,
  background: '#050B16',
  surface: '#0F172A',
  surfaceAlt: '#1E293B',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  border: '#1E293B',
  primary: '#14B8A6',
  accentLime: '#D9F99D',
  navBg: '#111827',
  navActiveBg: '#D9F99D',
  navActiveText: '#0F172A',
  danger: '#F87171',
};
