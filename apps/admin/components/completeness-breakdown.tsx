'use client';

import { useEffect, useState } from 'react';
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

export interface CompletenessField {
  field: string;
  label: string;
  group: string;
  filled: boolean;
}

export interface CompletenessGroupSummary {
  group: string;
  filled: number;
  total: number;
  score: number;
}

export interface CompletenessBreakdownProps {
  fields: CompletenessField[];
  byGroup?: CompletenessGroupSummary[];
  groupOrder?: string[];
  filledCount: number;
  total: number;
  score: number;
  isComplete: boolean;
  storageKey?: string;
}

export function CompletenessBreakdown({
  fields,
  byGroup = [],
  groupOrder,
  filledCount,
  total,
  score,
  isComplete,
  storageKey = 'completeness-breakdown-open',
}: CompletenessBreakdownProps) {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved === 'false') setOpen(false);
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  const toggleOpen = () => {
    setOpen((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(storageKey, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const orderedGroups = groupOrder?.length
    ? groupOrder.filter((g) => fields.some((f) => f.group === g))
    : Array.from(new Set(fields.map((f) => f.group)));

  const groupMap = new Map(byGroup.map((g) => [g.group, g]));

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-[#0b1120]">
      <button
        type="button"
        onClick={toggleOpen}
        className="flex w-full items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-slate-900/50"
      >
        <div className="flex items-center gap-2.5">
          <ListChecks className="h-4 w-4 text-teal-400" />
          <span className="text-sm font-semibold text-white">
            Completeness Breakdown
          </span>
          <span className="text-xs text-slate-400">
            ({filledCount}/{total})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className={
              isComplete
                ? 'rounded-full border-emerald-500/40 bg-emerald-500/15 font-mono text-xs text-emerald-300'
                : 'rounded-full border-amber-500/40 bg-amber-500/15 font-mono text-xs text-amber-300'
            }
          >
            {score}%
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
                  <TableHead className="text-xs text-slate-400">Field</TableHead>
                  <TableHead className="hidden text-xs text-slate-400 sm:table-cell">
                    Group
                  </TableHead>
                  <TableHead className="w-28 text-right text-xs text-slate-400">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orderedGroups.map((grp) => {
                  const grpFields = fields.filter((f) => f.group === grp);
                  const grpSummary = groupMap.get(grp);
                  const grpFilled = grpSummary
                    ? grpSummary.filled
                    : grpFields.filter((f) => f.filled).length;
                  const grpTotal = grpSummary ? grpSummary.total : grpFields.length;

                  return (
                    <>
                      <TableRow
                        key={`grp-${grp}`}
                        className="border-slate-800/70 bg-slate-900/60 hover:bg-slate-900/60"
                      >
                        <TableCell
                          colSpan={3}
                          className="py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400"
                        >
                          {grp} — {grpFilled}/{grpTotal}
                        </TableCell>
                      </TableRow>
                      {grpFields.map((item) => (
                        <TableRow key={item.field} className="border-slate-800/60">
                          <TableCell className="text-sm text-slate-200">
                            <span className="mr-1.5 text-xs text-slate-500 sm:hidden">
                              {item.group} ·
                            </span>
                            {item.label}
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge
                              variant="outline"
                              className="border-slate-700 bg-slate-900/80 text-[11px] text-slate-400"
                            >
                              {item.group}
                            </Badge>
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
                  );
                })}
              </TableBody>
              <TableFooter className="border-t border-slate-800 bg-slate-950/80">
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={3} className="text-xs font-semibold text-slate-200">
                    Total: {filledCount}/{total} fields filled — {score}%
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
