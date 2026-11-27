/**
 * Shared constants, categories, and API route definitions for NewsFree365 apps.
 */

export const SITE_CONFIG = {
  name: 'NewsFree365',
  tagline: 'Real-Time News, Global Policy & Market Briefs',
  productionUrl: 'https://www.newsfree365.live',
  apexUrl: 'https://newsfree365.live',
  adminUrl: 'https://admin.newsfree365.live',
  appUrl: 'https://app.newsfree365.live',
  apiUrl: 'https://api.newsfree365.live',
  defaultApiPort: 4050,
  defaultWebPort: 3050,
  defaultAdminPort: 3055,
  contactEmail: 'policy.drift.yt@gmail.com',
};

export const CATEGORY_ORDER = [
  'Breaking',
  'World News',
  'India',
  'Sports',
  'Business',
  'Banking & Economics',
  'Politics',
  'Stocks & Markets',
  'Technology',
  'Crypto',
  'Entertainment',
  'Science',
  'Health',
  'Auto',
  'Startups',
  'General',
];

export const FEED_TYPES = ['latest', 'trending', 'top', 'popular', 'editorial'];

export const CALENDAR_TYPES = [
  'all',
  'economy',
  'holiday',
  'result',
  'ipo',
  'dividend',
  'commodity',
];

export const API_ENDPOINTS = {
  health: '/health',
  newsLatest: '/api/news/latest',
  newsTop: '/api/news/top',
  newsTrending: '/api/news/trending',
  newsPopular: '/api/news/popular',
  newsEditorial: '/api/news/editorial',
  newsDetail: /** @param {string | number} slug */ (slug) => `/api/news/${encodeURIComponent(String(slug))}`,
  newsEvents: /** @param {string | number} id */ (id) => `/api/news/${encodeURIComponent(String(id))}/events`,
  posts: '/api/posts',
  postsCategories: '/api/posts/categories',
  marketQuotes: '/api/market-quotes',
  calendar: '/api/calendar',
  trends: '/api/meta/trends',
  cricketOverview: '/api/cricket/overview',
  cricketRecent: '/api/cricket/recent',
  cricketMatch: /** @param {string | number} id */ (id) => `/api/cricket/match/${encodeURIComponent(String(id))}`,
  footballOverview: '/api/football/overview',
  footballRecent: '/api/football/recent',
  footballMatch: /** @param {string | number} id */ (id) => `/api/football/match/${encodeURIComponent(String(id))}`,
  pollActive: '/api/polls/active',
  pollVote: /** @param {string | number} id */ (id) => `/api/polls/${encodeURIComponent(String(id))}/vote`,
  quizToday: '/api/quiz/today',
  newsletterSubscribe: '/api/newsletter/subscribe',
  newsletterUnsubscribe: '/api/newsletter/unsubscribe',
};
