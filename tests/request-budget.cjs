// All traffic is intercepted; verify request reuse and the background polling interval.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const issue = {id:'11111111-1111-4111-8111-111111111111',number:1,title:'Polling fixture',body:'Shared feedback',author:'Reviewer',status:'todo',path:'/',revision:1,activity:[],files:[],target:{selector:'',x:.5,y:.5}};
    const context = await browser.newContext(), base = 'https://feedbackpress.test', reads = [], errors = [];
    await context.route(base + '/**', async route => {
      const request = route.request(), url = new URL(request.url());
      if (url.pathname.endsWith('.css')) return route.fulfill({ contentType: 'text/css', body: fs.readFileSync('assets/review.css', 'utf8') });
      if (url.pathname.startsWith('/api/')) {
        reads.push(url.pathname + url.search);
        if (url.pathname === '/api/issues') return route.fulfill({ json: { issues: [issue], total: 1, page: 1 } });
        if (url.pathname === '/api/sync/activity') return route.fulfill({ json: { state: 'unchanged', cursor: '1' } });
        if (url.pathname.startsWith('/api/issues/')) return route.fulfill({json:issue});
        return route.fulfill({ json: {} });
      }
      return route.fulfill({ contentType: 'text/html', body: `<!doctype html><p>Page content</p><script>window.FeedbackPressConfig={api:'${base}/api/',home:'${base}',css:'${base}/review.css',nonce:'fixture',activitySync:true,userName:'Reviewer'}</script><script>${fs.readFileSync('assets/review.js', 'utf8')}</script>` });
    });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.clock.install();
    const firstPoll = page.waitForResponse(response => new URL(response.url()).pathname === '/api/sync/activity');
    await page.goto(base);
    await firstPoll;
    await page.getByRole('button', { name: 'View issues', exact: true }).waitFor();
    const pins = () => reads.filter(url => url.startsWith('/api/issues?') && url.includes('path='));
    const polls = () => reads.filter(url => url === '/api/sync/activity');
    await page.clock.runFor(121000);
    assert.equal(polls().length,1,'Closed feedback kept polling after initial load');
    const openedPoll=page.waitForResponse(response=>new URL(response.url()).pathname==='/api/sync/activity');
    await page.getByRole('button', { name: 'View issues', exact: true }).click();
    await openedPoll;
    await page.locator('.issue-row').waitFor();
    assert.equal(pins().length, 2, 'Opening feedback did not revalidate expired page pins');
    assert.equal(polls().length,2);
    await page.clock.runFor(31000);
    assert.equal(polls().length, 2, 'Polled before one minute');
    const secondPoll = page.waitForResponse(response => new URL(response.url()).pathname === '/api/sync/activity');
    await page.clock.runFor(30000);
    await secondPoll;
    assert.equal(polls().length, 3, 'Did not poll after one minute');
    await page.locator('.issue-open').click();
    const popup=page.getByRole('region',{name:'Issue details',exact:true});await popup.waitFor();
    await page.getByRole('button',{name:'Dismiss issues',exact:true}).click();
    const conversationPoll=page.waitForResponse(response=>new URL(response.url()).pathname==='/api/sync/activity');
    await page.clock.runFor(61000);await conversationPoll;
    assert.equal(polls().length,4,'An open conversation stopped polling when the sidebar closed');
    await popup.getByRole('button',{name:'Dismiss issue',exact:true}).click();
    await page.clock.runFor(121000);
    assert.equal(polls().length,4,'Closing both feedback surfaces kept polling');
    const reopenedPoll=page.waitForResponse(response=>new URL(response.url()).pathname==='/api/sync/activity');
    await page.getByRole('button',{name:'View issues',exact:true}).click();await reopenedPoll;
    assert.equal(polls().length,5,'Reopening feedback did not refresh');
    assert.deepEqual(errors, []);
    console.log('PASS one page-load refresh, no closed-view polling, refresh on opening, one-minute sidebar/conversation polling and stop/restart after closing/reopening; no live traffic.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
