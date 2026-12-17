/**
 * Adapts frontend Resume + Design state into the backend PDF export contract
 * (`POST /api/pdf/export`).
 *
 * Note on template mapping:
 * The backend currently renders 4 templates: 'classic' | 'modern' | 'minimal' | 'executive'.
 * If the frontend uses the 8-template system, they are mapped explicitly below.
 * To render all 8 templates distinctly in PDF, extend the backend's
 * `pdfTheme.js` and `renderResumeHtml.js` to support those 8 IDs.
 */

import { normalizeDesign, normalizeResume } from '@newsfree365/resume-theme';

export type BackendTemplateId = 'classic' | 'modern' | 'minimal' | 'executive';

export interface BackendPdfPayload {
  resume: {
    basics: {
      fullName: string;
      headline: string;
      email: string;
      phone: string;
      location: string;
      website: string;
      summary: string;
    };
    experience: Array<{
      company: string;
      role: string;
      location: string;
      startDate: string;
      endDate: string;
      summary: string;
      highlights: string[];
    }>;
    education: Array<{
      institution: string;
      degree: string;
      field: string;
      startDate: string;
      endDate: string;
      gpa: string;
      highlights: string[];
    }>;
    projects: Array<{
      name: string;
      role: string;
      url: string;
      description: string;
      technologies: string[];
      highlights: string[];
    }>;
    skills: string[];
    certifications: string[];
    languages: string[];
  };
  design: {
    template: BackendTemplateId;
    pageSize: 'A4' | 'Letter';
    accentColor: string;
    fontFamily: string;
    fontSize: number;
    marginMm: number;
  };
}

const TEMPLATE_MAP: Record<string, BackendTemplateId> = {
  // Direct 4-template IDs
  classic: 'classic',
  modern: 'modern',
  minimal: 'minimal',
  executive: 'executive',

  // 8-template frontend IDs -> closest backend template
  'modern-gradient': 'modern',
  'creative-coral': 'modern',
  'tech-grid': 'modern',
  'classic-serif': 'classic',
  'minimal-clean': 'minimal',
  'startup-bold': 'modern',
  'ats-plain': 'minimal',
};

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function mapTemplate(frontendId?: string): BackendTemplateId {
  if (!frontendId) return 'classic';
  return TEMPLATE_MAP[frontendId.trim().toLowerCase()] ?? 'classic';
}

export function toBackendPayload(resume: any = {}, design: any = {}): BackendPdfPayload {
  const normalizedResume = normalizeResume(resume) as BackendPdfPayload['resume'];
  const normalizedDesign: any = normalizeDesign({
    ...design,
    template: mapTemplate(design.templateId || design.template),
  });

  return {
    resume: normalizedResume,
    design: {
      template: mapTemplate(design.templateId || design.template),
      pageSize: normalizedDesign.pageSize,
      accentColor: normalizedDesign.accentColor,
      fontFamily: normalizedDesign.fontFamily,
      fontSize: normalizedDesign.fontSize,
      marginMm: normalizedDesign.margins?.top ?? normalizedDesign.marginMm,
    },
  };
}
