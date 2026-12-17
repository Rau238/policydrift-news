/**
 * Theme resolver for resume preview and PDF generation.
 * Converts design tokens + template defaults into resolved pt/CSS-ready theme objects.
 */

import { CLAMPS, MM_TO_PT, PAGE_DIMENSIONS } from './constants.js';
import { TEMPLATE_ALIASES, TEMPLATE_REGISTRY } from './templates.js';

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function isValidHex(value) {
  return typeof value === 'string' && HEX_COLOR_RE.test(value.trim());
}

function clamp(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function mmToPt(mm) {
  return Number((mm * MM_TO_PT).toFixed(2));
}

function computeTypeSizes(bodySize, headingScale = 1.0) {
  return {
    h1Size: Number((bodySize * headingScale * 2.2).toFixed(2)),
    h2Size: Number((bodySize * headingScale * 1.35).toFixed(2)),
    h3Size: Number((bodySize * headingScale * 1.1).toFixed(2)),
    bodySize,
    smallSize: Number((bodySize * 0.88).toFixed(2)),
  };
}

/**
 * Resolves a complete theme configuration from user design preferences and template defaults.
 * @param {object} [design]
 * @param {string} [templateId]
 * @returns {object}
 */
export function resolveResumeTheme(design = {}, templateId) {
  const rawTemplate = templateId || design?.template || 'modern';
  const requestedTemplate = TEMPLATE_ALIASES[rawTemplate] || rawTemplate;
  const base = TEMPLATE_REGISTRY[requestedTemplate] || TEMPLATE_REGISTRY.modern;

  const bodySize = clamp(design?.fontSize, CLAMPS.fontSize[0], CLAMPS.fontSize[1], base.typography.bodySize);
  const lineHeight = clamp(design?.lineHeight, CLAMPS.lineHeight[0], CLAMPS.lineHeight[1], base.typography.lineHeight);
  const headingScale = clamp(design?.headingScale, CLAMPS.headingScale[0], CLAMPS.headingScale[1], base.typography.headingScale);
  const { h1Size, h2Size, h3Size, smallSize } = computeTypeSizes(bodySize, headingScale);

  const fallbackMarginMm = clamp(design?.marginMm, CLAMPS.marginsMm[0], CLAMPS.marginsMm[1], base.spacing.marginMm);
  const marginsMm = {
    top: clamp(design?.margins?.top, CLAMPS.marginsMm[0], CLAMPS.marginsMm[1], fallbackMarginMm),
    right: clamp(design?.margins?.right, CLAMPS.marginsMm[0], CLAMPS.marginsMm[1], fallbackMarginMm),
    bottom: clamp(design?.margins?.bottom, CLAMPS.marginsMm[0], CLAMPS.marginsMm[1], fallbackMarginMm),
    left: clamp(design?.margins?.left, CLAMPS.marginsMm[0], CLAMPS.marginsMm[1], fallbackMarginMm),
  };

  const pageMarginTop = mmToPt(marginsMm.top);
  const pageMarginRight = mmToPt(marginsMm.right);
  const pageMarginBottom = mmToPt(marginsMm.bottom);
  const pageMarginLeft = mmToPt(marginsMm.left);

  const sectionGap = clamp(design?.sectionSpacing, CLAMPS.sectionSpacing[0], CLAMPS.sectionSpacing[1], base.spacing.sectionGap);
  const bulletIndent = clamp(design?.bulletIndent, CLAMPS.bulletIndent[0], CLAMPS.bulletIndent[1], base.spacing.bulletIndent);

  const accent = isValidHex(design?.accentColor) ? design.accentColor.trim() : base.colors.accent;
  const secondary = isValidHex(design?.secondaryColor) ? design.secondaryColor.trim() : base.colors.secondary;
  const heading = isValidHex(design?.textColor) ? design.textColor.trim() : base.colors.heading;
  const body = isValidHex(design?.bodyColor) ? design.bodyColor.trim() : base.colors.body;

  const pageSizeKey = design?.pageSize === 'Letter' ? 'Letter' : 'A4';
  const page = PAGE_DIMENSIONS[pageSizeKey];

  let layoutType = base.layout.type;
  let columns = base.layout.columns;
  if (design?.columns === 2 && layoutType === 'single-column') {
    layoutType = 'two-column';
    columns = 2;
  } else if (design?.columns === 1) {
    layoutType = 'single-column';
    columns = 1;
  }

  const headingFont = design?.fontFamily || base.typography.headingFont;
  const bodyFont = design?.fontFamily || base.typography.bodyFont;

  return {
    id: base.id,
    name: base.name,
    description: base.description,
    category: base.category,
    pageSize: page.size,
    page,
    colors: {
      ...base.colors,
      accent,
      secondary,
      heading,
      body,
      badgeText: isValidHex(design?.accentColor) ? accent : base.colors.badgeText,
      headerBg: base.header.style === 'banner' ? accent : base.colors.headerBg,
      sidebarBg: base.layout.type === 'sidebar-left' && base.colors.sidebarBg === base.colors.accent
        ? accent
        : base.colors.sidebarBg,
    },
    typography: {
      headingFont,
      bodyFont,
      fontFamily: bodyFont,
      headingFontFamily: headingFont,
      h1Size,
      h2Size,
      h3Size,
      bodySize,
      smallSize,
      fontSize: bodySize,
      h1Pt: h1Size,
      h2Pt: h2Size,
      h3Pt: h3Size,
      smallPt: smallSize,
      lineHeight,
      headingScale,
      headingCase: base.typography.headingCase,
      headingLetterSpacing: base.typography.headingLetterSpacing,
      boldHeadings: design?.boldHeadings ?? base.typography.boldHeadings,
      italicHeadings: design?.italicHeadings ?? base.typography.italicHeadings,
      underlineHeadings: design?.underlineHeadings ?? base.typography.underlineHeadings,
    },
    spacing: {
      marginMm: fallbackMarginMm,
      marginsMm,
      pageMarginTop,
      pageMarginRight,
      pageMarginBottom,
      pageMarginLeft,
      sectionGap,
      itemGap: base.spacing.itemGap,
      bulletIndent,
      headerPadding: base.spacing.headerPadding,
      pageMarginTopPt: pageMarginTop,
      pageMarginRightPt: pageMarginRight,
      pageMarginBottomPt: pageMarginBottom,
      pageMarginLeftPt: pageMarginLeft,
      sectionGapPt: sectionGap,
      itemGapPt: base.spacing.itemGap,
      bulletIndentPt: bulletIndent,
      headerPaddingPt: base.spacing.headerPadding,
    },
    header: {
      ...base.header,
      showPhoto: design?.showPhoto ?? base.header.showPhoto,
    },
    sections: {
      titleStyle: design?.headingStyle || base.sections.titleStyle,
      dividerStyle: design?.dividerStyle || base.sections.dividerStyle,
      bulletStyle: design?.bulletStyle || base.sections.bulletStyle,
      sectionTitleCase: base.sections.sectionTitleCase,
    },
    layout: {
      ...base.layout,
      type: layoutType,
      columns,
    },
  };
}
