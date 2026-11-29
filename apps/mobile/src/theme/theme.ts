export interface AppThemeColors {
  isDark: boolean;
  background: string;
  surface: string;
  surfaceAlt: string;
  surfaceElevated: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  border: string;
  primary: string;
  primarySoft: string;
  accentLime: string;
  accentGold: string;
  navBg: string;
  navBorder: string;
  navActiveBg: string;
  navActiveText: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
}

export const lightTheme: AppThemeColors = {
  isDark: false,
  background: '#F2F5F9',
  surface: '#FFFFFF',
  surfaceAlt: '#E8EEF5',
  surfaceElevated: '#FFFFFF',
  text: '#0B1220',
  textMuted: '#475569',
  textSubtle: '#94A3B8',
  border: '#E2E8F0',
  primary: '#0D9488',
  primarySoft: '#CCFBF1',
  accentLime: '#D9F99D',
  accentGold: '#F59E0B',
  navBg: '#0F172A',
  navBorder: '#1E293B',
  navActiveBg: '#D9F99D',
  navActiveText: '#0B1220',
  danger: '#E11D48',
  dangerSoft: '#FFE4E6',
  success: '#059669',
  successSoft: '#D1FAE5',
};

export const darkTheme: AppThemeColors = {
  isDark: true,
  background: '#040914',
  surface: '#0C1424',
  surfaceAlt: '#162033',
  surfaceElevated: '#131D31',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  textSubtle: '#64748B',
  border: '#1E293B',
  primary: '#14B8A6',
  primarySoft: '#0F2E2C',
  accentLime: '#D9F99D',
  accentGold: '#FBBF24',
  navBg: '#0B1120',
  navBorder: '#1E293B',
  navActiveBg: '#D9F99D',
  navActiveText: '#0B1220',
  danger: '#FB7185',
  dangerSoft: '#3B121D',
  success: '#34D399',
  successSoft: '#0D3326',
};
