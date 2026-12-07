'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { siteName } from '@/lib/site';
import { CategoryNav } from '@/components/CategoryNav';
import { AnimatedTrendingIcon } from '@/components/AnimatedTrendingIcon';
import { BrandMark } from '@newsfree365/ui/components/BrandMark';
import { LocalConditions } from '@/components/LocalConditions';
import { SpotlightSearchModal } from '@/components/SpotlightSearchModal';
import { Search, Command, Award, Smartphone } from 'lucide-react';

export function HeaderChrome() {
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    setIsMac(typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent));

    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <header
        suppressHydrationWarning
        className="pd-site-header sticky top-0 z-40 max-w-[100vw] overflow-visible border-b border-slate-800/80 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 shadow-lg shadow-slate-900/30"
      >
        <div suppressHydrationWarning className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]">
          <div suppressHydrationWarning className="flex h-14 items-center justify-between gap-2.5 sm:gap-3 sm:h-16">
            <Link href="/" className="group flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5">
              <BrandMark sizeClass="h-8 w-8 sm:h-9 sm:w-9" />
              <span className="font-display text-base sm:text-lg font-bold tracking-tight text-white group-hover:text-teal-300 transition-colors truncate">
                {siteName}
              </span>
            </Link>

            <div suppressHydrationWarning className="flex min-w-0 items-center justify-end gap-1.5 sm:gap-2.5">
              <LocalConditions />

              <nav suppressHydrationWarning className="flex items-center gap-1.5 sm:gap-2" aria-label="Primary">
                <Link
                  href="/quiz"
                  className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-xl border border-amber-500/35 bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-yellow-500/15 px-3 text-xs font-bold text-amber-300 transition hover:border-amber-400/60 hover:from-amber-500/25 hover:to-orange-500/25 hover:text-amber-200 shadow-xs active:scale-95 shrink-0"
                  title="Play Daily 5-Question News Quiz"
                >
                  <Award className="h-4 w-4 text-amber-400 shrink-0" />
                  <span className="whitespace-nowrap">Daily Quiz</span>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                  </span>
                </Link>

                <Link
                  href="/trending-india"
                  className="inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/15 to-orange-500/15 px-2.5 sm:px-3 text-xs sm:text-sm font-bold text-amber-300 transition hover:border-amber-400/50 hover:from-amber-500/25 hover:to-orange-500/25 hover:text-amber-200 shadow-xs active:scale-95 shrink-0"
                  title="Trending Topics & Real-time Velocity"
                >
                  <AnimatedTrendingIcon className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">Trending</span>
                </Link>

                <Link
                  href="/intelligence"
                  className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 text-xs font-bold text-indigo-300 transition hover:border-indigo-400/60 hover:bg-indigo-500/20 hover:text-indigo-200 shadow-xs active:scale-95 shrink-0"
                  title="Global Geopolitical Intelligence Hub"
                >
                  <span className="whitespace-nowrap">Intelligence</span>
                </Link>

                <a
                  href={process.env.NEXT_PUBLIC_APP_URL || 'https://app.newsfree365.live'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden lg:inline-flex h-9 items-center gap-1.5 rounded-xl border border-teal-500/35 bg-teal-500/10 px-3 text-xs font-bold text-teal-300 transition hover:border-teal-400/60 hover:bg-teal-500/20 hover:text-white shadow-xs active:scale-95 shrink-0"
                  title="Open NewsFree365 Web App or Download Android APK"
                >
                  <Smartphone className="h-3.5 w-3.5 text-teal-400 shrink-0" />
                  <span className="whitespace-nowrap">Get App</span>
                </a>

                {/* MacBook Spotlight Search Trigger Button */}
                <button
                  type="button"
                  onClick={() => setSpotlightOpen(true)}
                  className="flex h-8 sm:h-9 items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-2.5 sm:px-3 text-xs font-semibold text-slate-300 transition hover:border-teal-500/50 hover:bg-slate-800 hover:text-white shadow-xs group active:scale-95 shrink-0"
                  title="Open Spotlight Search (⌘K / Ctrl+K)"
                  aria-label="Spotlight Search"
                  suppressHydrationWarning
                >
                  <Search size={14} className="text-teal-400 group-hover:scale-110 transition-transform shrink-0" />
                  <span className="hidden sm:inline text-slate-400 group-hover:text-slate-200">Search</span>
                  <span suppressHydrationWarning className="hidden sm:flex items-center gap-0.5 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 border border-slate-700">
                    {isMac ? <Command size={10} /> : <span>Ctrl</span>}
                    <span>K</span>
                  </span>
                </button>
              </nav>
            </div>
          </div>

          <div suppressHydrationWarning className="border-t border-white/10 py-2.5">
            <CategoryNav />
          </div>
        </div>
      </header>

      {/* MacBook Spotlight Search Overlay */}
      <SpotlightSearchModal isOpen={spotlightOpen} onClose={() => setSpotlightOpen(false)} />
    </>
  );
}
