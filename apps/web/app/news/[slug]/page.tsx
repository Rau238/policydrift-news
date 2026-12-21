import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPostBySlug, getCategories, getPosts, getTrending } from '@/lib/api';
import { formatPublishedAt } from '@newsfree365/ui/lib/format';
import { newsArticleJsonLd, serializeJsonLd } from '@/lib/jsonld';
import {
  buildNewsArticleBodyForSchema,
  cleanDisplayExcerpt,
  isBodyRedundantWithExcerpt,
  isMarkdownStory,
  parseGoogleNewsItems,
  prepareArticleBodyForDisplay,
} from '@/lib/article-body';
import { decodeHtmlEntities, stripHtmlToPlain } from '@newsfree365/ui/lib/sanitize';
import { MediaCoveragePerspectives } from '@/components/MediaCoveragePerspectives';
import { resolveOgImageUrl, resolvePostImageUrl, extractArticleImages } from '@newsfree365/ui/lib/story-image';
import { absoluteUrl, siteName } from '@/lib/site';
import { curatorImageSrc, curatorName, curatorProfileUrl } from '@/lib/site-trust';
import { ArticleKeyTakeaways } from '@/components/ArticleKeyTakeaways';
import { StoryOverviewBox } from '@/components/StoryOverviewBox';
import { StoryTimeline } from '@newsfree365/ui/components/StoryTimeline';
import { extractTimelineFromContent } from '@newsfree365/ui/lib/story-timeline';
import { ParticleStoryImageStack } from '@newsfree365/ui/components/ParticleStoryImageStack';
import { PublisherCreditCard } from '@/components/PublisherCreditCard';
import { AnimatedBackButton } from '@newsfree365/ui/components/AnimatedBackButton';
import { ArticleEngagementBar } from '@/components/ArticleEngagementBar';
import { ArticleAudioPlayer } from '@/components/ArticleAudioPlayer';
import { MultiSourceCoverage } from '@/components/MultiSourceCoverage';
import { CommunityJoinBanner } from '@/components/CommunityJoinBanner';
import { RemoteStoryImage } from '@newsfree365/ui/components/RemoteStoryImage';
import { PostCard } from '@/components/PostCard';
import { LiveMarketsAside } from '@/components/LiveMarketsAside';
import { SidebarPostList } from '@/components/SidebarPostList';
import { TrendingAside } from '@/components/TrendingAside';
import { RichStoryBody } from '@newsfree365/ui/components/RichStoryBody';
import { RenderTextWithFlags } from '@newsfree365/ui/components/CountryFlag';
import { CategoryDeskView } from '@/components/CategoryDeskView';
import { CategoryDeskHero } from '@/components/CategoryDeskHero';
import { LiveCricketTicker } from '@/components/LiveCricketTicker';
import { PaginationBar } from '@/components/PaginationBar';
import {
  categoryArticleHeroRingClass,
  categoryChipClass,
  categoryHref,
  categoryLabel,
  CategoryGlyph,
} from '@newsfree365/ui/lib/category-theme';
import { CATEGORY_INTRO, categoryFromSlug } from '@newsfree365/ui/lib/category-routes';
import { StoryAvatar, StoryBadge, StorySeparator } from '@/components/ui/story-primitives';
import { Eye, Zap } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 60;

