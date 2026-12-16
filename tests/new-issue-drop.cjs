// Synthetic composer and intercepted gateway; no live tickets, uploads or email.
const { chromium } = require('playwright');
const fs = require('node:fs'), assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const base = 'https://feedbackpress.test', writes = [], uploads = [], errors = [];
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    let saved;
    await context.route(base + '/**', route => {
      const request = route.request(), url = new URL(request.url());
      if (url.pathname === '/review.css') return route.fulfill({ contentType: 'text/css', body: fs.readFileSync('assets/review.css', 'utf8') });
      if (url.pathname === '/api/mentions') return route.fulfill({ json: { people: [], review_site: null, delivery: 'capture' } });
      if (url.pathname === '/api/issues') {
        if (request.method() === 'POST') {
          writes.push(request.postDataJSON());
          saved = { ...writes.at(-1), id: '11111111-1111-4111-8111-111111111111', number: 1, revision: 1, activity: [], files: [], created_at: '2026-12-15T12:00:00Z' };
          return route.fulfill({ json: saved });
        }
        return route.fulfill({ json: { issues: saved ? [saved] : [], total: saved ? 1 : 0, page: 1 } });
      }
      if (url.pathname.endsWith('/files')) {
        uploads.push({ path: url.pathname, body: request.postDataBuffer().toString() });
        return route.fulfill({ json: { id: 'file-' + uploads.length } });
      }
      if (url.pathname.startsWith('/api/')) return route.fulfill({ json: saved || {} });
      return route.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><h1 id="target" style="margin:160px;width:240px">Page target</h1><script>window.FeedbackPressConfig=${JSON.stringify({ home: base, api: base + '/api/', css: base + '/review.css', nonce: 'fixture', userName: 'Reviewer', maxBytes: 15728640 })}</script><script>${fs.readFileSync('assets/review.js', 'utf8')}</script>` });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    await page.getByRole('button', { name: 'Leave feedback', exact: true }).click();
    await page.locator('#target').click();
    const composer = page.getByRole('region', { name: 'New feedback', exact: true });
    await composer.getByRole('textbox', { name: 'Issue title', exact: true }).fill('Keep my title');
    const body = composer.getByRole('textbox', { name: 'What needs to change?', exact: true });
    await body.fill('Keep my description while dropping files');
    const data = await page.evaluateHandle(() => {
      const transfer = new DataTransfer();
      for (const name of ['one.png', 'two.jpg']) transfer.items.add(new File(['synthetic-image'], name, { type: 'image/png', lastModified: 42 }));
      return transfer;
    });
    await body.dispatchEvent('dragover', { dataTransfer: data });
    await composer.getByText('Drop files to attach to this ticket', { exact: true }).waitFor();
    const prevented = await body.evaluate((target, dataTransfer) => {
      const event = new DragEvent('drop', { dataTransfer, bubbles: true, composed: true, cancelable: true });
      target.dispatchEvent(event); return event.defaultPrevented;
    }, data);
    assert.equal(prevented, true, 'A file drop must suppress browser image navigation');
    await composer.getByRole('button', { name: 'Remove one.png', exact: true }).waitFor();
    await composer.dispatchEvent('drop', { dataTransfer: data });
    await data.dispose();
    assert.equal(await composer.locator('.attached-file').count(), 2, 'Repeated drops do not duplicate files');
    assert.equal(await body.inputValue(), 'Keep my description while dropping files');
    assert.equal(await composer.getByRole('textbox', { name: 'Issue title', exact: true }).inputValue(), 'Keep my title');
    assert.equal(page.url(), base + '/');
    assert.equal(context.pages().length, 1);
    assert.equal(writes.length, 0); assert.equal(uploads.length, 0);
    const invalid = await page.evaluateHandle(() => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(['text'], 'bad.txt', { type: 'text/plain' }));
      transfer.items.add(new File([], 'empty.png', { type: 'image/png' }));
      transfer.items.add(new File([new Uint8Array(15728641)], 'large.png', { type: 'image/png' }));
      transfer.items.add(new File(['valid'], 'three.png', { type: 'image/png' }));
      return transfer;
    });
    await composer.dispatchEvent('drop', { dataTransfer: invalid }); await invalid.dispose();
    assert.equal(await composer.locator('.attached-file').count(), 3, 'Invalid files are rejected individually');
    await composer.getByRole('button', { name: 'Remove two.jpg', exact: true }).click();
    await composer.getByLabel('Attachments', { exact: true }).setInputFiles({ name: 'picker.png', mimeType: 'image/png', buffer: Buffer.from('picker-image') });
    assert.equal(await composer.locator('.attached-file').count(), 3);
    await composer.getByRole('button', { name: 'Submit feedback', exact: true }).click();
    await page.locator('.work-item[data-state="done"]').waitFor();
    assert.equal(writes.length, 1); assert.equal(uploads.length, 3);
    assert.equal(writes[0].title, 'Keep my title');
    assert.equal(writes[0].body, 'Keep my description while dropping files');
    assert.equal(writes[0].target.selector, '#target');
    assert.ok(uploads.every(upload => upload.path === '/api/issues/' + saved.id + '/files'));
    assert.ok(uploads.some(upload => upload.body.includes('one.png')));
    assert.ok(uploads.some(upload => upload.body.includes('three.png')));
    assert.ok(uploads.some(upload => upload.body.includes('picker.png')));
    assert.ok(!uploads.some(upload => upload.body.includes('two.jpg') || upload.body.includes('bad.txt')));
    // A page-note draft uses the same drop surface and discards its queue without saving.
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Leave feedback', exact: true }).click();
    await page.getByRole('button', { name: 'Add page note', exact: true }).click();
    const discarded = await page.evaluateHandle(() => {
      const transfer = new DataTransfer(); transfer.items.add(new File(['image'], 'discarded.png', { type: 'image/png' })); return transfer;
    });
    await composer.dispatchEvent('drop', { dataTransfer: discarded }); await discarded.dispose();
    await composer.getByRole('button', { name: 'Remove discarded.png', exact: true }).waitFor();
    await composer.getByRole('button', { name: 'Close feedback', exact: true }).click();
    assert.equal(writes.length, 1); assert.equal(uploads.length, 3);
    assert.deepEqual(errors, []);
    console.log('PASS new-ticket image drops, preserved title/body, multiple/repeated/mixed files, size/format/empty guards, picker/remove integration, submit ownership and discard without upload. All HTTP intercepted.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
