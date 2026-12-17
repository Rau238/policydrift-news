const MAX_NAME = 200;
const MAX_URL = 500;
const MAX_TEXT = 5000;
const MAX_ARRAY = 50;
const MAX_BULLETS = 30;

function str(val, maxLen = MAX_NAME, fallback = '') {
  if (val === null || val === undefined) return fallback;
  const s = String(val).trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function bool(val, fallback = false) {
  return typeof val === 'boolean' ? val : fallback;
}

function num(val, fallback, min = -Infinity, max = Infinity) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function strArray(val, maxItems = MAX_ARRAY, maxItemLen = MAX_TEXT) {
  if (!Array.isArray(val)) return [];
  return val
    .slice(0, maxItems)
    .map((item) => str(item, maxItemLen, ''))
    .filter(Boolean);
}

function objArray(val, mapper, maxItems = MAX_ARRAY) {
  if (!Array.isArray(val)) return [];
  return val.slice(0, maxItems).map((item) => mapper(item && typeof item === 'object' ? item : {}));
}

/**
 * Validate and normalize the resume + design POST body for PDF export.
 * Returns { valid, errors, value }.
 */
export function validateResumePayload(body) {
  const errors = [];
  const root = body && typeof body === 'object' ? body : {};
  const rawResume = root.resume && typeof root.resume === 'object' ? root.resume : {};
  const rawPersonal =
    rawResume.personal && typeof rawResume.personal === 'object' ? rawResume.personal : {};
  const rawDesign = root.design && typeof root.design === 'object' ? root.design : {};
  const rawMargins =
    rawDesign.margins && typeof rawDesign.margins === 'object' ? rawDesign.margins : {};

  const fullName = str(rawPersonal.fullName, MAX_NAME, '');
  if (!fullName) {
    errors.push('resume.personal.fullName is required and must be non-empty');
  }

  const pageSize = rawDesign.pageSize === 'Letter' ? 'Letter' : 'A4';

  const value = {
    resume: {
      personal: {
        fullName,
        title: str(rawPersonal.title, MAX_NAME),
        email: str(rawPersonal.email, MAX_NAME),
        phone: str(rawPersonal.phone, 60),
        location: str(rawPersonal.location, MAX_NAME),
        website: str(rawPersonal.website, MAX_URL),
        linkedin: str(rawPersonal.linkedin, MAX_URL),
        github: str(rawPersonal.github, MAX_URL),
        photo: str(rawPersonal.photo, MAX_URL),
      },
      summary: str(rawResume.summary, MAX_TEXT),
      experience: objArray(rawResume.experience, (e) => ({
        id: str(e.id, 100),
        company: str(e.company, MAX_NAME),
        role: str(e.role, MAX_NAME),
        location: str(e.location, MAX_NAME),
        startDate: str(e.startDate, 60),
        endDate: str(e.endDate, 60),
        current: bool(e.current, false),
        bullets: strArray(e.bullets, MAX_BULLETS, MAX_TEXT),
      })),
      education: objArray(rawResume.education, (e) => ({
        id: str(e.id, 100),
        school: str(e.school, MAX_NAME),
        degree: str(e.degree, MAX_NAME),
        field: str(e.field, MAX_NAME),
        location: str(e.location, MAX_NAME),
        startDate: str(e.startDate, 60),
        endDate: str(e.endDate, 60),
        gpa: str(e.gpa, 40),
        highlights: strArray(e.highlights, MAX_BULLETS, MAX_TEXT),
      })),
      skills: objArray(rawResume.skills, (s) => ({
        id: str(s.id, 100),
        name: str(s.name, MAX_NAME),
        level: str(s.level, 60),
      })),
      projects: objArray(rawResume.projects, (p) => ({
        id: str(p.id, 100),
        name: str(p.name, MAX_NAME),
        role: str(p.role, MAX_NAME),
        url: str(p.url, MAX_URL),
        description: str(p.description, MAX_TEXT),
        bullets: strArray(p.bullets, MAX_BULLETS, MAX_TEXT),
      })),
      certifications: objArray(rawResume.certifications, (c) => ({
        id: str(c.id, 100),
        name: str(c.name, MAX_NAME),
        issuer: str(c.issuer, MAX_NAME),
        date: str(c.date, 60),
        url: str(c.url, MAX_URL),
      })),
      languages: objArray(rawResume.languages, (l) => ({
        id: str(l.id, 100),
        name: str(l.name, MAX_NAME),
        proficiency: str(l.proficiency, 80),
      })),
      awards: objArray(rawResume.awards, (a) => ({
        id: str(a.id, 100),
        title: str(a.title, MAX_NAME),
        issuer: str(a.issuer, MAX_NAME),
        date: str(a.date, 60),
        description: str(a.description, MAX_TEXT),
      })),
      volunteer: objArray(rawResume.volunteer, (v) => ({
        id: str(v.id, 100),
        role: str(v.role, MAX_NAME),
        org: str(v.org, MAX_NAME),
        startDate: str(v.startDate, 60),
        endDate: str(v.endDate, 60),
        description: str(v.description, MAX_TEXT),
      })),
      customSections: objArray(
        rawResume.customSections,
        (cs) => ({
          id: str(cs.id, 100),
          title: str(cs.title, MAX_NAME),
          items: objArray(cs.items, (it) => ({
            id: str(it.id, 100),
            heading: str(it.heading, MAX_NAME),
            subheading: str(it.subheading, MAX_NAME),
            date: str(it.date, 60),
            bullets: strArray(it.bullets, MAX_BULLETS, MAX_TEXT),
          })),
        }),
        20
      ),
      sectionOrder: strArray(rawResume.sectionOrder, MAX_ARRAY, 100),
      hiddenSections: strArray(rawResume.hiddenSections, MAX_ARRAY, 100),
    },
    design: {
      templateId: str(rawDesign.templateId, 80, 'classic'),
      accentColor: str(rawDesign.accentColor, 40, '#0f172a'),
      secondaryColor: str(rawDesign.secondaryColor, 40, '#334155'),
      textColor: str(rawDesign.textColor, 40, '#0f172a'),
      bodyColor: str(rawDesign.bodyColor, 40, '#334155'),
      fontFamily: str(rawDesign.fontFamily, 100, 'Inter, sans-serif'),
      fontSize: num(rawDesign.fontSize, 10.5, 6, 24),
      lineHeight: num(rawDesign.lineHeight, 1.45, 1, 3),
      headingScale: num(rawDesign.headingScale, 1.15, 0.8, 2.5),
      headingStyle: str(rawDesign.headingStyle, 40, 'uppercase'),
      bulletStyle: str(rawDesign.bulletStyle, 40, 'disc'),
      bulletIndent: num(rawDesign.bulletIndent, 16, 0, 64),
      margins: {
        top: num(rawMargins.top, 16, 0, 60),
        right: num(rawMargins.right, 14, 0, 60),
        bottom: num(rawMargins.bottom, 16, 0, 60),
        left: num(rawMargins.left, 14, 0, 60),
      },
      sectionSpacing: num(rawDesign.sectionSpacing, 12, 0, 48),
      pageSize,
      showPhoto: bool(rawDesign.showPhoto, false),
      boldHeadings: bool(rawDesign.boldHeadings, true),
      italicHeadings: bool(rawDesign.italicHeadings, false),
      underlineHeadings: bool(rawDesign.underlineHeadings, false),
      dividerStyle: str(rawDesign.dividerStyle, 40, 'solid'),
      columns: num(rawDesign.columns, 1, 1, 2),
    },
  };

  return {
    valid: errors.length === 0,
    errors,
    value,
  };
}

export function validateResumeMiddleware(req, res, next) {
  const { valid, errors, value } = validateResumePayload(req.body);
  if (!valid) {
    return res.status(400).json({ error: errors[0], errors });
  }
  req.validatedBody = value;
  return next();
}