type Props = {
  params: { slug: string };
  searchParams: { page?: string };
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const category = categoryFromSlug(params.slug);
  if (category) {
    const listPage = Math.max(1, parseInt(searchParams?.page || '1', 10) || 1);
    const isPaginated = listPage > 1;
    const label = categoryLabel(category);
    const title = isPaginated
      ? `${label} News & Latest Updates (Page ${listPage})`
      : `${label} News & Latest Updates`;
    const description =
      CATEGORY_INTRO[category] ||
      `Latest ${label} news on ${siteName} with clear headlines, fact-checked summaries, and verified source attribution.`;
    const canonical = isPaginated
      ? absoluteUrl(`/news/${params.slug}?page=${listPage}`)
      : absoluteUrl(`/news/${params.slug}`);
    const ogImage = resolveOgImageUrl(null, { title: `${label} News & Policy Analysis`, category: label });

    return {
      title,
      description,
      alternates: {
        canonical,
        types: {
          'application/rss+xml': absoluteUrl(`/feed/${params.slug}.xml`),
        },
      },
      openGraph: {
        title: `${label} | ${siteName}`,
        description,
        url: canonical,
        siteName,
        type: 'website',
        locale: 'en_US',
        images: [
          {
            url: ogImage,
            width: 1200,
            height: 630,
            alt: `${label} news coverage on ${siteName}`,
            type: 'image/png',
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${label} | ${siteName}`,
        description,
        site: '@newsfree365',
        creator: '@newsfree365',
        images: [ogImage],
      },
      robots: {
        index: !isPaginated,
        follow: true,
        googleBot: {
          index: !isPaginated,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
          'max-video-preview': -1,
        },
      },
    };
  }

  const post = await getPostBySlug(params.slug);
  if (!post) return { title: 'Not found' };
  const url = absoluteUrl(`/news/${post.slug}`);
  const desc = clipMetaDescription(cleanDisplayExcerpt(post.excerpt, post.title));
  const desk = categoryLabel(post.category);
  const ogImage = resolveOgImageUrl(post.image_url, {
    title: post.title,
    category: desk,
    date: formatPublishedAt(post.published_at),
  });

  return {
    title: post.title,
    description: desc,
    keywords: [
      desk,
      `${desk} news`,
      'policy news',
      'current affairs',
      'breaking news',
      siteName,
      'NewsFree365 news',
    ],
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: desc,
      url,
      siteName,
      type: 'article',
      publishedTime: post.published_at,
      modifiedTime: post.updated_at,
      section: desk,
      authors: [siteName],
      locale: 'en_US',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: post.title,
          type: ogImage.includes('.png') ? 'image/png' : 'image/jpeg',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: desc,
      site: '@newsfree365',
      creator: '@newsfree365',
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
  };
}

export default async function NewsSlugPage({ params, searchParams }: Props) {
  const category = categoryFromSlug(params.slug);
  if (category) {
    const listPage = Math.max(1, parseInt(searchParams.page || '1', 10) || 1);
    const [{ posts, total, limit }, categories] = await Promise.all([
      getPosts({ page: listPage, limit: 17, category }),
      getCategories(),
    ]);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const label = categoryLabel(category);
    const intro = CATEGORY_INTRO[category] || `Latest ${label} coverage on ${siteName}.`;
    const countHere = categories.find((c) => c.category === category)?.count;
    const slugSegment = params.slug;

    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        {category === 'Sports' && (
          <div className="border-b border-slate-800/80 bg-slate-950">
            <LiveCricketTicker />
          </div>
        )}
        <CategoryDeskHero category={category} intro={intro} storyCount={countHere} />
        <CategoryDeskView
          category={category}
          posts={posts}
          total={total}
          listPage={listPage}
          totalPages={totalPages}
          slugSegment={slugSegment}
        />
      </div>
    );
  }

  const post = await getPostBySlug(params.slug);
  if (!post) notFound();

  const [relatedPack, breakingPack, trendingAll] = await Promise.all([
    getPosts({ page: 1, limit: 6, category: post.category, skipCount: true }),
    post.category !== 'Breaking'
      ? getPosts({ page: 1, limit: 6, category: 'Breaking', skipCount: true })
      : Promise.resolve({ posts: [], total: 0, page: 1, limit: 6 }),
    getTrending(6),
  ]);

  const relatedPosts = relatedPack.posts.filter((p) => p.id !== post.id).slice(0, 6);
  const breakingPosts =
    post.category !== 'Breaking'
      ? breakingPack.posts.filter((p) => p.id !== post.id).slice(0, 6)
      : [];
  const trendingPosts = trendingAll.filter((p) => p.id !== post.id).slice(0, 6);

  const rawBody = post.body ?? '';
  const googleNewsItems = parseGoogleNewsItems(rawBody);
  const isGoogleNews = googleNewsItems.length > 0;
  const { html: articleHtml, hasContent: hasArticleBody } = prepareArticleBodyForDisplay(
    rawBody,
    post.original_url ?? '',
    post.title,
  );
  const bodyDuplicatesExcerpt =
    hasArticleBody && isBodyRedundantWithExcerpt(articleHtml, post.excerpt);
  /** Show the body block only when it adds substance beyond the deck under the headline. */
  const showArticleBody = (hasArticleBody && !bodyDuplicatesExcerpt) || isGoogleNews;
  const url = absoluteUrl(`/news/${post.slug}`);
  const storyImages = extractArticleImages(
    post.image_url,
    decodeHtmlEntities(post.title),
    post.category,
    rawBody || articleHtml,
  );
  const heroSrc = storyImages[0]?.src || resolvePostImageUrl(post.image_url);
  const relatedImages = storyImages.slice(1);
  const desc = clipMetaDescription(cleanDisplayExcerpt(post.excerpt, post.title));
  const takeaways = post.key_takeaways?.trim() ?? '';
  /** Matches visible article text: headline, excerpt, curator, takeaways, full syndicated body (uncapped). */
  const articleBodyForSchema = buildNewsArticleBodyForSchema({
    title: post.title,
    excerpt: post.excerpt,
    articleHtml,
    hasArticleBody: showArticleBody,
    keyTakeawaysRaw: takeaways,
  });
  const desk = categoryLabel(post.category);
  const ogImage = resolveOgImageUrl(post.image_url, {
    title: post.title,
    category: desk,
    date: formatPublishedAt(post.published_at),
  });
  const ogImageVariants = [
    ogImage,
    `${ogImage}${ogImage.includes('?') ? '&' : '?'}aspect=4x3`,
    `${ogImage}${ogImage.includes('?') ? '&' : '?'}aspect=1x1`,
  ];
  const jsonLd = newsArticleJsonLd({
    url,
    title: post.title,
    description: desc,
    datePublished: post.published_at,
    dateModified: post.updated_at,
    imageUrls: ogImageVariants,
    section: post.category,
    articleBody: articleBodyForSchema || undefined,
    keyTakeaways: takeaways || undefined,
    sourceFeed: post.source_feed,
    curatorPerson: {
      name: curatorName(),
      url: curatorProfileUrl(),
      imageSrc: curatorImageSrc(),
    },
  });

  const normalizedTitle = decodeHtmlEntities(post.title).trim();
  let displayDescription = post.excerpt ? cleanDisplayExcerpt(post.excerpt) : '';

  // Clean trailing desk suffixes often present in feeds (e.g. "| World News", "| India")
  if (displayDescription) {
    displayDescription = displayDescription
      .replace(/\s*\|\s*(World News|World|India|Politics|Business|Sports|Technology|Tech|Science|Health|General|Economy|Entertainment)[^.]*$/i, '')
      .trim();
  }

  // If missing or identical to the title, attempt to extract the opening summary sentence from rawBody
  if (!displayDescription || displayDescription.toLowerCase() === normalizedTitle.toLowerCase()) {
    if (rawBody && !isGoogleNews) {
      const plain = stripHtmlToPlain(rawBody);
      if (plain && plain.toLowerCase() !== normalizedTitle.toLowerCase()) {
        displayDescription = cleanDisplayExcerpt(plain, null, 280);
      }
    }
  }

  // Final check: if displayDescription equals title, don't show an exact duplicate
  if (displayDescription.toLowerCase() === normalizedTitle.toLowerCase()) {
    displayDescription = '';
  }

  const excerptText = displayDescription || cleanDisplayExcerpt(post.excerpt, post.title);
  const storyTimeline = extractTimelineFromContent(post.body || '');

  // Estimate reading time from plain text word count
  const plainWordCount = stripHtmlToPlain(rawBody || articleHtml || excerptText)
    .split(/\s+/)
    .filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.round(plainWordCount / 220));
  const authorName = post.author?.trim() || curatorName();
  const authorInitials = authorName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'PD';

  return (
    <div className="relative min-h-screen bg-[#f4f6f8]">
      {/* Subtle ambient editorial top wash */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(13,148,136,0.09),transparent_70%)]"
        aria-hidden="true"
      />

      {/* Refined Obsidian Subnav & Breadcrumb Bar */}
      <div className="pd-subnav-bar sticky top-0 z-20 border-b border-teal-500/20 bg-gradient-to-r from-slate-950 via-[#0c1b2a] to-slate-950 text-white shadow-sm backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-3 py-2 sm:px-6 sm:py-2.5 lg:px-8 2xl:max-w-[1440px]">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <AnimatedBackButton href="/news" label="All news" />
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 overflow-hidden text-[10px] sm:text-[11px] font-medium tracking-wide text-slate-400"
            >
              <Link href="/" className="shrink-0 transition hover:text-teal-300">
                Home
              </Link>
              <span className="text-slate-600">/</span>
              <Link href="/news" className="hidden xs:inline shrink-0 transition hover:text-teal-300">
                News
              </Link>
              <span className="hidden xs:inline text-slate-600">/</span>
              <Link
                href={categoryHref(post.category)}
                className="truncate rounded-full bg-teal-500/15 px-2 py-0.5 font-semibold text-teal-300 ring-1 ring-inset ring-teal-400/25 transition hover:bg-teal-500/25 hover:text-teal-200"
              >
                {categoryLabel(post.category)}
              </Link>
            </nav>
          </div>
        </div>
      </div>

      <div className="pd-article-container relative mx-auto max-w-7xl px-3.5 pb-16 pt-5 sm:px-6 sm:pb-24 sm:pt-8 lg:px-8 2xl:max-w-[1440px]">
        <div className="pd-article-layout-grid grid gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
          <div className="min-w-0 w-full">
            <article className="pd-main-article relative w-full min-w-0" itemScope itemType="https://schema.org/NewsArticle">
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
              />

              {/* Flat, open editorial layout (no outer card box) */}
              <div className="space-y-6 sm:space-y-8">
                {/* Story Header */}
                <header className="pd-article-header w-full space-y-4 sm:space-y-5">
                  {/* Category + Reading Time Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={categoryHref(post.category)}
                        aria-label={`Browse all ${categoryLabel(post.category)} stories`}
                        className={`inline-flex w-fit max-w-full items-center gap-1.5 rounded-md px-3 py-1 text-[11px] sm:text-[12px] font-bold shadow-xs ring-1 transition hover:brightness-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 ${categoryChipClass(post.category)}`}
                      >
                        <CategoryGlyph name={post.category} className="h-3.5 w-3.5 shrink-0" />
                        <span className="min-w-0 text-left">{categoryLabel(post.category)}</span>
                      </Link>
                      <StoryBadge variant="secondary">
                        {readingMinutes} min read
                      </StoryBadge>
                    </div>

                    <StoryBadge variant="outline" className="tabular-nums">
                      <Eye className="h-3.5 w-3.5 text-teal-600" strokeWidth={2.25} aria-hidden />
                      {post.view_count.toLocaleString()} views
                    </StoryBadge>
                  </div>

                  {/* Display Headline */}
                  <h1
                    id="article-headline"
                    itemProp="headline"
                    className="w-full font-display text-[1.6rem] xs:text-3xl font-bold leading-[1.2] tracking-[-0.02em] text-slate-950 sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15] [overflow-wrap:anywhere]"
                  >
                    <RenderTextWithFlags text={decodeHtmlEntities(post.title)} flagSize={28} />
                  </h1>

                  {/* Editorial Deck / Excerpt */}
                  {displayDescription ? (
                    <p
                      id="article-excerpt"
                      itemProp="description"
                      className="w-full border-l-[3px] border-teal-500/80 pl-4 text-[15.5px] sm:text-[17.5px] lg:text-[1.15rem] leading-relaxed font-normal text-slate-600 [overflow-wrap:anywhere]"
                    >
                      {displayDescription}
                    </p>
                  ) : null}

                  <StorySeparator />

                  {/* Byline & Timestamps */}
                  <div className="flex flex-wrap items-center justify-between gap-3 py-0.5">
                    <div className="flex items-center gap-3">
                      <StoryAvatar initials={authorInitials} />
                      <div className="flex flex-col leading-tight">
                        <span
                          itemProp="author"
                          itemScope
                          itemType="https://schema.org/Person"
                          className="text-xs sm:text-[13.5px] font-semibold text-slate-900"
                        >
                          <Link
                            href={curatorProfileUrl() || '/editorial'}
                            itemProp="url"
                            className="transition hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 rounded-sm"
                          >
                            <span itemProp="name">{authorName}</span>
                          </Link>
                        </span>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500 font-medium">
                          <time itemProp="datePublished" className="tabular-nums" dateTime={post.published_at} title={post.published_at}>
                            {formatPublishedAt(post.published_at)}
                          </time>
                          {post.updated_at && post.updated_at !== post.published_at && (
                            <>
                              <span className="text-slate-300" aria-hidden>·</span>
                              <span className="text-teal-700/90 font-semibold">
                                Updated{' '}
                                <time className="tabular-nums" dateTime={post.updated_at} title={post.updated_at}>
                                  {formatPublishedAt(post.updated_at)}
                                </time>
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Engagement Bar & AI Audio Player */}
                  <div className="space-y-3 pt-1">
                    <ArticleEngagementBar
                      postId={post.id}
                      slug={post.slug}
                      title={post.title}
                      category={post.category}
                      initialLikes={post.like_count}
                    />

                    <ArticleAudioPlayer
                      title={post.title}
                      excerpt={displayDescription || excerptText}
                      takeaways={takeaways}
                      body={rawBody || articleHtml}
                      category={post.category}
                    />
                  </div>
                </header>

                {/* Story Hero Image */}
                <div className="w-full overflow-hidden rounded-xl">
                  <ParticleStoryImageStack
                    mainImageSrc={heroSrc}
                    mainTitle={post.title}
                    category={post.category}
                    relatedImages={relatedImages}
                  />
                </div>

                {/* Unified Editorial Article Story Content */}
                <div className="space-y-6 sm:space-y-7 py-2">
                  <StoryOverviewBox
                    excerpt={displayDescription ? null : excerptText}
                    takeawaysRaw={takeaways}
                  />

                  {storyTimeline && storyTimeline.length > 0 && (
                    <StoryTimeline
                      timeline={storyTimeline}
                      category={post.category}
                      storyTitle={post.title}
                    />
                  )}

                  {isGoogleNews ? (
                    <div className="pt-2">
                      <StorySeparator className="mb-6" />
                      <MediaCoveragePerspectives
                        items={googleNewsItems}
                        primaryUrl={post.original_url}
                        storyTitle={post.title}
                      />
                    </div>
                  ) : showArticleBody ? (
                    <div className="pt-2">
                      <StorySeparator className="mb-6" />
                      {isMarkdownStory(rawBody) ? (
                        <RichStoryBody content={rawBody} theme="light" />
                      ) : (
                        <div
                          className="article-prose article-detail-prose prose-policy w-full max-w-none overflow-x-auto text-left feed-article-body [overflow-wrap:anywhere] [word-break:break-word] text-[15.5px] sm:text-[16.5px] leading-[1.78] text-slate-800"
                          dangerouslySetInnerHTML={{ __html: articleHtml }}
                          suppressHydrationWarning
                        />
                      )}
                    </div>
                  ) : null}
                </div>

                <StorySeparator />

                {/* News Publisher Credit & Original Source Attribution */}
                <div className="py-2">
                  <PublisherCreditCard
                    originalUrl={post.original_url}
                    sourceFeed={post.source_feed}
                    author={post.author}
                    publishedAt={post.published_at}
                    category={post.category}
                  />
                </div>

                <StorySeparator />

                {/* Navigation and Desk Link */}
                <div className="flex flex-wrap items-center justify-between gap-3 py-2">
                  <Link
                    href={categoryHref(post.category)}
                    className="inline-flex items-center gap-2 rounded-md border border-teal-200/80 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
                  >
                    <span>Explore all {categoryLabel(post.category)} stories</span>
                    <span aria-hidden>→</span>
                  </Link>
                  <p className="text-[11px] font-medium text-slate-400">
                    {!post.original_url || post.source_feed === 'PolicyDrift Editorial Desk'
                      ? 'PolicyDrift Editorial Desk · Independent in-depth reporting.'
                      : 'Syndicated feed content with full publisher credit.'}
                  </p>
                </div>
              </div>

              {/* VIP WhatsApp & Telegram Instant Community Channel Hub */}
              <CommunityJoinBanner variant="full" className="mt-8" />

              {/* Multi-Source Perspectives & Related Web Coverage */}
              <div className="mt-8">
                <MultiSourceCoverage
                  mainTitle={post.title}
                  originalUrl={post.original_url}
                  sourceFeed={post.source_feed}
                  category={post.category}
                  relatedPosts={relatedPosts}
                />
              </div>
            </article>
          </div>

          <aside className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-20">
            {trendingPosts.length > 0 ? (
              <TrendingAside posts={trendingPosts} />
            ) : null}
            {breakingPosts.length > 0 ? (
              <SidebarPostList
                title="Breaking desk"
                subtitle="Live flash reports elsewhere"
                posts={breakingPosts}
                icon={Zap}
                tone="breaking"
                footerHref={categoryHref('Breaking')}
                footerLabel="All breaking news →"
              />
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}

/** ~155–160 chars for SERP snippets; keeps primary keywords at the start when excerpt is long. */
function clipMetaDescription(text: string, max = 158): string {
  const t = text.trim();
  if (!t) return '';
  if (t.length <= max) return t;
  const slice = t.slice(0, max);
  const i = slice.lastIndexOf(' ');
  return `${(i > 50 ? slice.slice(0, i) : slice).trimEnd()}…`;
}
