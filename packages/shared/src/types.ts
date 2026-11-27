export type PostListItem = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  image_url: string | null;
  category: string;
  view_count: number;
  published_at: string;
  created_at: string;
  is_featured?: number;
  is_breaking?: number;
  like_count?: number;
  share_count?: number;
  reading_time_minutes?: number;
  source_id?: number | null;
  author?: string | null;
  source_feed?: string | null;
  original_url?: string | null;
  editorial_priority?: 'normal' | 'high' | 'pinned';
  top_score?: number;
  trending_score?: number;
  velocity_score?: number;
  views_1h?: number;
  period_views?: number;
};

export type PostDetail = PostListItem & {
  body: string;
  key_takeaways?: string | null;
  original_url: string;
  source_feed: string | null;
  updated_at: string;
  tags?: string | null;
  breaking_until?: string | null;
  featured_until?: string | null;
  scheduled_at?: string | null;
};

export type CategoryRow = {
  category: string;
  count: number;
};

export type MarketQuoteRow = {
  ok: boolean;
  id: string;
  label: string;
  group: string;
  sectionId: string;
  country: string;
  symbol: string;
  shortName: string;
  currency: string | null;
  price: number | null;
  previousClose: number | null;
  change: number | null;
  changePercent: number | null;
  asOf: string | null;
  timezone: string | null;
  error?: string;
};

export type MarketQuotesResponse = {
  quotes: MarketQuoteRow[];
  fetchedAt: string;
};

export type CalendarEvent = {
  id: string | number;
  type: 'economy' | 'holiday' | 'result' | 'ipo' | 'dividend' | 'commodity' | string;
  category: string;
  title: string;
  date: string;
  time: string;
  country: string;
  countryName: string;
  flag: string;
  authority: string;
  impact: 'high' | 'medium' | 'low' | string;
  forecast: string | null;
  previous: string | null;
  actual: string | null;
  unit: string | null;
  description: string;
  status: string;
  daysDiff: number;
  countdown: string;
};

export type PollOption = {
  id: string;
  text: string;
  votes: number;
};

export type ActivePoll = {
  id: number;
  question: string;
  category: string;
  options: PollOption[];
  total_votes: number;
  is_active: number | boolean;
  created_at: string;
};

export type QuizQuestion = {
  id: number;
  editionDate: string;
  category: string;
  categorySlug: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  audienceVotes: number[];
  keyTerm: string;
  orderNum: number;
  isActive: boolean;
};

export type MatchState = 'LIVE' | 'COMPLETED' | 'UPCOMING' | 'DELAYED' | 'ABANDONED' | 'UNKNOWN' | 'PREVIEW';

export type CricketMatchSummary = {
  match_id: string | number;
  title: string;
  series?: string | null;
  match_type?: string | null;
  match_format?: string | null;
  state: MatchState;
  status: string;
  venue?: string | null;
  team1_name?: string | null;
  team1_score?: string | null;
  team2_name?: string | null;
  team2_score?: string | null;
  last_updated?: string;
};

export type FootballMatchSummary = {
  match_id: string;
  title: string;
  league: string;
  state: string;
  status_text: string;
  minute?: string | null;
  home_team: string;
  away_team: string;
  home_score?: number | null;
  away_score?: number | null;
  penalty_score?: string | null;
  start_time?: string | null;
};
