/**
 * Integration test for unified auth & RBAC on newsfree365-api.
 * Usage: node scripts/test-auth.js
 */
const API_BASE = process.env.API_BASE || 'http://127.0.0.1:4050';
const ADMIN_SECRET = process.env.ADMIN_SECRET || process.env.INSIGHTS_ADMIN_SECRET || 'Raunak@123';

async function run() {
  const results = [];
  function record(name, passed, detail) {
    results.push({ name, passed, detail });
    console.log(`${passed ? 'PASS' : 'FAIL'} - ${name} (${detail})`);
  }

  // 1. Login via /api/auth/login
  let adminToken = '';
  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: ADMIN_SECRET }),
    });
    const data = await res.json();
    adminToken = data.token || '';
    const ok = res.status === 200 && Boolean(adminToken) && data.user?.role === 'admin';
    record('1. POST /api/auth/login (admin)', ok, `status=${res.status}, role=${data.user?.role}`);
  } catch (err) {
    record('1. POST /api/auth/login (admin)', false, err.message);
  }

  // 2. Verify token via /api/auth/verify -> 200
  try {
    const res = await fetch(`${API_BASE}/api/auth/verify`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    record('2. GET /api/auth/verify with token', res.status === 200, `status=${res.status}`);
  } catch (err) {
    record('2. GET /api/auth/verify with token', false, err.message);
  }

  // 3. Protected endpoint with token -> 200
  try {
    const res = await fetch(`${API_BASE}/api/admin/health`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    record('3. GET /api/admin/health with token', res.status === 200, `status=${res.status}`);
  } catch (err) {
    record('3. GET /api/admin/health with token', false, err.message);
  }

  // 4. Protected endpoint WITHOUT token -> 401
  try {
    const res = await fetch(`${API_BASE}/api/admin/health`);
    record('4. GET /api/admin/health without token', res.status === 401, `status=${res.status}`);
  } catch (err) {
    record('4. GET /api/admin/health without token', false, err.message);
  }

  // 5. Protected endpoint with garbage token -> 401
  try {
    const res = await fetch(`${API_BASE}/api/admin/health`, {
      headers: { Authorization: 'Bearer garbage.invalid.token' },
    });
    record('5. GET /api/admin/health with garbage token', res.status === 401, `status=${res.status}`);
  } catch (err) {
    record('5. GET /api/admin/health with garbage token', false, err.message);
  }

  // 6. Admin-only endpoint with editor token -> 403
  try {
    const loginRes = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: ADMIN_SECRET, role: 'editor' }),
    });
    const loginData = await loginRes.json();
    const editorToken = loginData.token || '';

    const res = await fetch(`${API_BASE}/api/countries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${editorToken}`,
      },
      body: JSON.stringify({}),
    });
    record('6. POST /api/countries with editor token (RBAC)', res.status === 403, `status=${res.status}`);
  } catch (err) {
    record('6. POST /api/countries with editor token (RBAC)', false, err.message);
  }

  const failed = results.filter((r) => !r.passed).length;
  console.log(`\nSummary: ${results.length - failed}/${results.length} passed`);
  process.exit(failed > 0 ? 1 : 0);
}

run();
