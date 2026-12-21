'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface DeskOption {
  value: string;
  label: string;
}

interface DeskCategorySelectProps {
  value: string;
  onChange: (value: string) => void;
  options: DeskOption[];
  placeholder?: string;
  className?: string;
  compact?: boolean;
  placement?: 'top' | 'bottom';
}

export function DeskCategorySelect({
  value,
  onChange,
  options,
  placeholder = 'Select desk...',
  className = '',
  compact = false,
  placement = 'bottom',
}: DeskCategorySelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${compact ? 'w-32 shrink-0' : 'w-full'} ${className}`}>
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-md border text-left text-xs font-semibold outline-none transition-colors ${
          compact ? 'h-8 px-2.5' : 'h-10 px-3.5'
        } ${
          open
            ? 'border-teal-500/80 bg-slate-950 text-white ring-2 ring-teal-500/20'
            : 'border-slate-800 bg-slate-900/50 text-slate-100 hover:border-slate-700 hover:bg-slate-900/80'
        }`}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown
          size={14}
          className={`shrink-0 text-slate-400 transition-transform duration-150 ${
            open ? 'rotate-180 text-teal-400' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select option"
          className={`absolute left-0 right-0 z-50 max-h-64 overflow-y-auto rounded-lg border border-slate-700/80 bg-[#0b1220] p-1 shadow-[0_12px_36px_-8px_rgba(0,0,0,0.75)] backdrop-blur-md ${
            placement === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {options.map((option) => {
            const isActive = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                  isActive
                    ? 'bg-teal-500/15 font-semibold text-teal-300'
                    : 'font-medium text-slate-200 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <span className="truncate">{option.label}</span>
                {isActive && (
                  <Check size={13} className="shrink-0 text-teal-400" strokeWidth={2.5} aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
