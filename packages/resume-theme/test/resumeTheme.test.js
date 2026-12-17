import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FONT_STACKS,
  SECTION_ICONS,
  normalizeDesign,
  normalizeResume,
  normalizeSectionIcon,
  renderSectionIconSvg,
} from '../normalize.js';
import { MM_TO_PT, resolveResumeTheme } from '../resolve.js';

describe('normalizeDesign', () => {
  it('clamps numeric values, normalizes hex colors, maps fonts and template aliases', () => {
    const d = normalizeDesign({
      template: 'modern',
      fontSize: 40,
      lineHeight: 0.5,
      headingScale: 3.0,
      bulletIndent: -5,
      sectionSpacing: 100,
      margins: { top: 2, right: 50, bottom: 15, left: 20 },
      accentColor: '#ABC',
      headingFont: 'georgia',
      bodyFont: 'inter',
    });

    assert.equal(d.template, 'modern-gradient');
    assert.equal(d.fontSize, 14);
    assert.equal(d.lineHeight, 1.1);
    assert.equal(d.headingScale, 1.5);
    assert.equal(d.bulletIndent, 0);
    assert.equal(d.sectionSpacing, 32);
    assert.deepEqual(d.margins, { top: 6, right: 35, bottom: 15, left: 20 });
    assert.equal(d.accentColor, '#aabbcc');
    assert.equal(d.headingFont, FONT_STACKS.georgia);
    assert.equal(d.bodyFont, FONT_STACKS.inter);
  });
});

describe('normalizeResume', () => {
  it('requires fullName and normalizes personal|basics, title|headline, school|institution, bullets|highlights', () => {
    assert.throws(() => normalizeResume({}), /fullName is required/);

    const r = normalizeResume({
      personal: { fullName: '  Jane Doe  ', headline: 'Staff Engineer' },
      experience: [
        { role: 'Lead', company: 'Acme', highlights: ['Built X', '', '   '] },
        { role: '', company: '' },
      ],
      education: [{ institution: 'MIT', degree: 'B.S.' }],
      awards: [{ title: 'Best Paper', issuer: 'IEEE', date: '2024' }],
      volunteer: [{ role: 'Mentor', organization: 'CodeOrg' }],
      customSections: [{ title: 'Patents', items: [{ title: 'US123' }] }],
      sectionOrder: ['summary', 'experience'],
      hiddenSections: ['awards'],
    });

    assert.equal(r.basics.fullName, 'Jane Doe');
    assert.equal(r.basics.title, 'Staff Engineer');
    assert.equal(r.experience.length, 1);
    assert.deepEqual(r.experience[0].bullets, ['Built X']);
    assert.equal(r.education[0].school, 'MIT');
    assert.equal(r.awards.length, 1);
    assert.equal(r.volunteer.length, 1);
    assert.equal(r.customSections.length, 1);
    assert.deepEqual(r.sectionOrder, ['summary', 'experience']);
    assert.deepEqual(r.hiddenSections, ['awards']);
  });
});

describe('SECTION_ICONS & inline SVG', () => {
  it('maps all required sections and renders inline SVG without external fonts', () => {
    assert.equal(SECTION_ICONS.summary, 'FileText');
    assert.equal(SECTION_ICONS.experience, 'Briefcase');
    assert.equal(SECTION_ICONS.education, 'GraduationCap');
    assert.equal(SECTION_ICONS.skills, 'Sparkles');
    assert.equal(SECTION_ICONS.projects, 'FolderKanban');
    assert.equal(SECTION_ICONS.certifications, 'BadgeCheck');
    assert.equal(SECTION_ICONS.languages, 'Languages');
    assert.equal(SECTION_ICONS.awards, 'Trophy');
    assert.equal(SECTION_ICONS.volunteer, 'HeartHandshake');
    assert.equal(SECTION_ICONS.custom, 'Layers');

    assert.equal(normalizeSectionIcon('experience'), 'Briefcase');
    const svg = renderSectionIconSvg('experience', '#2563eb', 16);
    assert.ok(svg.startsWith('<svg '));
    assert.ok(svg.includes('stroke="#2563eb"'));
  });
});

describe('resolveResumeTheme', () => {
  it('merges overrides over template defaults with no undefined values and converts mm to pt', () => {
    const theme = resolveResumeTheme(
      {
        accentColor: '#FF00AA',
        fontSize: 11,
        headingScale: 1.2,
        margins: { top: 20, right: 15, bottom: 20, left: 15 },
        pageSize: 'Letter',
      },
      'classic-serif',
    );

    assert.equal(theme.templateId, 'classic');
    assert.equal(theme.colors.accent, '#ff00aa');
    assert.equal(theme.typography.h1Size, Number((11 * 1.2 * 2.2).toFixed(2)));
    assert.equal(theme.spacing.marginTop, Number((20 * MM_TO_PT).toFixed(2)));
    assert.equal(theme.page.size, 'Letter');
    assert.equal(theme.page.width, 612);
    assert.equal(theme.page.height, 792);
  });
});
