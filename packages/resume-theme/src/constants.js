/**
 * Shared constants for resume theme resolution, normalization, and rendering.
 */

export const RESUME_THEME_VERSION = '1.0.0';

export const MM_TO_PT = 2.83465;

export const PAGE_SIZES = {
  A4: {
    size: 'A4',
    cssSize: 'A4',
    widthMm: 210,
    heightMm: 297,
    widthCss: '210mm',
    heightCss: '297mm',
    minHeightCss: '297mm',
    width: 595.28,
    height: 841.89,
    widthPt: 595.28,
    heightPt: 841.89,
  },
  Letter: {
    size: 'Letter',
    cssSize: 'Letter',
    widthMm: 215.9,
    heightMm: 279.4,
    widthCss: '8.5in',
    heightCss: '11in',
    minHeightCss: '11in',
    width: 612,
    height: 792,
    widthPt: 612,
    heightPt: 792,
  },
};

export const PAGE_DIMENSIONS = PAGE_SIZES;

export const FONT_STACKS = {
  inter: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  jakarta: "'Plus Jakarta Sans', 'Inter', Arial, sans-serif",
  jetbrains: "'JetBrains Mono', 'Fira Code', monospace",
  serif: "'Georgia', 'Times New Roman', serif",
  mono: "'JetBrains Mono', 'Courier New', monospace",
  playfair: "'Playfair Display', 'Georgia', serif",
  roboto: "'Roboto', 'Helvetica Neue', Arial, sans-serif",
};

export const CLAMPS = {
  fontSize: [8, 14],
  lineHeight: [1.1, 1.8],
  headingScale: [0.9, 1.5],
  bulletIndent: [6, 24],
  sectionSpacing: [4, 24],
  marginsMm: [6, 25],
};

export const TEMPLATE_IDS = [
  'classic',
  'modern',
  'minimal',
  'executive',
  'creative',
  'tech',
  'academic',
  'compact',
];
