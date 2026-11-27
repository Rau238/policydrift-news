export declare const SITE_CONFIG: {
  readonly name: string;
  readonly tagline: string;
  readonly productionUrl: string;
  readonly apexUrl: string;
  readonly adminUrl: string;
  readonly appUrl: string;
  readonly apiUrl: string;
  readonly defaultApiPort: number;
  readonly defaultWebPort: number;
  readonly defaultAdminPort: number;
  readonly contactEmail: string;
};

export declare const CATEGORY_ORDER: readonly [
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

export type CategoryKey = (typeof CATEGORY_ORDER)[number];

export declare const FEED_TYPES: readonly ['latest', 'trending', 'top', 'popular', 'editorial'];
export type FeedType = (typeof FEED_TYPES)[number];

export declare const CALENDAR_TYPES: readonly [
  'all',
  'economy',
  'holiday',
  'result',
  'ipo',
  'dividend',
  'commodity',
];
export type CalendarFilterType = (typeof CALENDAR_TYPES)[number];

export declare const API_ENDPOINTS: {
  readonly health: '/health';
  readonly newsLatest: '/api/news/latest';
  readonly newsTop: '/api/news/top';
  readonly newsTrending: '/api/news/trending';
  readonly newsPopular: '/api/news/popular';
  readonly newsEditorial: '/api/news/editorial';
  readonly newsDetail: (slug: string | number) => string;
  readonly newsEvents: (id: string | number) => string;
  readonly posts: '/api/posts';
  readonly postsCategories: '/api/posts/categories';
  readonly marketQuotes: '/api/market-quotes';
  readonly calendar: '/api/calendar';
  readonly trends: '/api/meta/trends';
  readonly cricketOverview: '/api/cricket/overview';
  readonly cricketRecent: '/api/cricket/recent';
  readonly cricketMatch: (id: string | number) => string;
  readonly footballOverview: '/api/football/overview';
  readonly footballRecent: '/api/football/recent';
  readonly footballMatch: (id: string | number) => string;
  readonly pollActive: '/api/polls/active';
  readonly pollVote: (id: string | number) => string;
  readonly quizToday: '/api/quiz/today';
  readonly newsletterSubscribe: '/api/newsletter/subscribe';
  readonly newsletterUnsubscribe: '/api/newsletter/unsubscribe';
};
