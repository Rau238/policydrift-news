export interface PostItem {
  id: number | string;
  title: string;
  slug?: string;
  excerpt?: string | null;
  content?: string | null;
  category: string;
  imageUrl?: string | null;
  publishedAt?: string | null;
  readingTimeMinutes?: number;
  viewCount?: number;
  isBreaking?: boolean;
}

export interface MarketItem {
  symbol: string;
  name?: string;
  price?: number | string;
  changePercent?: number | string;
}
