/**
 * Resume theme resolver: merges normalized design overrides over template defaults
 * for every theme category and asserts no undefined values exist.
 */

import {
  FONT_STACKS,
  normalizeDesign,
  normalizeTemplateId,
} from './normalize.js';

export const RESUME_THEME_VERSION = '1.0.0';
export const MM_TO_PT = 2.83465;

export const PAGE_SIZES = {
  A4: {
    size: 'A4',
    width: 595.28,
    height: 841.89,
    widthMm: 210,
    heightMm: 297,
  },
  Letter: {
    size: 'Letter',
    width: 612,
    height: 792,
    widthMm: 215.9,
    heightMm: 279.4,
  },
};

function mmToPt(mm) {
  return Number((mm * MM_TO_PT).toFixed(2));
}

function computeTypographySizes(fontSize, headingScale) {
  return {
    fontSize,
    headingScale,
    h1Size: Number((fontSize * headingScale * 2.2).toFixed(2)),
    h2Size: Number((fontSize * headingScale * 1.35).toFixed(2)),
    h3Size: Number((fontSize * headingScale * 1.1).toFixed(2)),
    bodySize: fontSize,
    smallSize: Number((fontSize * 0.88).toFixed(2)),
  };
}

function createTemplate(id, name, overrides = {}) {
  const base = {
    id,
    name,
    colors: {
      accent: '#2563eb',
      accent2: '#4f46e5',
      heading: '#0f172a',
      body: '#1e293b',
      muted: '#64748b',
      border: '#e2e8f0',
      sidebarBg: '#f8fafc',
      sidebarText: '#0f172a',
      sidebarMuted: '#64748b',
      headerBg: '#ffffff',
      headerText: '#0f172a',
      headerMuted: '#475569',
      badgeBg: '#eff6ff',
      badgeText: '#1d4ed8',
      background: '#ffffff',
      cardBg: '#f8fafc',
    },
    typography: {
      headingFont: FONT_STACKS.inter,
      bodyFont: FONT_STACKS.inter,
      fontSize: 10,
      headingScale: 1.0,
      lineHeight: 1.45,
      headingCase: 'uppercase',
      nameCase: 'none',
      letterSpacing: 0.6,
      bodyLetterSpacing: 0,
    },
    spacing: {
      marginTopMm: 15,
      marginRightMm: 15,
      marginBottomMm: 15,
      marginLeftMm: 15,
      sectionGap: 14,
      itemGap: 8,
      bulletIndent: 12,
      headerPadding: 14,
      sidebarPadding: 14,
      cardPadding: 10,
    },
    header: {
      style: 'banner',
      photo: false,
      alignment: 'left',
      contactLayout: 'inline',
      accentBar: true,
      divider: false,
    },
    sections: {
      titleStyle: 'underline',
      titleIcon: true,
      iconColor: '#2563eb',
      dividerStyle: 'solid',
      bulletStyle: 'disc',
      bulletColor: '#2563eb',
      dateStyle: 'right',
    },
    skills: {
      style: 'pills',
      pillBg: '#eff6ff',
      pillText: '#1d4ed8',
      pillBorder: '#bfdbfe',
      barBg: '#e2e8f0',
      barFill: '#2563eb',
    },
    layout: {
      type: 'single-column',
      sidebarWidth: 0,
      columns: 1,
    },
  };

  return {
    id,
    name,
    colors: { ...base.colors, ...(overrides.colors || {}) },
    typography: { ...base.typography, ...(overrides.typography || {}) },
    spacing: { ...base.spacing, ...(overrides.spacing || {}) },
    header: { ...base.header, ...(overrides.header || {}) },
    sections: { ...base.sections, ...(overrides.sections || {}) },
    skills: { ...base.skills, ...(overrides.skills || {}) },
    layout: { ...base.layout, ...(overrides.layout || {}) },
  };
}

