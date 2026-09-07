import assert from 'node:assert/strict';

// Run only against an isolated app with disposable storage.
const base = process.argv[2];
assert.ok(
  base,
  'Usage: node scripts/smoke/wedding-dashboard.mjs <isolated-app-url>',
);
assert.ok(['127.0.0.1', 'localhost'].includes(new URL(base).hostname));
await fetch(`${base}/wedding/dashboard`);
const response = await fetch(`${base}/api/wedding/plan`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    title: 'smoke-dashboard-freshness',
    category: '기타',
    scheduledDate: '2099-01-01',
  }),
});
const result = await response.json();
assert.equal(result.ok, true, JSON.stringify(result));
try {
  const api = await (await fetch(`${base}/api/wedding/dashboard`)).json();
  assert.ok(
    api.upcomingScheduleItems.some(
      (item) => item.title === 'smoke-dashboard-freshness',
    ),
  );
  const html = await (await fetch(`${base}/wedding/dashboard`)).text();
  assert.ok(
    html.includes('smoke-dashboard-freshness'),
    'Dashboard HTML is stale after creating a schedule; API has the saved schedule',
  );
  console.log('PASS: Dashboard HTML and API show the newly saved schedule');
} finally {
  await fetch(`${base}/api/wedding/plan`, {
    method: 'DELETE',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ scheduleItemId: result.data.id }),
  });
}
