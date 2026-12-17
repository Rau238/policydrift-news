/**
 * Normalization utilities for resume design tokens, resume data, and section icons.
 */

export const FONT_STACKS = {
  inter: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  roboto: "'Roboto', 'Helvetica Neue', Arial, sans-serif",
  lato: "'Lato', 'Helvetica Neue', Arial, sans-serif",
  'open-sans': "'Open Sans', 'Helvetica Neue', Arial, sans-serif",
  'source-sans': "'Source Sans 3', 'Source Sans Pro', Arial, sans-serif",
  georgia: "'Georgia', 'Times New Roman', serif",
  merriweather: "'Merriweather', 'Georgia', serif",
  playfair: "'Playfair Display', 'Georgia', serif",
  garamond: "'EB Garamond', 'Garamond', 'Georgia', serif",
  mono: "'JetBrains Mono', 'Fira Code', monospace",
  system: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
};

export const TEMPLATE_ALIASES = {
  modern: 'modern-gradient',
  'modern-gradient': 'modern-gradient',
  gradient: 'modern-gradient',
  classic: 'classic',
  'classic-serif': 'classic',
  traditional: 'classic',
  minimal: 'minimal',
  minimalist: 'minimal',
  clean: 'minimal',
  executive: 'executive',
  'executive-dark': 'executive',
  sidebar: 'sidebar-left',
  'sidebar-left': 'sidebar-left',
  'two-column': 'sidebar-left',
  creative: 'creative',
  tech: 'tech',
  compact: 'compact',
};

export const SECTION_ICONS = {
  summary: 'FileText',
  experience: 'Briefcase',
  education: 'GraduationCap',
  skills: 'Sparkles',
  projects: 'FolderKanban',
  certifications: 'BadgeCheck',
  languages: 'Languages',
  awards: 'Trophy',
  volunteer: 'HeartHandshake',
  custom: 'Layers',
};

const ICON_SVG_PATHS = {
  FileText:
    '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/>',
  Briefcase:
    '<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  GraduationCap:
    '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  Sparkles:
    '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
  FolderKanban:
    '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/><path d="M8 10v4"/><path d="M12 10v2"/><path d="M16 10v6"/>',
  BadgeCheck:
    '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
  Languages:
    '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
  Trophy:
    '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  HeartHandshake:
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08v0c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66"/>',
  Layers:
    '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
};

const HEX_RE = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/**
 * Clamp a numeric value within [min, max], returning fallback if not finite.
 */