export const TEMPLATE_REGISTRY = {
  'modern-gradient': createTemplate('modern-gradient', 'Modern Gradient', {
    colors: {
      accent: '#2563eb',
      accent2: '#7c3aed',
      headerBg: '#1e3a8a',
      headerText: '#ffffff',
      headerMuted: '#dbeafe',
    },
    header: { style: 'gradient', photo: true, alignment: 'left', contactLayout: 'inline', accentBar: true, divider: false },
  }),
  classic: createTemplate('classic', 'Classic', {
    colors: {
      accent: '#1f2937',
      accent2: '#374151',
      heading: '#111827',
      body: '#1f2937',
      badgeBg: '#f3f4f6',
      badgeText: '#1f2937',
    },
    typography: {
      headingFont: FONT_STACKS.georgia,
      bodyFont: FONT_STACKS.georgia,
      headingCase: 'uppercase',
      letterSpacing: 0.8,
    },
    header: { style: 'centered', photo: false, alignment: 'center', contactLayout: 'inline', accentBar: false, divider: true },
    sections: { titleStyle: 'border-bottom', titleIcon: false, iconColor: '#1f2937', dividerStyle: 'solid', bulletStyle: 'disc', bulletColor: '#1f2937', dateStyle: 'right' },
    skills: { style: 'list', pillBg: '#f3f4f6', pillText: '#1f2937', pillBorder: '#d1d5db', barBg: '#e5e7eb', barFill: '#1f2937' },
  }),
  minimal: createTemplate('minimal', 'Minimal', {
    colors: {
      accent: '#0f172a',
      accent2: '#475569',
      badgeBg: '#f1f5f9',
      badgeText: '#0f172a',
    },
    header: { style: 'clean', photo: false, alignment: 'left', contactLayout: 'inline', accentBar: false, divider: true },
    sections: { titleStyle: 'clean', titleIcon: false, iconColor: '#0f172a', dividerStyle: 'none', bulletStyle: 'dash', bulletColor: '#64748b', dateStyle: 'right' },
  }),
  executive: createTemplate('executive', 'Executive', {
    colors: {
      accent: '#0f172a',
      accent2: '#b45309',
      headerBg: '#0f172a',
      headerText: '#ffffff',
      headerMuted: '#cbd5e1',
      badgeBg: '#fef3c7',
      badgeText: '#92400e',
    },
    typography: {
      headingFont: FONT_STACKS.merriweather,
      bodyFont: FONT_STACKS.inter,
    },
    header: { style: 'dark-banner', photo: true, alignment: 'left', contactLayout: 'grid', accentBar: true, divider: false },
  }),
  'sidebar-left': createTemplate('sidebar-left', 'Sidebar Left', {
    colors: {
      accent: '#0d9488',
      accent2: '#0f766e',
      sidebarBg: '#0f172a',
      sidebarText: '#f8fafc',
      sidebarMuted: '#94a3b8',
      badgeBg: '#ccfbf1',
      badgeText: '#115e59',
    },
    layout: { type: 'two-column', sidebarWidth: 185, columns: 2 },
    skills: { style: 'bars', pillBg: '#ccfbf1', pillText: '#115e59', pillBorder: '#99f6e4', barBg: '#334155', barFill: '#14b8a6' },
  }),
  creative: createTemplate('creative', 'Creative', {
    colors: {
      accent: '#db2777',
      accent2: '#9333ea',
      badgeBg: '#fdf2f8',
      badgeText: '#be185d',
    },
    header: { style: 'accent-left', photo: true, alignment: 'left', contactLayout: 'inline', accentBar: true, divider: false },
  }),
  tech: createTemplate('tech', 'Tech', {
    colors: {
      accent: '#059669',
      accent2: '#0284c7',
      badgeBg: '#ecfdf5',
      badgeText: '#047857',
    },
    typography: {
      headingFont: FONT_STACKS.mono,
      bodyFont: FONT_STACKS.inter,
      letterSpacing: 0.4,
    },
  }),
  compact: createTemplate('compact', 'Compact', {
    typography: {
      fontSize: 9.2,
      lineHeight: 1.32,
    },
    spacing: {
      marginTopMm: 10,
      marginRightMm: 10,
      marginBottomMm: 10,
      marginLeftMm: 10,
      sectionGap: 10,
      itemGap: 5,
      bulletIndent: 10,
      headerPadding: 10,
      sidebarPadding: 10,
      cardPadding: 8,
    },
  }),
};

const REQUIRED_THEME_KEYS = [
  'templateId',
  'colors',
  'typography',
  'spacing',
  'header',
  'sections',
  'skills',
  'layout',
  'page',
];

function assertNoUndefined(obj, path = 'theme') {
  if (obj === undefined) {
    throw new Error(`Resolved theme has undefined value at ${path}`);
  }
  if (obj !== null && typeof obj === 'object') {
    for (const [key, val] of Object.entries(obj)) {
      assertNoUndefined(val, `${path}.${key}`);
    }
  }
}

/**
 * Resolve a complete, pt/CSS-ready resume theme object with no undefined values.
 */
