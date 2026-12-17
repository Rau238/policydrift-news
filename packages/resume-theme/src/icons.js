/**
 * Section icon map (Lucide icon names) for resume templates that display section icons.
 */

export const SECTION_ICONS = {
  summary: 'FileText',
  experience: 'Briefcase',
  education: 'GraduationCap',
  projects: 'FolderKanban',
  skills: 'Wrench',
  certifications: 'Award',
  languages: 'Languages',
  awards: 'Trophy',
  publications: 'BookOpen',
  volunteer: 'HeartHandshake',
  interests: 'Sparkles',
};

export function getSectionIcon(sectionKey) {
  return SECTION_ICONS[sectionKey] || 'Circle';
}
