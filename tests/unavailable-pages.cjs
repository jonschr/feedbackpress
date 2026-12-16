// Synthetic pages and feedback only; no network requests leave this fixture.
const { chromium } = require('playwright');
const fs = require('node:fs'), assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const base = 'https://feedbackpress.test', home = base + '/site';
    const id = '11111111-1111-4111-8111-111111111111';
    for (const scenario of ['deleted', 'redirected', 'legacy-redirect', 'sidebar-redirect', 'sidebar-redirect-anchor', 'sidebar-redirect-no-fragment', 'sidebar-deleted', 'sidebar-denied', 'sidebar-offline', 'sidebar-timeout', 'sidebar-page-note', 'cancelled-check']) {
      const context = await browser.newContext();
      const issue = { id, number: 9, title: 'Retired page ticket', body: 'Keep this conversation accessible', path: '/removed/', author: 'Reviewer', author_id: 'owner', owner_id: 'owner', status: 'needs_info', revision: 1, visibility: 'shared', activity: [], files: [], target: { selector: '#target', x: .5, y: .5 } };
      if (scenario === 'sidebar-page-note') issue.target.selector = '';
      let oldPageRequests = 0, pageChecks = 0, releaseCheck;
      const checkHeld = new Promise(resolve => { releaseCheck = resolve; });
      const errors = [];
      await context.route(base + '/**', async route => {
        const url = new URL(route.request().url());
        if (url.pathname === '/review.js') return route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('assets/review.js', 'utf8') });
        if (url.pathname === '/review.css') return route.fulfill({ contentType: 'text/css', body: fs.readFileSync('assets/review.css', 'utf8') });
        if (url.pathname === '/api/issues') return route.fulfill({ json: { issues: [issue], total: 1, page: 1 } });
        if (url.pathname.endsWith('/notes')) return route.fulfill({ json: { notes: [{ id: 'note', body: 'Private context survives', owner_email: 'reviewer@example.test', author_name: 'Reviewer', revision: 1 }] } });
        if (url.pathname.startsWith('/api/')) return route.fulfill({ json: issue });
        if (url.pathname === '/site/removed/') {
          if (route.request().method() === 'HEAD') {
            pageChecks++;
            if (scenario === 'sidebar-offline') return route.abort('failed');
            if (scenario === 'cancelled-check') await checkHeld;
            if (scenario === 'sidebar-timeout') await new Promise(resolve => setTimeout(resolve, 2800));
          } else oldPageRequests++;
          if (['deleted', 'sidebar-deleted', 'sidebar-page-note'].includes(scenario)) return route.fulfill({ status: 404, body: 'Gone; no theme or plugin scripts' });
          if (scenario === 'sidebar-denied') return route.fulfill({ status: 403, body: 'Forbidden' });
          if (scenario === 'sidebar-redirect-anchor' || scenario === 'sidebar-redirect-no-fragment') return route.fulfill({ contentType: 'text/html', body: `<script>location.replace(${JSON.stringify(home + '/replacement/' + (scenario === 'sidebar-redirect-anchor' ? '#journey' : ''))})</script>` });
          // Simulate the browser arriving at the redirect target; Playwright cannot intercept the second hop of a fulfilled HTTP redirect.
          return route.fulfill({ contentType: 'text/html', body: `<script>location.replace(${JSON.stringify(home + '/replacement/')} + location.hash)</script>` });
        }
        return route.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><div id="target">Unrelated page element</div><script>window.FeedbackPressConfig=${JSON.stringify({ home, api: base + '/api/', css: base + '/review.css', nonce: 'fixture', userName: 'Reviewer', authorId: 'owner', privateNotes: true })}</script><script src="/review.js"></script>` });
      });
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      page.on('pageerror', error => errors.push(error.message));
      const start = scenario === 'legacy-redirect' ? home + issue.path : home + '/';
      const fromSidebar = scenario.startsWith('sidebar-') || scenario === 'cancelled-check';
      await page.goto(start + (fromSidebar ? '' : '#feedbackpress=' + id));
      const checking = scenario === 'cancelled-check' ? page.waitForRequest(request => request.method() === 'HEAD' && request.url() === home + '/removed/') : null;
      if (fromSidebar) {
        await page.getByRole('button', { name: 'View issues', exact: true }).click();
        await page.locator('.issue-row .issue-open').click();
      }
      const popup = page.getByRole('region', { name: 'Issue details', exact: true });
      if (scenario === 'cancelled-check') {
        await checking;
        await page.getByRole('button', { name: 'Dismiss issues', exact: true }).click();
        const checked = page.waitForResponse(response => response.url() === home + '/removed/');
        releaseCheck();
        await checked;
        assert.equal(await popup.isVisible(), false);
        assert.equal(page.url(), home + '/');
        await context.close(); continue;
      }
      await popup.waitFor();
      await popup.getByText(issue.body, { exact: true }).waitFor();
      await popup.getByText('Private context survives', { exact: true }).waitFor();
      if (fromSidebar && !scenario.includes('redirect')) {
        await popup.getByRole('note').waitFor();
        assert.equal(await popup.getByRole('link', { name: issue.path, exact: true }).getAttribute('href'), home + issue.path);
        assert.equal(await page.locator('[data-pin-issue="' + id + '"]').count(), 0);
        await popup.getByRole('textbox', { name: 'Reply', exact: true }).fill('An unsent reply');
        await popup.getByRole('button', { name: 'Dismiss issue', exact: true }).click();
        await page.locator('.issue-row .issue-open').click();
        await popup.waitFor();
        assert.equal(await popup.getByRole('textbox', { name: 'Reply', exact: true }).inputValue(), 'An unsent reply');
        assert.equal(pageChecks, 1, 'Reuse the bounded page check when reopening');
      }
      assert.equal(new URL(page.url()).hash, '#feedbackpress=' + id);
      assert.equal(new URL(page.url()).pathname, scenario.includes('redirect') && scenario !== 'redirected' ? '/site/replacement/' : '/site/');
      assert.equal(oldPageRequests, scenario === 'legacy-redirect' || scenario.startsWith('sidebar-redirect') ? 1 : 0, 'Do not require the old page or loop back after its redirect');
      await page.reload();
      await page.getByRole('region', { name: 'Issue details', exact: true }).getByText(issue.body, { exact: true }).waitFor();
      if (scenario.startsWith('sidebar-redirect')) {
        await popup.getByRole('button', { name: 'Dismiss issue', exact: true }).click();
        await page.goto(home + '/ordinary/#journey');
        await page.locator('.issue-row .issue-open').waitFor();
        assert.equal(await popup.isVisible(), false, 'Consumed navigation must not reopen a ticket during ordinary browsing');
        assert.equal(new URL(page.url()).hash, '#journey');
      }
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log('PASS deleted/denied/offline/timeout page fallback, cancelled navigation, no unrelated pins, private notes, retained reply drafts, bounded checks, redirects replacing/removing ticket fragments, one-time restoration and reload. All HTTP intercepted.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
