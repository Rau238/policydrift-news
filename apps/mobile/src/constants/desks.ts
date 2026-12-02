export interface DeskItem {
  key: string;
  slug: string;
  label: string;
  icon: string;
  accent: string;
}

export const GLOBAL_COVERAGE_DESKS: DeskItem[] = [
  { key: 'Breaking', slug: 'breaking', label: 'Breaking', icon: 'flash-outline', accent: '#EF4444' },
  { key: 'World News', slug: 'world-news', label: 'World News', icon: 'globe-outline', accent: '#3B82F6' },
  { key: 'India', slug: 'india', label: 'India', icon: 'flag-outline', accent: '#F97316' },
  { key: 'Sports', slug: 'sports', label: 'Sports', icon: 'football-outline', accent: '#10B981' },
  { key: 'Business', slug: 'business', label: 'Business', icon: 'briefcase-outline', accent: '#0D9488' },
  { key: 'Banking & Economics', slug: 'banking-economics', label: 'Banking & Economics', icon: 'cash-outline', accent: '#059669' },
  { key: 'Politics', slug: 'politics', label: 'Politics', icon: 'megaphone-outline', accent: '#8B5CF6' },
  { key: 'Stocks & Markets', slug: 'stocks-markets', label: 'Markets', icon: 'trending-up-outline', accent: '#14B8A6' },
  { key: 'Technology', slug: 'technology', label: 'Tech', icon: 'hardware-chip-outline', accent: '#6366F1' },
  { key: 'Crypto', slug: 'crypto', label: 'Crypto', icon: 'logo-bitcoin', accent: '#F59E0B' },
  { key: 'Entertainment', slug: 'entertainment', label: 'Entertainment', icon: 'film-outline', accent: '#EC4899' },
  { key: 'Science', slug: 'science', label: 'Science', icon: 'flask-outline', accent: '#06B6D4' },
  { key: 'Health', slug: 'health', label: 'Health', icon: 'medkit-outline', accent: '#22C55E' },
  { key: 'Auto', slug: 'auto', label: 'Auto', icon: 'car-sport-outline', accent: '#64748B' },
  { key: 'Startups', slug: 'startups', label: 'Startups', icon: 'rocket-outline', accent: '#A855F7' },
  { key: 'All', slug: 'all', label: 'All Desks Wire', icon: 'apps-outline', accent: '#FF9100' },
];
