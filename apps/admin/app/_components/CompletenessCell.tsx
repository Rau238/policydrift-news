'use client';

import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { completenessColor } from '@/lib/completeness';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

export interface CompletenessMeta {
  filledCount: number;
  total: number;
  missing: string[];
  byGroup?: Array<{ group: string; filled: number; total: number; score: number }>;
}

export function CompletenessCell({
  score,
  isComplete,
  completeness,
}: {
  score: number;
  isComplete?: boolean;
  completeness?: CompletenessMeta;
}) {
  const pct = Math.min(100, Math.max(0, Math.round(score || 0)));
  const color = completenessColor(pct);
  const complete = isComplete ?? pct === 100;
  const barColor =
    color === 'green'
      ? 'bg-emerald-500'
      : color === 'amber'
        ? 'bg-amber-500'
        : 'bg-red-500';
  const textColor =
    color === 'green'
      ? 'text-emerald-400'
      : color === 'amber'
        ? 'text-amber-400'
        : 'text-red-400';

  const tooltipText = complete
    ? `All fields filled (${completeness ? `${completeness.filledCount}/${completeness.total}` : '100%'})`
    : completeness?.missing?.length
      ? `Missing: ${completeness.missing.join(', ')}`
      : `${pct}% complete`;

  const triggerContent = (
    <div className="inline-flex cursor-pointer items-center gap-2">
      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full transition-all ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`font-mono text-xs font-medium ${textColor}`}>
        {pct}%
      </span>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex items-center">
            {complete ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
            )}
          </span>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs border-slate-700 bg-slate-900 text-xs text-slate-200">
          {tooltipText}
        </TooltipContent>
      </Tooltip>
    </div>
  );

  if (!completeness?.byGroup?.length) {
    return triggerContent;
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          className="text-left focus:outline-none"
        >
          {triggerContent}
        </button>
      </PopoverTrigger>
      <PopoverContent
        onClick={(e) => e.stopPropagation()}
        className="w-72 border-slate-800 bg-slate-950 p-3 text-slate-200"
      >
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-white">
          <span>Group Breakdown</span>
          <span className={`font-mono ${textColor}`}>{pct}%</span>
        </div>
        <div className="space-y-1.5">
          {completeness.byGroup.map((g) => (
            <div key={g.group} className="grid grid-cols-12 items-center gap-2 text-[11px]">
              <span className="col-span-4 truncate text-slate-400">{g.group}</span>
              <span className="col-span-2 font-mono text-slate-300">
                {g.filled}/{g.total}
              </span>
              <div className="col-span-4 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-teal-500"
                  style={{ width: `${g.score}%` }}
                />
              </div>
              <span className="col-span-2 text-right font-mono text-slate-300">
                {g.score}%
              </span>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
