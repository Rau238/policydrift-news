/**
 * Normalization helpers for resume data and design configuration.
 * Accepts both frontend and backend field names so preview and PDF never drift.
 */

import { CLAMPS, FONT_STACKS, TEMPLATE_IDS } from './constants.js';

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function isValidHex(value) {
  return typeof value === 'string' && HEX_COLOR_RE.test(value.trim());
}

function clamp(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function toStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === 'string') return item.trim();
      if (item && typeof item === 'object') {
        return String(item.name || item.label || item.title || '').trim();
      }
      return '';
    })
    .filter(Boolean);
}

/**
 * Normalizes raw design preferences with defaults and clamps.
 * @param {object} [raw]
 * @returns {object}
 */
export function normalizeDesign(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const template = TEMPLATE_IDS.includes(src.template) ? src.template : 'modern';
  const pageSize = src.pageSize === 'Letter' ? 'Letter' : 'A4';

  const marginMm = clamp(src.marginMm, CLAMPS.marginsMm[0], CLAMPS.marginsMm[1], 14);
  const rawMargins = src.margins && typeof src.margins === 'object' ? src.margins : {};
  const margins = {
    top: clamp(rawMargins.top, CLAMPS.marginsMm[0], CLAMPS.marginsMm[1], marginMm),
    right: clamp(rawMargins.right, CLAMPS.marginsMm[0], CLAMPS.marginsMm[1], marginMm),
    bottom: clamp(rawMargins.bottom, CLAMPS.marginsMm[0], CLAMPS.marginsMm[1], marginMm),
    left: clamp(rawMargins.left, CLAMPS.marginsMm[0], CLAMPS.marginsMm[1], marginMm),
  };

  const fontKey = typeof src.fontFamily === 'string' ? src.fontFamily.trim().toLowerCase() : '';
  const fontFamily = FONT_STACKS[fontKey] || (typeof src.fontFamily === 'string' && src.fontFamily.trim()) || FONT_STACKS.inter;

  return {
    template,
    pageSize,
    fontFamily,
    fontSize: clamp(src.fontSize, CLAMPS.fontSize[0], CLAMPS.fontSize[1], 10),
    lineHeight: clamp(src.lineHeight, CLAMPS.lineHeight[0], CLAMPS.lineHeight[1], 1.4),
    headingScale: clamp(src.headingScale, CLAMPS.headingScale[0], CLAMPS.headingScale[1], 1.0),
    bulletIndent: clamp(src.bulletIndent, CLAMPS.bulletIndent[0], CLAMPS.bulletIndent[1], 14),
    sectionSpacing: clamp(src.sectionSpacing, CLAMPS.sectionSpacing[0], CLAMPS.sectionSpacing[1], 10),
    marginMm,
    margins,
    accentColor: isValidHex(src.accentColor) ? src.accentColor.trim() : '#1d4ed8',
    secondaryColor: isValidHex(src.secondaryColor) ? src.secondaryColor.trim() : undefined,
    textColor: isValidHex(src.textColor) ? src.textColor.trim() : undefined,
    bodyColor: isValidHex(src.bodyColor) ? src.bodyColor.trim() : undefined,
    columns: src.columns === 2 ? 2 : src.columns === 1 ? 1 : undefined,
    showPhoto: typeof src.showPhoto === 'boolean' ? src.showPhoto : undefined,
    boldHeadings: typeof src.boldHeadings === 'boolean' ? src.boldHeadings : undefined,
    italicHeadings: typeof src.italicHeadings === 'boolean' ? src.italicHeadings : undefined,
    underlineHeadings: typeof src.underlineHeadings === 'boolean' ? src.underlineHeadings : undefined,
    headingStyle: typeof src.headingStyle === 'string' ? src.headingStyle : undefined,
    dividerStyle: typeof src.dividerStyle === 'string' ? src.dividerStyle : undefined,
    bulletStyle: typeof src.bulletStyle === 'string' ? src.bulletStyle : undefined,
  };
}

/**
 * Normalizes a resume payload, accepting both frontend and backend field names.
 * @param {object} [raw]
 * @returns {object}
 */
export function normalizeResume(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const personal = src.basics || src.personal || {};

  return {
    basics: {
      fullName: String(personal.fullName || personal.name || '').trim(),
      headline: String(personal.headline || personal.title || '').trim(),
      email: String(personal.email || '').trim(),
      phone: String(personal.phone || '').trim(),
      location: String(personal.location || '').trim(),
      website: String(personal.website || personal.url || '').trim(),
      summary: String(src.summary || personal.summary || '').trim(),
    },
    experience: (Array.isArray(src.experience) ? src.experience : []).map((e = {}) => ({
      company: String(e.company || '').trim(),
      role: String(e.role || e.title || '').trim(),
      location: String(e.location || '').trim(),
      startDate: String(e.startDate || '').trim(),
      endDate: e.current ? 'Present' : String(e.endDate || '').trim(),
      summary: String(e.summary || '').trim(),
      highlights: toStringArray(e.highlights || e.bullets),
    })),
    education: (Array.isArray(src.education) ? src.education : []).map((e = {}) => ({
      institution: String(e.institution || e.school || '').trim(),
      degree: String(e.degree || '').trim(),
      field: String(e.field || e.major || '').trim(),
      startDate: String(e.startDate || '').trim(),
      endDate: String(e.endDate || '').trim(),
      gpa: String(e.gpa || '').trim(),
      highlights: toStringArray(e.highlights || e.bullets),
    })),
    projects: (Array.isArray(src.projects) ? src.projects : []).map((p = {}) => ({
      name: String(p.name || p.title || '').trim(),
      role: String(p.role || '').trim(),
      url: String(p.url || p.link || '').trim(),
      description: String(p.description || p.summary || '').trim(),
      technologies: toStringArray(p.technologies || p.tech),
      highlights: toStringArray(p.highlights || p.bullets),
    })),
    skills: toStringArray(src.skills),
    certifications: toStringArray(src.certifications),
    languages: toStringArray(src.languages),
  };
}
