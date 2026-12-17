import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import pdfRouter from '../modules/pdf-export/index.js';
import { sanitizeResumeHtml } from '../modules/pdf-export/sanitizeHtml.js';
import { sanitizeFilename, printHtml } from '../modules/pdf-export/pdf.service.js';

describe('pdf-export: sanitizeFilename', () => {
  it('sanitizes filename into a safe slug.pdf', () => {
    assert.equal(sanitizeFilename('Jane Doe Resume.pdf'), 'jane-doe-resume.pdf');
    assert.equal(sanitizeFilename('../../etc/passwd'), 'etc-passwd.pdf');
    assert.equal(sanitizeFilename(''), 'resume.pdf');
    assert.equal(sanitizeFilename(undefined), 'resume.pdf');
  });
});

describe('pdf-export: sanitizeResumeHtml', () => {
  it('rejects non-full documents', () => {
    assert.throws(() => sanitizeResumeHtml(''), /non-empty string/);
    assert.throws(() => sanitizeResumeHtml('<div>hello</div>'), /full document/);
  });

  it('strips <script>, on* attributes, javascript: and file:// URLs', () => {
    const dirty = `<!DOCTYPE html>
<html>
<head><style>@page { size: A4; } body { background: url(file:///etc/passwd); }</style></head>
<body>
  <script>alert(1)</script>
  <h1 onclick="steal()">Jane Doe</h1>
  <a href="javascript:alert(1)">Bad Link</a>
  <a href="https://example.com" style="color: blue">Good Link</a>
  <img src="file:///C:/secret.png" alt="bad" />
  <svg viewBox="0 0 24 24" width="16" height="16"><path d="M0 0h24v24H0z" fill="currentColor"/></svg>
</body>
</html>`;
    const clean = sanitizeResumeHtml(dirty);
    assert.ok(!clean.includes('<script'));
    assert.ok(!clean.includes('onclick'));
    assert.ok(!clean.includes('javascript:'));
    assert.ok(!clean.includes('file://'));
    assert.ok(clean.includes('https://example.com'));
    assert.ok(clean.includes('style="color: blue"'));
    assert.ok(clean.includes('<svg'));
    assert.ok(clean.includes('<path'));
    assert.ok(clean.includes('@page { size: A4; }'));
  });

  it('preserves <style> blocks, two-column classes, and inline layout styles', () => {
    const html = `<!DOCTYPE html>
<html>
<head>
<style>
  .resume-page { width: 210mm; min-height: 297mm; padding: 13mm 11mm 20mm 12mm; }
  .cols-two { column-count: 2; column-fill: auto; column-gap: 16pt; }
  .col-main { display: grid; grid-template-columns: 1fr 2fr; gap: 12pt; }
  .col-side { flex: 1; flex-basis: 30%; }
</style>
</head>
<body>
  <div class="resume-page">
    <div class="cols-two" style="display:block; column-count:2; column-fill:auto; column-gap:16pt; width:100%; min-width:0; max-width:210mm; padding:10px; margin:0; border:1px solid #ccc; border-radius:4px; background:#fff; color:#111; font-family:sans-serif; font-size:10pt;">
      <div class="col-main" style="grid-column: 1 / -1;">Main</div>
      <div class="col-side">Side</div>
    </div>
  </div>
</body>
</html>`;
    const clean = sanitizeResumeHtml(html);
    assert.ok(clean.includes('.resume-page'));
    assert.ok(clean.includes('.cols-two'));
    assert.ok(clean.includes('.col-main'));
    assert.ok(clean.includes('.col-side'));
    assert.ok(clean.includes('column-count: 2'));
    assert.ok(clean.includes('grid-template-columns: 1fr 2fr'));
    assert.ok(clean.includes('grid-column: 1 / -1'));
    assert.ok(clean.includes('flex-basis: 30%'));
    assert.ok(clean.includes('border-radius:4px'));
  });

  it('preserves CSS variables and allowlisted Google Fonts <link> while stripping disallowed <link>', () => {
    const html = `<!DOCTYPE html>
<html>
<head>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap">
  <link rel="stylesheet" href="https://evil.example.com/bad.css">
  <style>
    :root { --accent: #0f172a; --sidebar-bg: #f8fafc; }
    .resume-page { width: 210mm; min-height: 297mm; }
    .sidebar-col { background: var(--sidebar-bg); color: var(--accent); }
  </style>
</head>
<body>
  <div class="resume-page">
    <div class="sidebar-col" style="background: var(--sidebar-bg); color: var(--accent);">Sidebar</div>
  </div>
</body>
</html>`;
    const clean = sanitizeResumeHtml(html);
    assert.ok(clean.includes('https://fonts.googleapis.com/css2'));
    assert.ok(!clean.includes('evil.example.com'));
    assert.ok(clean.includes('--accent: #0f172a'));
    assert.ok(clean.includes('var(--sidebar-bg)'));
  });
});

