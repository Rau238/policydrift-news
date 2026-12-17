/**
 * @newsfree365/resume-theme
 * Single source of truth for resume templates, theme resolution, normalization, icons, and constants.
 */

export {
  RESUME_THEME_VERSION,
  MM_TO_PT,
  PAGE_SIZES,
  PAGE_DIMENSIONS,
  FONT_STACKS,
  CLAMPS,
  TEMPLATE_IDS,
} from './constants.js';

export { TEMPLATE_REGISTRY, TEMPLATE_ALIASES } from './templates.js';
export { resolveResumeTheme } from './resolve.js';
export { SECTION_ICONS, getSectionIcon } from './icons.js';
export { normalizeDesign, normalizeResume } from './normalize.js';
