'use client';

import React from 'react';
import { Check, Loader2, AlertCircle } from 'lucide-react';
import { useEditorStore } from '../../store/useEditorStore';

export interface SaveStatusIndicatorProps {
  className?: string;
}

export function SaveStatusIndicator({ className = '' }: SaveStatusIndicatorProps) {
  const saveStatus = useEditorStore((s) => s.saveStatus);
  const projectId = useEditorStore((s) => s.projectId);

  if (!projectId) return null;

  if (saveStatus === 'saving') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-xs text-zinc-400 ${className}`}
        role="status"
        aria-live="polite"
      >
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        <span>Saving...</span>
      </span>
    );
  }

  if (saveStatus === 'error') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-xs text-red-400 ${className}`}
        role="status"
        aria-live="polite"
      >
        <AlertCircle className="h-3.5 w-3.5" />
        <span>Save failed</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs text-zinc-400 ${className}`}
      role="status"
      aria-live="polite"
    >
      <Check className="h-3.5 w-3.5 text-emerald-400" />
      <span>All changes saved</span>
    </span>
  );
}
