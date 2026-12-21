'use client';

import { decodeHtmlEntities } from '@newsfree365/ui/lib/sanitize';
import { cleanDisplayExcerpt } from '@/lib/article-body';
import { ListChecks } from 'lucide-react';

type Props = {
  excerpt?: string | null;
  takeawaysRaw?: string | null;
};

export function StoryOverviewBox({ excerpt, takeawaysRaw }: Props) {
  const cleanedExcerpt = cleanDisplayExcerpt(excerpt);

  // Parse dedicated key takeaways if available, stripping any leading markdown bullet markers
  const takeawaysList = takeawaysRaw?.trim()
    ? takeawaysRaw
        .split(/\n+/)
        .map((l) => decodeHtmlEntities(l.trim()).replace(/^[-*•–—]\s*/, '').trim())
        .filter((l) => l.length > 5)
    : [];

  if (!cleanedExcerpt && takeawaysList.length === 0) return null;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Key Takeaways Callout */}
      {takeawaysList.length > 0 && (
        <div className="rounded-2xl border border-teal-200/90 bg-gradient-to-br from-teal-50/70 via-white to-slate-50/40 p-4 sm:p-6 shadow-xs">
          <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-teal-100/80 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-600/10 text-teal-700">
                <ListChecks className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
              </span>
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-teal-950">
                Key Highlights
              </h3>
            </div>
            <span className="inline-flex items-center rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700 ring-1 ring-inset ring-teal-600/20">
              {takeawaysList.length} Points
            </span>
          </div>
          <ul className="m-0 list-none space-y-2.5 p-0">
            {takeawaysList.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-[13.5px] font-medium leading-relaxed text-slate-800">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-teal-600/10 text-[10px] font-bold tabular-nums text-teal-800">
                  {idx + 1}
                </span>
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Story Excerpt Text (Only when not already displayed under headline) */}
      {cleanedExcerpt && (
        <div className="text-[15.5px] sm:text-[18px] leading-[1.75] sm:leading-[1.8] text-slate-800 font-normal">
          <p className="first-letter:float-left first-letter:text-[2.6rem] sm:first-letter:text-5xl first-letter:leading-[0.82] first-letter:font-bold first-letter:font-display first-letter:mr-2.5 first-letter:mt-1 first-letter:text-slate-950">
            {cleanedExcerpt}
          </p>
        </div>
      )}
    </div>
  );
}
