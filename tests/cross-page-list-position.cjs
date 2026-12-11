// Actual document navigation with delayed list/style/font reads; all HTTP is intercepted.
const { chromium } = require('playwright'), fs = require('node:fs'), assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.FEEDBACKPRESS_TEST_BROWSER ? { executablePath: process.env.FEEDBACKPRESS_TEST_BROWSER } : { channel: 'chrome' }) });
  try {
    const base = 'https://list-position.test', context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const items = Array.from({ length: 90 }, (_, n) => ({ id: `${String(n + 1).padStart(8, '0')}-1111-4111-8111-111111111111`, number: n + 1, title: 'Issue ' + (n + 1) + ': a detailed heading with several words to wrap across the available sidebar width', body: 'Context', author: 'Reviewer', status: n % 5 === 4 ? 'review' : 'todo', revision: 1, visibility: n === 0 ? 'private' : 'shared', path: n === 32 ? '/other/' : '/', target: { selector: '#target', x: .5, y: .5 }, created_at: new Date(Date.UTC(2026, 11, n < 45 ? 1 : 0, 12, n)).toISOString(), updated_at: new Date(Date.UTC(2026, 11, 8 - Math.floor(n / 15), 12)).toISOString(), activity: [], files: [] }));
    let navigating = false, releaseFont, fontStarted = false, writes = 0, listGate = null, releaseList;
    const fontGate = new Promise(resolve => { releaseFont = resolve; });
    await context.route(base + '/**', async route => {
      const req = route.request(), url = new URL(req.url());
      if (url.pathname.endsWith('.woff2')) {
        if (navigating && url.pathname.endsWith('/InterVariable.woff2')) { fontStarted = true; await fontGate; }
        return route.fulfill({ contentType: 'font/woff2', body: fs.readFileSync('assets/fonts/' + url.pathname.split('/').pop()) });
      }
      if (url.pathname.endsWith('.css')) {
        if (navigating) await new Promise(resolve => setTimeout(resolve, 120));
        const css = fs.readFileSync('assets/review.css', 'utf8').replace('"FeedbackPress Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', '"FeedbackPress Inter", monospace');
        return route.fulfill({ contentType: 'text/css', body: css });
      }
      if (url.pathname === '/api/sync/activity') return route.fulfill({ json: { issues: items, new_issues: items.slice(0, 6).map(item => item.id), cursor: 'fixture' } });
      if (url.pathname.startsWith('/api/')) {
        if (req.method() !== 'GET') writes++;
        if (url.pathname === '/api/issues') {
          if (navigating) await new Promise(resolve => setTimeout(resolve, 650));
          if (listGate && !url.searchParams.has('path')) await listGate;
          const q = url.searchParams, statuses = q.get('status')?.split(',');
          const found = items.filter(i => (!q.has('path') || i.path === q.get('path')) && (!statuses || statuses.includes(i.status)));
          const [field, direction] = (q.get('order') || 'created_asc').split('_');
          found.sort((a, b) => (Date.parse(a[field + '_at']) - Date.parse(b[field + '_at'])) * (direction === 'desc' ? -1 : 1) || a.number - b.number);
          const number = Number(q.get('page')) || 1;
          return route.fulfill({ json: { issues: found.slice((number - 1) * 50, number * 50), total: found.length, page: number } });
        }
        return route.fulfill({ json: items.find(i => url.pathname.endsWith(i.id)) || {} });
      }
      return route.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><style>body{margin:0;min-height:${url.pathname === '/other/' ? '180px' : '1600px'}}#target{margin:200px;width:300px;height:150px}</style><div id="target">Target</div><script>addEventListener('pagehide',()=>{if(window.fixtureResetOnLeave)document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.issue-list').scrollTop=0});window.FeedbackPressConfig={api:'${base}/api/',home:'${base}',css:'${base}/review.css',nonce:'fixture',userName:'Reviewer',maxBytes:5242880,activitySync:true}</script><script>${fs.readFileSync('assets/review.js', 'utf8')}</script><script>window.fixtureFirstListPaint=null;function paint(){const r=document.querySelector('#feedbackpress-root').shadowRoot,p=r.querySelector('.panel'),l=r.querySelector('.issue-list');if(!p.hidden&&getComputedStyle(document.querySelector('#feedbackpress-root')).visibility!=='hidden')fixtureFirstListPaint={scroll:l.scrollTop,loading:!!l.querySelector('.list-placeholder')};else requestAnimationFrame(paint)}requestAnimationFrame(paint)</script>` });
    });
    const page = await context.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(base); await page.getByRole('button', { name: 'View issues', exact: true }).click();
    const panel = page.getByRole('complementary', { name: 'Issues', exact: true }), list = panel.locator('.issue-list');
    const ready = () => page.waitForFunction(() => document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.issue-list')?.getAttribute('aria-busy') === 'false');
    await ready(); await panel.getByRole('combobox', { name: 'Order issues', exact: true }).selectOption('updated_desc'); await ready(); await page.evaluate(() => document.fonts.ready);
    await list.locator('.date-toggle').first().click();
    assert.equal(await list.locator('.date-toggle').first().getAttribute('aria-expanded'), 'false');
    await list.locator(`[data-issue="${items[28].id}"] .issue-open`).evaluate(node => node.click());
    await list.evaluate(node => { const row = node.querySelector('[data-issue="00000029-1111-4111-8111-111111111111"]'); node.scrollTop += row.getBoundingClientRect().top - node.getBoundingClientRect().top + 12; });
    await page.waitForFunction(() => JSON.parse(sessionStorage.getItem('feedbackpress-view:https://list-position.test')).scrollTop > 1000);
    const before = await list.evaluate(node => ({ scroll: node.scrollTop, id: [...node.querySelectorAll('.issue-row')].find(row => !row.closest('[inert]') && row.getBoundingClientRect().bottom > node.getBoundingClientRect().top).dataset.issue }));
    const offset = () => list.evaluate((node, id) => node.querySelector(`[data-issue="${id}"]`).getBoundingClientRect().top - node.getBoundingClientRect().top, before.id);
    const initialOffset = await offset();
    // A private row deliberately prevents carrying the shared full-view snapshot.
    assert.equal(await page.evaluate(() => JSON.parse(sessionStorage.getItem('feedbackpress-shared-cache:https://list-position.test::Reviewer')).view), null);
    // A sync with newly discovered rows can beat the first full list on the next page.
    await page.evaluate(() => {
      window.fixtureResetOnLeave = true;
      const key = 'feedbackpress-shared-cache:https://list-position.test::Reviewer';
      const snapshot = JSON.parse(sessionStorage.getItem(key));
      snapshot.known = [];
      sessionStorage.setItem(key, JSON.stringify(snapshot));
    });
    navigating = true; await list.locator(`[data-issue="${items[32].id}"] .issue-open`).click();
    await page.waitForURL(base + '/other/#feedbackpress=' + items[32].id, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.fixtureFirstListPaint);
    assert.deepEqual(await page.evaluate(() => fixtureFirstListPaint), { scroll: before.scroll, loading: true }, 'A cold/private-cache handoff must not first expose a zero-scroll list');
    await ready(); assert.ok(Math.abs(await offset() - initialOffset) < 1, 'Delayed list rows must restore the same reading anchor');
    assert.equal(await list.locator('.date-toggle').first().getAttribute('aria-expanded'), 'false', 'Folded dates survive cross-page ticket navigation');
    assert.ok(fontStarted); releaseFont(); await page.evaluate(() => document.fonts.ready); await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.ok(Math.abs(await offset() - initialOffset) < 1, 'The reading anchor must survive the late font changing row heights');
    // Late row content can reflow after the initial list/font restoration has finished.
    await list.evaluate(node => { const strip = document.createElement('div'); strip.style.height = '48px'; strip.textContent = 'Late attachment metadata'; node.querySelector('.date-rows:not([inert]) .issue-row .row-content').append(strip); });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.ok(Math.abs(await offset() - initialOffset) < 1, 'Late row growth above the viewport must not move the reading position');
    assert.equal(await panel.getByRole('combobox', { name: 'Order issues' }).inputValue(), 'updated_desc');
    assert.equal(await panel.getByRole('combobox', { name: 'Issue page view' }).inputValue(), 'list');
    assert.equal(await list.locator(`[data-issue="${items[32].id}"].is-selected`).count(), 1);
    await list.evaluate(node => { node.scrollTop += 160; });
    const afterManual = await list.evaluate(node => node.scrollTop); await page.waitForTimeout(200); assert.equal(await list.evaluate(node => node.scrollTop), afterManual, 'Restoration must not fight later manual scrolling');
    const beforeReload = await offset();
    await page.reload(); await ready(); await page.evaluate(() => document.fonts.ready);
    assert.ok(Math.abs(await offset() - beforeReload) < 1, 'Reload must keep the same reading position when activity arrives before the full list');
    // Existing rows remain scrollable while reopening refreshes their data.
    await panel.getByRole('button', { name: 'Dismiss issues', exact: true }).click();
    const refreshing = page.waitForRequest(req => new URL(req.url()).pathname === '/api/issues' && !new URL(req.url()).searchParams.has('path'));
    await page.getByRole('button', { name: 'View issues', exact: true }).click(); await refreshing;
    await list.evaluate(node => { node.scrollTop += 180; });
    const duringRefresh = await list.evaluate(node => {
      const bounds = node.getBoundingClientRect(), row = [...node.querySelectorAll('.issue-row')].find(row => !row.closest('[inert]') && row.dataset.issue !== '00000033-1111-4111-8111-111111111111' && row.getBoundingClientRect().top >= bounds.top && row.getBoundingClientRect().bottom <= bounds.bottom);
      return { scroll: node.scrollTop, id: row.dataset.issue, offset: row.getBoundingClientRect().top - bounds.top };
    });
    await page.waitForFunction(top => JSON.parse(sessionStorage.getItem('feedbackpress-view:https://list-position.test')).scrollTop === top, duringRefresh.scroll);
    await list.locator(`[data-issue="${duringRefresh.id}"] .issue-open`).click();
    await page.waitForURL(base + '/#feedbackpress=' + duringRefresh.id, { waitUntil: 'domcontentloaded' }); await ready();
    assert.ok(Math.abs(await list.evaluate((node, state) => node.querySelector(`[data-issue="${state.id}"]`).getBoundingClientRect().top - node.getBoundingClientRect().top - state.offset, duringRefresh)) < 1, 'Cross-page navigation during a refresh must keep the latest user scroll');
    const holdList = () => { listGate = new Promise(resolve => { releaseList = resolve; }); };
    const completeList = async () => { releaseList(); listGate = null; await ready(); };
    const deepScroll = async () => { await list.evaluate(node => { node.scrollTop = 1100; }); await page.waitForFunction(() => JSON.parse(sessionStorage.getItem('feedbackpress-view:https://list-position.test')).scrollTop === 1100); };
    await deepScroll(); holdList();
    await panel.getByRole('combobox', { name: 'Order issues' }).selectOption('created_desc');
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await list.evaluate(node => node.scrollTop), 0);
    await completeList();
    assert.equal(await list.evaluate(node => node.scrollTop), 0, 'A delayed reverse order must not restore an anchor from the old rows');
    await deepScroll(); holdList();
    if (await panel.getByRole('button', { name: 'Filter statuses', exact: true }).getAttribute('aria-expanded') !== 'true') await panel.getByRole('button', { name: 'Filter statuses', exact: true }).click();
    await panel.getByRole('checkbox', { name: 'Review', exact: true }).uncheck();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); await completeList();
    assert.equal(await list.evaluate(node => node.scrollTop), 0, 'A delayed filter change resets the list');
    const firstId = await list.locator('.issue-row').first().getAttribute('data-issue');
    await list.locator('.issue-row .issue-open').first().evaluate(node => node.click());
    await deepScroll(); holdList();
    await panel.getByRole('button', { name: 'Next list page', exact: true }).click();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); await completeList();
    assert.equal(await list.locator('.outside-filter').count(), 1, 'The selected previous-page issue remains available outside the new list');
    assert.equal(await list.evaluate(node => node.scrollTop), 0, 'A delayed pagination reset must not anchor to the selected previous-page issue');
    assert.equal(await list.locator('.issue-row').last().getAttribute('data-issue'), firstId);
    assert.equal(writes, 0); assert.deepEqual(errors, []);
    console.log('PASS short/tall-page navigation and reload with early activity sync preserve loading position and visible row through private-cache exclusion, delayed CSS/data/font reflow, and scrolling during refresh; manual scrolling and held sort/filter/pagination resets remain intact.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