describe('pdf-export: two-column Puppeteer print', () => {
  it('renders a 2-page .cols-two two-column HTML payload to a multi-page PDF', async () => {
    const items = Array.from({ length: 36 }, (_, i) => (
      `<div style="margin-bottom:10pt;padding:6pt;background:#f1f5f9;border-radius:4pt;break-inside:avoid;">
        <strong>Item ${i + 1}</strong>
        <p style="margin:4pt 0 0;">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
      </div>`
    )).join('');

    const html = `<!DOCTYPE html>
<html>
<head>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: sans-serif; font-size: 10pt; }
  .resume-page { width: 210mm; min-height: 297mm; padding: 13mm 11mm 20mm 12mm; }
  .cols-two { column-count: 2; column-fill: auto; column-gap: 16pt; }
</style>
</head>
<body>
  <div class="resume-page">
    <div class="cols-two">${items}</div>
  </div>
</body>
</html>`;

    const { pdfBuffer, pageSize } = await printHtml({
      html,
      pageSize: 'A4',
      filename: 'two-col-test.pdf',
    });

    assert.equal(pageSize, 'A4');
    assert.ok(pdfBuffer.subarray(0, 5).toString('utf8') === '%PDF-');
    const pdfText = pdfBuffer.toString('latin1');
    const pageMatches = pdfText.match(/\/Type\s*\/Page\b/g) || [];
    assert.ok(pageMatches.length >= 2, `Expected at least 2 pages, got ${pageMatches.length}`);
  });

  it('renders Mode B per-page .resume-page grid wrappers cleanly across pages', async () => {
    const html = `<!DOCTYPE html>
<html>
<head>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: sans-serif; font-size: 10pt; }
  .resume-page { width: 210mm; min-height: 297mm; padding: 13mm 11mm 20mm 12mm; }
  .resume-page:not(:last-child) { break-after: page; }
  .grid-two { display: grid; grid-template-columns: 1fr 2fr; gap: 16pt; }
</style>
</head>
<body>
  <div class="resume-page">
    <div class="grid-two">
      <div class="col-side" style="background:#e2e8f0;padding:8pt;border-radius:4pt;">Page 1 Side</div>
      <div class="col-main">Page 1 Main</div>
    </div>
  </div>
  <div class="resume-page">
    <div class="grid-two">
      <div class="col-side" style="background:#e2e8f0;padding:8pt;border-radius:4pt;">Page 2 Side</div>
      <div class="col-main">Page 2 Main</div>
    </div>
  </div>
</body>
</html>`;

    const { pdfBuffer } = await printHtml({
      html,
      pageSize: 'A4',
      filename: 'mode-b-grid.pdf',
    });

    assert.ok(pdfBuffer.subarray(0, 5).toString('utf8') === '%PDF-');
    const pdfText = pdfBuffer.toString('latin1');
    const pageMatches = pdfText.match(/\/Type\s*\/Page\b/g) || [];
    assert.equal(pageMatches.length, 2, `Expected 2 pages, got ${pageMatches.length}`);
  });
});

describe('pdf-export: routes', () => {
  const app = express();
  app.use('/api/pdf', pdfRouter);

  it('GET /api/pdf/health returns html mode and pageSizes', async () => {
    const server = app.listen(0);
    try {
      const { port } = server.address();
      const res = await fetch(`http://127.0.0.1:${port}/api/pdf/health`);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.ok, true);
      assert.deepEqual(json.modes, ['html']);
      assert.deepEqual(json.pageSizes, ['A4', 'Letter']);
    } finally {
      server.close();
    }
  });

  it('POST /api/pdf/export returns 410 deprecated', async () => {
    const server = app.listen(0);
    try {
      const { port } = server.address();
      const res = await fetch(`http://127.0.0.1:${port}/api/pdf/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      assert.equal(res.status, 410);
    } finally {
      server.close();
    }
  });

  it('POST /api/pdf/export-html validates missing/invalid html with 400', async () => {
    const server = app.listen(0);
    try {
      const { port } = server.address();
      const res = await fetch(`http://127.0.0.1:${port}/api/pdf/export-html`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: '<div>not a full doc</div>' }),
      });
      assert.equal(res.status, 400);
    } finally {
      server.close();
    }
  });
});

