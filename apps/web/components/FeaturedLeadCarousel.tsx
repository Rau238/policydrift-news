'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Clock, Flame, Pin } from 'lucide-react';
import { RemoteStoryImage } from '@newsfree365/ui/components/RemoteStoryImage';
import { resolvePostImageUrl } from '@newsfree365/ui/lib/story-image';
import { categoryLabel, CategoryGlyph, getCardBgHex } from '@newsfree365/ui/lib/category-theme';
import { formatPublishedAt } from '@newsfree365/ui/lib/format';
import { decodeHtmlEntities } from '@newsfree365/ui/lib/sanitize';

export interface FeaturedLeadPost {
  id: number;
  slug: string;
  title: string;
  excerpt?: string | null;
  image_url?: string | null;
  category: string;
  published_at: string;
  author?: string | null;
  reading_time_minutes?: number | null;
  is_featured?: boolean | number;
  is_breaking?: boolean | number;
  editorial_priority?: string;
}

const AUTOPLAY_INTERVAL_MS = 6000;

export function FeaturedLeadCarousel({ posts }: { posts: FeaturedLeadPost[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const count = posts.length;

  const goTo = useCallback(
    (index: number) => {
      if (count <= 1) return;
      setActiveIndex(((index % count) + count) % count);
    },
    [count],
  );

  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const prev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((cur) => (cur + 1) % count);
    }, AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [count, isPaused]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0]?.clientX ?? null;
    touchEndX.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 45) next();
    else if (distance < -45) prev();
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') prev();
  };

  if (count === 0) return null;

  const activePost = posts[activeIndex] ?? posts[0];
  const activeBg = getCardBgHex(activePost.category, activeIndex, activePost.id);

  return (
    <div
      className="group/swiper relative w-full"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured Lead Stories"
      tabIndex={0}
    >
      {/* Card Track */}
      <div
        className="relative overflow-hidden rounded-2xl border border-white/15 transition-shadow duration-500"
        style={{
          boxShadow: `0 16px 40px -6px ${activeBg}66, 0 6px 20px -4px rgba(0,0,0,0.35)`,
        }}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {posts.map((post, idx) => {
            const bgHex = getCardBgHex(post.category, idx, post.id);
            const isPinned = post.editorial_priority === 'pinned';
            const isBreaking = Boolean(post.is_breaking);

            return (
              <Link
                key={post.id}
                href={`/news/${post.slug}`}
                className="group relative flex w-full shrink-0 flex-col overflow-hidden sm:h-[14rem] sm:flex-row lg:h-[14.5rem]"
                style={{ backgroundColor: bgHex }}
                aria-hidden={idx !== activeIndex}
                tabIndex={idx === activeIndex ? 0 : -1}
              >
                {/* Story Image */}
                <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden sm:aspect-auto sm:h-full sm:w-[42%]">
                  <RemoteStoryImage
                    src={resolvePostImageUrl(post.image_url, post.title, post.category)}
                    alt={decodeHtmlEntities(post.title)}
                    priority={idx === 0}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    category={post.category}
                    cardBgHex={bgHex}
                  />
                  {/* Gradient fade into card background on desktop */}
                  <div
                    className="pointer-events-none absolute inset-0 z-10 hidden sm:block"
                    style={{
                      background: `linear-gradient(to right, transparent 0%, transparent 60%, ${bgHex} 100%)`,
                    }}
                    aria-hidden
                  />
                  {/* Bottom subtle gradient on mobile */}
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 sm:hidden"
                    style={{
                      background: `linear-gradient(to bottom, transparent, ${bgHex})`,
                    }}
                    aria-hidden
                  />
                  {/* Slide index pill on image */}
                  {count > 1 ? (
                    <span className="absolute left-3 top-3 z-20 inline-flex items-center rounded-full border border-white/20 bg-black/50 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white/95 backdrop-blur-md">
                      {idx + 1} / {count}
                    </span>
                  ) : null}
                </div>

                {/* Story Content */}
                <div className="relative z-10 flex min-h-0 min-w-0 flex-1 flex-col justify-between p-4 sm:p-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/40 bg-teal-500/20 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-teal-200 shadow-sm backdrop-blur-md">
                        <span className="h-1.5 w-1.5 rounded-full bg-teal-300 animate-pulse" />
                        Featured Lead
                      </span>
                      {isPinned ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200 backdrop-blur-md">
                          <Pin className="h-2.5 w-2.5" />
                          Pinned
                        </span>
                      ) : isBreaking ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/40 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-200 backdrop-blur-md">
                          <Flame className="h-2.5 w-2.5" />
                          Breaking
                        </span>
                      ) : null}
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-medium text-slate-100 backdrop-blur-md">
                        <CategoryGlyph name={post.category} className="h-3 w-3" />
                        {categoryLabel(post.category)}
                      </span>
                    </div>

                    <h2 className="font-display text-base font-bold leading-snug tracking-tight text-white line-clamp-2 transition-colors duration-200 group-hover:text-teal-100 sm:text-lg lg:text-[1.1875rem]">
                      {decodeHtmlEntities(post.title)}
                    </h2>

                    {post.excerpt ? (
                      <p className="text-xs leading-relaxed text-slate-200/90 line-clamp-2">
                        {decodeHtmlEntities(post.excerpt)}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px] font-medium text-slate-200">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                      <time
                        dateTime={post.published_at}
                        className="inline-flex items-center gap-1 font-semibold text-white/90"
                      >
                        <Clock className="h-3 w-3 shrink-0 text-teal-300" aria-hidden />
                        {formatPublishedAt(post.published_at)}
                      </time>
                      {post.reading_time_minutes ? (
                        <>
                          <span className="text-white/30" aria-hidden>•</span>
                          <span className="text-slate-200/85">
                            {post.reading_time_minutes} min read
                          </span>
                        </>
                      ) : null}
                      {post.author ? (
                        <>
                          <span className="hidden text-white/30 sm:inline" aria-hidden>•</span>
                          <span className="hidden truncate text-slate-200/80 sm:inline max-w-[140px]">
                            {post.author}
                          </span>
                        </>
                      ) : null}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-teal-300/40 bg-teal-400/20 px-3 py-1 text-xs font-bold text-teal-100 transition-all duration-200 group-hover:bg-teal-400/30 group-hover:border-teal-200/60">
                      Read story
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Left / Right Glassmorphic Navigation Arrows */}
        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                prev();
              }}
              aria-label="Previous featured story"
              className="absolute left-2.5 top-1/2 z-30 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-white/40 hover:bg-black/70 focus:outline-none focus:ring-2 focus:ring-teal-400/60 sm:opacity-0 sm:group-hover/swiper:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                next();
              }}
              aria-label="Next featured story"
              className="absolute right-2.5 top-1/2 z-30 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-white/40 hover:bg-black/70 focus:outline-none focus:ring-2 focus:ring-teal-400/60 sm:opacity-0 sm:group-hover/swiper:opacity-100"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </>
        ) : null}
      </div>

      {/* Pagination Controls Bar */}
      {count > 1 ? (
        <div className="mt-3 flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Select featured story">
            {posts.map((post, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={post.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show featured story ${idx + 1}: ${decodeHtmlEntities(post.title)}`}
                  onClick={() => goTo(idx)}
                  className={`relative h-1.5 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-teal-400/60 ${
                    isActive
                      ? 'w-8 bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.65)]'
                      : 'w-2 bg-white/30 hover:bg-white/55'
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[11px] font-medium text-slate-300/80">
            {isPaused ? 'Paused' : 'Swipe or tap to explore'}
          </span>
        </div>
      ) : null}
    </div>
  );
}
