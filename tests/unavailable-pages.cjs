// Synthetic pages and feedback only; no network requests leave this fixture.
const { chromium } = require('playwright');
const fs = require('node:fs'), assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const base = 'https://feedbackpress.test', home = base + '/site';
    const id = '11111111-1111-4111-8111-111111111111';
    for (const scenario of ['deleted', 'redirected', 'legacy-redirect', 'sidebar-redirect']) {
      const context = await browser.newContext();
      const issue = { id, number: 9, title: 'Retired page ticket', body: 'Keep this conversation accessible', path: '/removed/', author: 'Reviewer', author_id: 'owner', owner_id: 'owner', status: 'needs_info', revision: 1, visibility: 'shared', activity: [], files: [], target: { selector: '#target', x: .5, y: .5 } };
      let oldPageRequests = 0;
      const errors = [];
      await context.route(base + '/**', route => {
        const url = new URL(route.request().url());
        if (url.pathname === '/review.js') return route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('assets/review.js', 'utf8') });
        if (url.pathname === '/review.css') return route.fulfill({ contentType: 'text/css', body: fs.readFileSync('assets/review.css', 'utf8') });
        if (url.pathname === '/api/issues') return route.fulfill({ json: { issues: [issue], total: 1, page: 1 } });
        if (url.pathname.endsWith('/notes')) return route.fulfill({ json: { notes: [{ id: 'note', body: 'Private context survives', owner_email: 'reviewer@example.test', author_name: 'Reviewer', revision: 1 }] } });
        if (url.pathname.startsWith('/api/')) return route.fulfill({ json: issue });
        if (url.pathname === '/site/removed/') {
          oldPageRequests++;
          if (scenario === 'deleted') return route.fulfill({ status: 404, body: 'Gone; no theme or plugin scripts' });
          // Simulate the browser arriving at the redirect target; Playwright cannot intercept the second hop of a fulfilled HTTP redirect.
          return route.fulfill({ contentType: 'text/html', body: `<script>location.replace(${JSON.stringify(home + '/replacement/')} + location.hash)</script>` });
        }
        return route.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><div id="target">Unrelated page element</div><script>window.FeedbackPressConfig=${JSON.stringify({ home, api: base + '/api/', css: base + '/review.css', nonce: 'fixture', userName: 'Reviewer', authorId: 'owner', privateNotes: true })}</script><script src="/review.js"></script>` });
      });
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      const start = scenario === 'legacy-redirect' ? home + issue.path : home + '/';
      await page.goto(start + (scenario === 'sidebar-redirect' ? '' : '#feedbackpress=' + id));
      if (scenario === 'sidebar-redirect') {
        await page.getByRole('button', { name: 'View issues', exact: true }).click();
        await page.locator('.issue-row .issue-open').click();
      }
      const popup = page.getByRole('region', { name: 'Issue details', exact: true });
      await popup.waitFor();
      await popup.getByText(issue.body, { exact: true }).waitFor();
      await popup.getByText('Private context survives', { exact: true }).waitFor();
      assert.equal(new URL(page.url()).hash, '#feedbackpress=' + id);
      assert.equal(new URL(page.url()).pathname, scenario.includes('redirect') && scenario !== 'redirected' ? '/site/replacement/' : '/site/');
      assert.equal(oldPageRequests, scenario === 'legacy-redirect' || scenario === 'sidebar-redirect' ? 1 : 0, 'Do not require the old page or loop back after its redirect');
      await page.reload();
      await page.getByRole('region', { name: 'Issue details', exact: true }).getByText(issue.body, { exact: true }).waitFor();
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log('PASS site-root ticket access with deleted/redirected pages, legacy/sidebar redirect recovery, private notes and reload without navigation loops. All HTTP intercepted.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