describe('pdf-export: SVG preservation, blank-page guard, and Aarav Sharma 2-page QA', () => {
  it('preserves inline <svg> with <text>, <circle>, and stroke-dasharray attributes', () => {
    const html = `<!DOCTYPE html><html><head><style>@page{size:A4;margin:0}</style></head><body>
      <div class="resume-page">
        <svg viewBox="0 0 100 100" width="80" height="80">
          <circle cx="50" cy="50" r="40" fill="none" stroke="#e2e8f0" stroke-width="8" />
          <circle cx="50" cy="50" r="40" fill="none" stroke="#2563eb" stroke-width="8" stroke-dasharray="180 251" stroke-linecap="round" />
          <text x="50" y="54" text-anchor="middle" dominant-baseline="middle" font-size="14" font-weight="700" fill="#0f172a">FOCUS</text>
        </svg>
      </div>
    </body></html>`;
    const safe = sanitizeResumeHtml(html);
    assert.match(safe, /<svg[^>]*viewBox="0 0 100 100"/i);
    assert.match(safe, /<circle[^>]*stroke-dasharray="180 251"/i);
    assert.match(safe, /<text[^>]*text-anchor="middle"/i);
    assert.match(safe, /FOCUS<\/text>/i);
  });

  it('rejects empty .resume-page blocks with 400 to prevent blank PDF pages', async () => {
    const htmlWithBlankPage = `<!DOCTYPE html><html><head><style>
      @page { size: A4; margin: 0; }
      .resume-page { width: 210mm; height: 297mm; break-after: page; }
    </style></head><body>
      <div class="resume-page"><h1>Aarav Sharma</h1></div>
      <div class="resume-page">   </div>
    </body></html>`;

    await assert.rejects(
      () => printHtml({ html: htmlWithBlankPage, pageSize: 'A4', filename: 'blank-guard.pdf' }),
      (err) => err && err.statusCode === 400 && /Empty \.resume-page/i.test(err.message),
    );
  });

  it('prints updated Aarav Sharma 2-page sample with reordered sections, donut SVG, pills, bars, and 2 exact pages', async () => {
    const aaravHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    :root { --accent: #1d4ed8; --sidebar-bg: #0f172a; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; color: #0f172a; }
    .resume-page { width: 210mm; height: 297mm; overflow: hidden; break-after: page; display: grid; grid-template-columns: 32% 68%; }
    .resume-page:last-child { break-after: auto; }
    .col-side { background: var(--sidebar-bg); color: #f8fafc; padding: 14mm 8mm; }
    .col-main { padding: 14mm 10mm; }
    .header-row { display: flex; justify-content: space-between; align-items: baseline; }
    .pill { display: inline-block; padding: 2px 8px; border-radius: 9999px; background: rgba(29,78,216,0.18); color: #93c5fd; font-size: 10px; margin: 2px; }
    .bar-track { height: 6px; background: #334155; border-radius: 3px; overflow: hidden; }
    .bar-fill { height: 100%; background: var(--accent); width: 85%; }
  </style>
</head>
<body>
  <div class="resume-page">
    <aside class="col-side">
      <div class="sidebar-block">
        <h2>Aarav Sharma</h2>
        <svg viewBox="0 0 100 100" width="72" height="72" aria-label="Focus Donut">
          <circle cx="50" cy="50" r="38" fill="none" stroke="#334155" stroke-width="10" />
          <circle cx="50" cy="50" r="38" fill="none" stroke="#38bdf8" stroke-width="10" stroke-dasharray="170 240" />
          <text x="50" y="53" text-anchor="middle" font-size="11" font-weight="700" fill="#f8fafc">FOCUS</text>
        </svg>
      </div>
      <div class="sidebar-block">
        <h3>Skills</h3>
        <span class="pill">TypeScript</span><span class="pill">Node.js</span>
        <div class="bar-track"><div class="bar-fill"></div></div>
      </div>
    </aside>
    <main class="col-main">
      <section class="resume-section">
        <div class="header-row"><h3>Projects (Reordered First)</h3><span>2024 - 2026</span></div>
        <p>Built client-paginated PDF export pipeline.</p>
      </section>
      <section class="resume-section">
        <div class="header-row"><h3>Experience</h3><span>2021 - 2024</span></div>
        <p>Senior Full-Stack Engineer.</p>
      </section>
    </main>
  </div>
  <div class="resume-page">
    <aside class="col-side">
      <div class="sidebar-block">
        <h3>Certifications</h3>
        <span class="pill">AWS</span>
      </div>
    </aside>
    <main class="col-main">
      <section class="resume-section">
        <div class="header-row"><h3>Custom Section: Open Source</h3><span>2023 - Present</span></div>
        <p>Maintainer of open-source developer tools.</p>
      </section>
    </main>
  </div>
</body>
</html>`;

    const { pdfBuffer, pageSize } = await printHtml({
      html: aaravHtml,
      pageSize: 'A4',
      filename: 'Aarav_Sharma_Resume.pdf',
      meta: { template: 'modern-two-col' },
    });

    assert.equal(pageSize, 'A4');
    assert.ok(Buffer.isBuffer(pdfBuffer));
    assert.equal(pdfBuffer.subarray(0, 5).toString('ascii'), '%PDF-');

    const pdfText = pdfBuffer.toString('latin1');
    const pageMatches = pdfText.match(/\/Type\s*\/Page\b/g) || [];
    assert.equal(pageMatches.length, 2, 'Expected exactly 2 PDF pages matching 2 .resume-page blocks');
    assert.ok(!pdfText.includes('★'), 'Should not contain raw star glyph');
  });
});