export function resolveResumeTheme(design = {}, templateId) {
  const normalized = normalizeDesign(design);
  const resolvedId = templateId ? normalizeTemplateId(templateId) : normalized.template;
  const template = TEMPLATE_REGISTRY[resolvedId] || TEMPLATE_REGISTRY['modern-gradient'];

  const accent = normalized.accentColor ?? template.colors.accent;
  const accent2 = normalized.accent2Color ?? template.colors.accent2;

  const colors = {
    accent,
    accent2,
    heading: normalized.headingColor ?? template.colors.heading,
    body: normalized.bodyColor ?? template.colors.body,
    muted: normalized.mutedColor ?? template.colors.muted,
    border: normalized.borderColor ?? template.colors.border,
    sidebarBg: normalized.sidebarBg ?? template.colors.sidebarBg,
    sidebarText: normalized.sidebarText ?? template.colors.sidebarText,
    sidebarMuted: template.colors.sidebarMuted,
    headerBg: normalized.headerBg ?? template.colors.headerBg,
    headerText: normalized.headerText ?? template.colors.headerText,
    headerMuted: template.colors.headerMuted,
    badgeBg: normalized.badgeBg ?? template.colors.badgeBg,
    badgeText: normalized.badgeText ?? template.colors.badgeText,
    background: normalized.backgroundColor ?? template.colors.background,
    cardBg: normalized.cardBg ?? template.colors.cardBg,
  };

  const fontSize = normalized.fontSize ?? template.typography.fontSize;
  const headingScale = normalized.headingScale ?? template.typography.headingScale;
  const typography = {
    headingFont: normalized.headingFont ?? template.typography.headingFont,
    bodyFont: normalized.bodyFont ?? template.typography.bodyFont,
    ...computeTypographySizes(fontSize, headingScale),
    lineHeight: normalized.lineHeight ?? template.typography.lineHeight,
    headingCase: template.typography.headingCase,
    nameCase: template.typography.nameCase,
    letterSpacing: template.typography.letterSpacing,
    bodyLetterSpacing: template.typography.bodyLetterSpacing,
  };

  const marginsMm = {
    top: normalized.margins.top ?? template.spacing.marginTopMm,
    right: normalized.margins.right ?? template.spacing.marginRightMm,
    bottom: normalized.margins.bottom ?? template.spacing.marginBottomMm,
    left: normalized.margins.left ?? template.spacing.marginLeftMm,
  };

  const spacing = {
    marginTop: mmToPt(marginsMm.top),
    marginRight: mmToPt(marginsMm.right),
    marginBottom: mmToPt(marginsMm.bottom),
    marginLeft: mmToPt(marginsMm.left),
    marginsMm,
    sectionGap: normalized.sectionSpacing ?? template.spacing.sectionGap,
    itemGap: normalized.itemGap ?? template.spacing.itemGap,
    bulletIndent: normalized.bulletIndent ?? template.spacing.bulletIndent,
    headerPadding: template.spacing.headerPadding,
    sidebarPadding: template.spacing.sidebarPadding,
    cardPadding: template.spacing.cardPadding,
  };

  const header = {
    style: template.header.style,
    photo: normalized.showPhoto ?? template.header.photo,
    alignment: normalized.headerAlignment ?? template.header.alignment,
    contactLayout: template.header.contactLayout,
    accentBar: template.header.accentBar,
    divider: template.header.divider,
  };

  const sections = {
    titleStyle: template.sections.titleStyle,
    titleIcon: normalized.showIcons ?? template.sections.titleIcon,
    iconColor: normalized.accentColor ?? template.sections.iconColor,
    dividerStyle: template.sections.dividerStyle,
    bulletStyle: template.sections.bulletStyle,
    bulletColor: normalized.accentColor ?? template.sections.bulletColor,
    dateStyle: template.sections.dateStyle,
  };

  const skills = {
    style: normalized.skillStyle ?? template.skills.style,
    pillBg: normalized.badgeBg ?? template.skills.pillBg,
    pillText: normalized.badgeText ?? template.skills.pillText,
    pillBorder: template.skills.pillBorder,
    barBg: template.skills.barBg,
    barFill: accent,
  };

  const layout = {
    type: template.layout.type,
    sidebarWidth: template.layout.sidebarWidth,
    columns: template.layout.columns,
  };

  const page = PAGE_SIZES[normalized.pageSize] || PAGE_SIZES.A4;

  const resolved = {
    templateId: template.id,
    colors,
    typography,
    spacing,
    header,
    sections,
    skills,
    layout,
    page,
  };

  for (const key of REQUIRED_THEME_KEYS) {
    if (!(key in resolved) || resolved[key] === undefined) {
      throw new Error(`Missing required theme key: ${key}`);
    }
  }
  assertNoUndefined(resolved);

  return resolved;
}
