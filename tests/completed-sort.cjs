// Synthetic issue gateway; no WordPress or service writes.
const { chromium } = require('playwright'), fs = require('node:fs'), assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const base = 'https://feedbackpress.test', context = await browser.newContext(), requests = [];
    const closed={id:'11111111-1111-4111-8111-111111111111',number:1,title:'Closed issue',body:'Completed work',author:'Reviewer',status:'done',path:'/',revision:1,created_at:'2026-11-01T12:00:00Z',updated_at:'2026-11-02T12:00:00Z',completed_at:'2026-11-02T12:00:00Z',target:{selector:'',x:.5,y:.5},activity:[],files:[]};
    const opened={...closed,id:'22222222-1111-4111-8111-111111111111',number:2,title:'Open issue',status:'review',completed_at:null};
    let listGate=Promise.resolve();
    await context.route(base + '/**', async route => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith('.css')) return route.fulfill({ contentType: 'text/css', body: fs.readFileSync('assets/review.css', 'utf8') });
      if (url.pathname.endsWith('.woff2')) return route.fulfill({ contentType: 'font/woff2', body: fs.readFileSync('assets/fonts/InterVariable.woff2') });
      if (url.pathname === '/api/issues') { requests.push(Object.fromEntries(url.searchParams));await listGate;const found=[opened,...(url.searchParams.get('status')?.split(',').includes('done')?[closed]:[])];return route.fulfill({ json: { issues: found, total: found.length, page: 1 } }); }
      if (url.pathname.startsWith('/api/')) return route.fulfill({ json: {} });
      return route.fulfill({ contentType: 'text/html', body: `<!doctype html><body><script>window.FeedbackPressConfig={api:'${base}/api/',home:'${base}',css:'${base}/review.css',nonce:'fixture',userName:'Reviewer'}</script><script>${fs.readFileSync('assets/review.js', 'utf8')}</script>` });
    });
    const page = await context.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(base); await page.getByRole('button', { name: 'View issues', exact: true }).click();
    const panel = page.getByRole('complementary', { name: 'Issues', exact: true }), order = panel.getByLabel('Order issues'), done = panel.locator('[data-filter-status=done]'), view = panel.getByLabel('Issue page view');
    await order.waitFor();
    const select = async value => {
      const response = page.waitForResponse(response => new URL(response.url()).pathname === '/api/issues' && new URL(response.url()).searchParams.get('order') === value);
      response.catch(()=>{}); // Preserve the assertion if closing a failed held-response check rejects this wait.
      let release;if(value.startsWith('completed_'))listGate=new Promise(resolve=>release=resolve);
      await order.selectOption(value);
      if(release){assert.equal(await done.isChecked(),true,'Done checks immediately while list responses are held');assert.equal(await view.inputValue(),'list');assert.equal(await panel.locator('.filter-summary').textContent(),'4 statuses');release();}
      await response;
      await page.waitForFunction(() => document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.issue-list')?.getAttribute('aria-busy') === 'false');
      if(requests.at(-1).status.split(',').includes('done')){assert.equal(await done.isChecked(),true);await panel.getByText('Closed issue',{exact:true}).waitFor();}
      return requests.at(-1).status.split(',');
    };
    const hidden=['todo','needs_info','review'],shown=[...hidden,'done'];
    assert.deepEqual(await select('created_desc'),hidden);
    for(const value of ['completed_desc','completed_asc']){
      assert.equal(await done.isChecked(),false);
      await view.selectOption('paged');
      assert.deepEqual(await select(value),shown);
      assert.deepEqual(await select('created_asc'),shown);
      assert.deepEqual(await select('updated_desc'),shown);
      // Manually hiding Done remains possible, even after a completion sort.
      if(!await done.isVisible())await panel.getByRole('button',{name:'Filter statuses',exact:true}).click();
      const response=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/issues'&&!new URL(r.url()).searchParams.get('status')?.split(',').includes('done'));
      await done.click();await response;
      await page.waitForFunction(()=>document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.issue-list')?.getAttribute('aria-busy')==='false');
      assert.equal(await panel.getByText('Closed issue',{exact:true}).count(),0);
    }
    assert.deepEqual(await select('completed_asc'),shown);
    await page.reload(); await order.waitFor();
    assert.equal(await order.inputValue(), 'completed_asc');
    assert.deepEqual(requests.at(-1).status.split(','), ['todo', 'needs_info', 'review', 'done']);
    assert.deepEqual(errors, []);
    console.log('PASS Each completion direction immediately checks Done before held responses, shows closed issues, switches to date view, preserves Done through Created/Last edited, permits manual hiding, and persists across reload.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