export function clampNumber(value, min, max, fallback) {
  if (value === null || value === undefined || value === '') return fallback;
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

/**
 * Normalize a hex color string to 6-digit lowercase (#rrggbb), or null if invalid.
 */
export function normalizeHexColor(value) {
  if (typeof value !== 'string') return null;
  const match = value.trim().match(HEX_RE);
  if (!match) return null;
  let hex = match[1].toLowerCase();
  if (hex.length === 3) {
    hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  }
  return `#${hex}`;
}

/**
 * Map a font key or CSS font stack to a canonical font stack string.
 */
export function normalizeFontStack(value, fallbackKey = 'inter') {
  if (typeof value === 'string' && value.trim()) {
    const key = value.trim().toLowerCase();
    if (FONT_STACKS[key]) return FONT_STACKS[key];
    // Allow explicit font-family strings containing comma or quotes
    if (value.includes(',') || value.includes("'")) return value.trim();
  }
  return FONT_STACKS[fallbackKey] || FONT_STACKS.inter;
}

/**
 * Map an alias template id to its canonical template id.
 */
export function normalizeTemplateId(value, fallback = 'modern-gradient') {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  const key = value.trim().toLowerCase();
  return TEMPLATE_ALIASES[key] || key;
}

/**
 * Normalize a section key or icon name to a canonical SECTION_ICONS name.
 */
export function normalizeSectionIcon(sectionOrIcon) {
  if (typeof sectionOrIcon !== 'string' || !sectionOrIcon.trim()) {
    return SECTION_ICONS.custom;
  }
  const trimmed = sectionOrIcon.trim();
  if (ICON_SVG_PATHS[trimmed]) return trimmed;
  const lower = trimmed.toLowerCase();
  return SECTION_ICONS[lower] || SECTION_ICONS.custom;
}

/**
 * Render an inline SVG string for a section icon (no external icon fonts in PDF).
 */
export function renderSectionIconSvg(sectionOrIcon, color = 'currentColor', size = 14) {
  const iconName = normalizeSectionIcon(sectionOrIcon);
  const paths = ICON_SVG_PATHS[iconName] || ICON_SVG_PATHS.Layers;
  const safeSize = clampNumber(size, 8, 48, 14);
  const safeColor = normalizeHexColor(color) || (typeof color === 'string' ? color : 'currentColor');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${safeSize}" height="${safeSize}" viewBox="0 0 24 24" fill="none" stroke="${safeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

/**
 * Normalize raw design tokens with clamping, hex normalization, font mapping, and defaults.
 */
export function normalizeDesign(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const rawMargins = src.margins && typeof src.margins === 'object' ? src.margins : {};

  const marginDefault = clampNumber(src.marginMm ?? src.margin, 6, 35, 15);

  return {
    template: normalizeTemplateId(src.template ?? src.templateId, 'modern-gradient'),
    pageSize: src.pageSize === 'Letter' ? 'Letter' : 'A4',
    fontSize: clampNumber(src.fontSize, 8, 14, 10),
    lineHeight: clampNumber(src.lineHeight, 1.1, 2.0, 1.4),
    headingScale: clampNumber(src.headingScale, 0.8, 1.5, 1.0),
    bulletIndent: clampNumber(src.bulletIndent, 0, 30, 12),
    sectionSpacing: clampNumber(src.sectionSpacing ?? src.sectionGap, 4, 32, 14),
    itemGap: clampNumber(src.itemGap, 2, 24, 8),
    margins: {
      top: clampNumber(rawMargins.top ?? src.marginTop, 6, 35, marginDefault),
      right: clampNumber(rawMargins.right ?? src.marginRight, 6, 35, marginDefault),
      bottom: clampNumber(rawMargins.bottom ?? src.marginBottom, 6, 35, marginDefault),
      left: clampNumber(rawMargins.left ?? src.marginLeft, 6, 35, marginDefault),
    },
    headingFont: src.headingFont ? normalizeFontStack(src.headingFont) : null,
    bodyFont: src.bodyFont ? normalizeFontStack(src.bodyFont) : null,
    accentColor: normalizeHexColor(src.accentColor ?? src.accent),
    accent2Color: normalizeHexColor(src.accent2Color ?? src.accent2 ?? src.secondaryColor),
    headingColor: normalizeHexColor(src.headingColor),
    bodyColor: normalizeHexColor(src.bodyColor),
    mutedColor: normalizeHexColor(src.mutedColor),
    borderColor: normalizeHexColor(src.borderColor),
    backgroundColor: normalizeHexColor(src.backgroundColor ?? src.background),
    sidebarBg: normalizeHexColor(src.sidebarBg),
    sidebarText: normalizeHexColor(src.sidebarText),
    headerBg: normalizeHexColor(src.headerBg),
    headerText: normalizeHexColor(src.headerText),
    badgeBg: normalizeHexColor(src.badgeBg),
    badgeText: normalizeHexColor(src.badgeText),
    cardBg: normalizeHexColor(src.cardBg),
    showPhoto: typeof src.showPhoto === 'boolean' ? src.showPhoto : null,
    showIcons: typeof src.showIcons === 'boolean' ? src.showIcons : null,
    headerAlignment: ['left', 'center', 'right'].includes(src.headerAlignment)
      ? src.headerAlignment
      : null,
    skillStyle: ['pills', 'bars', 'list', 'grid', 'tags'].includes(src.skillStyle)
      ? src.skillStyle
      : null,
  };
}

function capString(val, maxLen = 500) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function coerceArray(val, maxItems = 50) {
  if (!Array.isArray(val)) return [];
  return val.slice(0, maxItems);
}

function normalizeBullets(item) {
  const raw = item?.bullets ?? item?.highlights;
  return coerceArray(raw, 30)
    .map((b) => capString(typeof b === 'string' ? b : String(b ?? ''), 500))
    .filter(Boolean);
}

/**
 * Normalize raw resume payload:
 * - accepts personal|basics, title|headline, school|institution, bullets|highlights
 * - coerces arrays, drops empty items, caps lengths, requires fullName
 * - preserves awards, volunteer, customSections, sectionOrder, hiddenSections
 */
export function normalizeResume(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Resume payload must be an object');
  }

  const person = raw.basics && typeof raw.basics === 'object'
    ? raw.basics
    : raw.personal && typeof raw.personal === 'object'
      ? raw.personal
      : {};

  const fullName = capString(person.fullName ?? person.name ?? raw.fullName, 120);
  if (!fullName) {
    throw new Error('fullName is required');
  }

  const basics = {
    fullName,
    title: capString(person.title ?? person.headline ?? raw.title ?? raw.headline, 160),
    email: capString(person.email, 160),
    phone: capString(person.phone, 60),
    location: capString(person.location, 160),
    website: capString(person.website ?? person.url, 300),
    linkedin: capString(person.linkedin, 300),
    github: capString(person.github, 300),
    photo: capString(person.photo ?? person.avatar, 2000),
  };

  const summary = capString(raw.summary ?? person.summary, 3000);

  const experience = coerceArray(raw.experience, 30)
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      role: capString(item.role ?? item.title ?? item.position, 160),
      company: capString(item.company ?? item.organization, 160),
      location: capString(item.location, 120),
      startDate: capString(item.startDate, 40),
      endDate: capString(item.endDate, 40),
      current: Boolean(item.current),
      summary: capString(item.summary ?? item.description, 1500),
      bullets: normalizeBullets(item),
    }))
    .filter((item) => item.role || item.company || item.bullets.length > 0);

  const education = coerceArray(raw.education, 20)
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      school: capString(item.school ?? item.institution, 160),
      degree: capString(item.degree ?? item.studyType, 160),
      field: capString(item.field ?? item.area, 160),
      location: capString(item.location, 120),
      startDate: capString(item.startDate, 40),
      endDate: capString(item.endDate, 40),
      gpa: capString(item.gpa, 20),
      bullets: normalizeBullets(item),
    }))
    .filter((item) => item.school || item.degree);

  const skills = coerceArray(raw.skills, 60)
    .map((s) => {
      if (typeof s === 'string') {
        const name = capString(s, 80);
        return name ? { name, level: null, category: '' } : null;
      }
      if (s && typeof s === 'object') {
        const name = capString(s.name ?? s.label, 80);
        if (!name) return null;
        return {
          name,
          level: s.level !== undefined && s.level !== null ? clampNumber(s.level, 0, 100, 80) : null,
          category: capString(s.category, 60),
        };
      }
      return null;
    })
    .filter(Boolean);

  const projects = coerceArray(raw.projects, 25)
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      name: capString(item.name ?? item.title, 160),
      url: capString(item.url ?? item.link, 300),
      description: capString(item.description ?? item.summary, 1000),
      bullets: normalizeBullets(item),
    }))
    .filter((item) => item.name || item.description);

  const certifications = coerceArray(raw.certifications, 25)
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      name: capString(item.name ?? item.title, 160),
      issuer: capString(item.issuer ?? item.organization, 160),
      date: capString(item.date, 40),
    }))
    .filter((item) => item.name);

  const languages = coerceArray(raw.languages, 20)
    .map((item) => {
      if (typeof item === 'string') {
        const name = capString(item, 60);
        return name ? { name, proficiency: '' } : null;
      }
      if (item && typeof item === 'object') {
        const name = capString(item.name ?? item.language, 60);
        if (!name) return null;
        return { name, proficiency: capString(item.proficiency ?? item.level, 60) };
      }
      return null;
    })
    .filter(Boolean);

  const awards = coerceArray(raw.awards, 20)
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      title: capString(item.title ?? item.name, 160),
      issuer: capString(item.issuer ?? item.awarder, 160),
      date: capString(item.date, 40),
      summary: capString(item.summary ?? item.description, 500),
    }))
    .filter((item) => item.title);

  const volunteer = coerceArray(raw.volunteer, 20)
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      role: capString(item.role ?? item.title ?? item.position, 160),
      organization: capString(item.organization ?? item.company, 160),
      startDate: capString(item.startDate, 40),
      endDate: capString(item.endDate, 40),
      bullets: normalizeBullets(item),
    }))
    .filter((item) => item.role || item.organization);

  const customSections = coerceArray(raw.customSections, 15)
    .filter((sec) => sec && typeof sec === 'object')
    .map((sec) => ({
      id: capString(sec.id, 60),
      title: capString(sec.title ?? sec.name, 120),
      items: coerceArray(sec.items, 30)
        .filter((it) => it && typeof it === 'object')
        .map((it) => ({
          title: capString(it.title ?? it.name, 160),
          subtitle: capString(it.subtitle, 160),
          date: capString(it.date, 40),
          description: capString(it.description ?? it.summary, 1000),
          bullets: normalizeBullets(it),
        }))
        .filter((it) => it.title || it.description || it.bullets.length > 0),
    }))
    .filter((sec) => sec.title);

  const sectionOrder = coerceArray(raw.sectionOrder, 30)
    .map((s) => capString(String(s ?? ''), 60))
    .filter(Boolean);

  const hiddenSections = coerceArray(raw.hiddenSections, 30)
    .map((s) => capString(String(s ?? ''), 60))
    .filter(Boolean);

  return {
    basics,
    summary,
    experience,
    education,
    skills,
    projects,
    certifications,
    languages,
    awards,
    volunteer,
    customSections,
    sectionOrder,
    hiddenSections,
  };
}
