'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ChevronDown, ChevronRight, ListChecks } from 'lucide-react';

export interface CompletenessFieldItem {
  key: string;
  label: string;
  group: string;
  filled: boolean;
}

export function CompletenessBreakdownCard({
  fields,
  score,
  isComplete,
}: {
  fields: CompletenessFieldItem[];
  score?: number;
  isComplete?: boolean;
}) {
  const [open, setOpen] = useState(false);

  const filledCount = fields.filter((f) => f.filled).length;
  const totalCount = fields.length;
  const rawPct =
    typeof score === 'number'
      ? score
      : totalCount > 0
        ? Math.round((filledCount / totalCount) * 100)
        : 0;
  const pct = rawPct === 100 && isComplete === false ? 99 : rawPct;

  // Group fields while preserving order
  const groups: Array<{ group: string; items: Array<CompletenessFieldItem & { index: number }> }> = [];
  const groupMap = new Map<string, Array<CompletenessFieldItem & { index: number }>>();
  fields.forEach((f, idx) => {
    if (!groupMap.has(f.group)) {
      const arr: Array<CompletenessFieldItem & { index: number }> = [];
      groupMap.set(f.group, arr);
      groups.push({ group: f.group, items: arr });
    }
    groupMap.get(f.group)!.push({ ...f, index: idx + 1 });
  });

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-[#0b1120]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-slate-900/50"
      >
        <div className="flex items-center gap-2.5">
          <ListChecks className="h-4 w-4 text-teal-400" />
          <span className="text-sm font-semibold text-white">
            Data Completeness Breakdown
          </span>
          <span className="text-xs text-slate-400">
            Show completeness breakdown ({filledCount}/{totalCount})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="rounded-full border-teal-500/30 bg-teal-500/10 font-mono text-xs text-teal-300"
          >
            {pct}%
          </Badge>
          {open ? (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronRight className="h-4 w-4 text-slate-400" />
          )}
        </div>
      </button>

      {open && (
        <div className="border-t border-slate-800/80 p-4">
          <div className="max-h-96 overflow-auto rounded-xl border border-slate-800/80">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-slate-950">
                <TableRow className="border-slate-800 hover:bg-transparent">
                  <TableHead className="w-12 text-xs text-slate-400">#</TableHead>
                  <TableHead className="text-xs text-slate-400">Field</TableHead>
                  <TableHead className="hidden text-xs text-slate-400 sm:table-cell">
                    Group
                  </TableHead>
                  <TableHead className="w-20 text-xs text-slate-400">Filled</TableHead>
                  <TableHead className="w-28 text-right text-xs text-slate-400">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groups.map((g) => (
                  <>
                    <TableRow
                      key={`group-${g.group}`}
                      className="border-slate-800/70 bg-slate-900/60 hover:bg-slate-900/60"
                    >
                      <TableCell
                        colSpan={5}
                        className="py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400"
                      >
                        {g.group}
                      </TableCell>
                    </TableRow>
                    {g.items.map((item) => (
                      <TableRow key={item.key} className="border-slate-800/60">
                        <TableCell className="font-mono text-xs text-slate-500">
                          {item.index}
                        </TableCell>
                        <TableCell className="text-sm text-slate-200">
                          <span className="mr-1.5 text-xs text-slate-500 sm:hidden">
                            {item.group} ·
                          </span>
                          {item.label}
                        </TableCell>
                        <TableCell className="hidden text-xs text-slate-400 sm:table-cell">
                          {item.group}
                        </TableCell>
                        <TableCell className="text-xs text-slate-300">
                          {item.filled ? 'Yes' : 'No'}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge
                            variant="outline"
                            className={
                              item.filled
                                ? 'rounded-full border-emerald-500/40 bg-emerald-500/15 text-xs text-emerald-300'
                                : 'rounded-full border-red-500/40 bg-red-500/15 text-xs text-red-300'
                            }
                          >
                            {item.filled ? 'Complete' : 'Missing'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </>
                ))}
              </TableBody>
              <TableFooter className="border-t border-slate-800 bg-slate-950/80">
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={5} className="text-xs font-semibold text-slate-200">
                    Total: {filledCount}/{totalCount} fields — {pct}%
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
