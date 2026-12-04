// Synthetic review page; every request and write is intercepted locally.
const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const base = 'https://feedbackpress.test';
    const items = ['todo', 'needs_info', 'review', 'todo'].map((status, n) => ({
      id: `${n + 1}1111111-1111-4111-8111-111111111111`, number: n + 1, status, path: '/',
      author: 'Reviewer', author_id: 'reviewer', owner_id: 'reviewer', revision: 1, target_revision: 1,
      title: ['Make the next step clearer', 'Which photo is approved?', 'Review the revised heading', ''][n],
      body: n === 3 ? '<img src=x onerror="window.injected=true"> This should be text.' : 'The ticket keeps its existing conversation, files, and editing controls.',
      created_at: '2026-12-03T12:00:00Z', files: [], activity: [],
      target: { selector: '#target' + n, x: .5, y: .5 }
    }));
    const sharedReply = n => ({ id: `reply-${n}`, kind: 'reply', created_at: `2026-12-03T12:0${n}:00Z`, payload: { author: n === 2 ? 'Sam' : 'Alex', author_id: n === 2 ? 'sam' : 'alex', body: 'Shared reply ' + n + ': ' + 'Comment detail. '.repeat(18) } });
    items[0].activity = [sharedReply(1)];
    items[1].visibility = 'private'; items[1].activity = [sharedReply(1), sharedReply(2)];
    items[2].visibility = 'private'; items[2].target.selector = '';
    items[3].number = 12345;
    let writes = 0;
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await context.route(base + '/**', route => {
      const request = route.request(), url = new URL(request.url());
      if (/\/brand\/pushpin-logo(?:-dark)?\.png$/.test(url.pathname)) return route.fulfill({ contentType: 'image/png', body: fs.readFileSync('assets/brand/' + url.pathname.split('/').pop()) });
      if (url.pathname.endsWith('.css')) return route.fulfill({ contentType: 'text/css', body: fs.readFileSync('assets/review.css', 'utf8') });
      if (url.pathname.endsWith('.woff2')) return route.fulfill({ contentType: 'font/woff2', body: fs.readFileSync('assets/fonts/' + url.pathname.split('/').pop()) });
      if (url.pathname.startsWith('/api/')) {
        const issue = items.find(item => url.pathname.includes(item.id));
        if (url.pathname.endsWith('/target')) {
          writes++; const body = request.postDataJSON(); assert.equal(body.revision, issue.target_revision);
          issue.target = body.target; issue.target_revision++; issue.revision++;
        }
        return route.fulfill({ json: url.pathname === '/api/issues' ? { issues: items, total: items.length, page: 1, project_counts: { open: 4, closed: 0, contains_private: false }, status_counts: { todo: 2, needs_info: 1, doing: 0, review: 1, done: 0 } } : issue || {} });
      }
      return route.fulfill({ contentType: 'text/html', body: `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f5f3ee;color:#20242b;font-family:system-ui;min-height:1500px"><main style="max-width:1040px;margin:auto;padding:48px 28px"><h1 style="font-size:44px;margin:0">A clearer website, together.</h1><p>Sticky note experiment · synthetic review fixture</p><section style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:140px 120px;padding:100px 10px">${items.map((item,n) => `<article id="target${n}" style="height:180px;border-bottom:1px solid #ccc"><h2>Review area ${n + 1}</h2><p>The note stays connected to this content.</p></article>`).join('')}</section><a id="destination" href="/do-not-navigate" style="position:absolute;top:490px;left:70%;width:24%;box-sizing:border-box;padding:30px;background:#e6e1d6">A new location for this ticket</a></main><script>window.FeedbackPressConfig={api:'${base}/api/',home:'${base}',css:'${base}/review.css',nonce:'test',userName:'Reviewer',authorId:'reviewer'};</script><script>${fs.readFileSync('assets/review.js', 'utf8')}</script></body></html>` });
    });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    const note = n => page.locator(`[data-pin-issue="${items[n].id}"]`);
    await note(0).waitFor();
    assert.ok(await note(0).evaluate(node => node.classList.contains('classic-pin')), 'Fresh browsers default to numbered dots');
    await page.getByRole('button', { name: 'View issues', exact: true }).click();
    assert.equal(await page.locator('[data-setting=markers]').getAttribute('data-value'), 'pins');
    await page.locator('[data-setting=markers]').click();
    await page.getByRole('button', { name: 'Dismiss issues', exact: true }).click();
    await page.reload(); await note(0).waitFor();
    assert.ok(await note(0).evaluate(node => node.classList.contains('sticky-note')), 'An explicit sticky-note preference survives reload');
    await page.evaluate(() => Promise.all([document.fonts.ready, document.fonts.load('700 16px "Pushpin Nunito"')]));
    assert.equal(await note(0).locator('.sticky-title').textContent(), items[0].title);
    assert.equal(await note(0).locator('.pin-number').textContent(), '1');
    const artworkIds = await page.locator('.pin-art [id]').evaluateAll(nodes => nodes.map(node => node.id));
    assert.equal(new Set(artworkIds).size, artworkIds.length, 'Each pin owns its gradient and filter IDs');
    const headInk = n => note(n).locator('.pin-art [id$="-radialGradient4061"] stop').first().evaluate(node => getComputedStyle(node).stopColor);
    assert.notEqual(await headInk(0), await headInk(1), 'SVG shading follows each pin’s own status');
    const largeNumber = await note(3).locator('.pin-cap').boundingBox(), largeHead = await note(3).locator('[data-pin-part=head]').boundingBox();
    assert.ok(largeNumber.x >= largeHead.x && largeNumber.x + largeNumber.width <= largeHead.x + largeHead.width, 'Long issue numbers fit on the pin head');
    assert.equal(await note(0).locator('.pin-art image').count(), 0, 'Pushpins remain vector artwork');
    assert.equal(await note(0).locator('.sticky-privacy').isVisible(), false, 'Shared issues do not get a private marker');
    for (const n of [1, 2]) {
      assert.equal(await note(n).locator('.sticky-privacy').isVisible(), true, 'Private element and page notes share the privacy marker');
      assert.equal(await note(n).locator('.sticky-privacy').textContent(), 'Private');
      assert.equal(await note(n).locator('.sticky-privacy svg').count(), 1);
      assert.match(await note(n).getAttribute('aria-description'), /Private issue\. Only you can read this issue\./);
    }
    assert.equal(await note(1).locator('.sticky-reply-count').textContent(), '2');
    const privacyBounds = await note(1).locator('.sticky-privacy').boundingBox(), countBounds = await note(1).locator('.sticky-replies').boundingBox();
    assert.ok(privacyBounds.x + privacyBounds.width + 8 <= countBounds.x, 'Privacy and reply metadata have separate space');
    assert.equal(await note(3).locator('img').count(), 0);
    assert.equal(await note(3).locator('.sticky-title').textContent(), items[3].body);
    assert.equal(await page.evaluate(() => Boolean(window.injected)), false);
    const fills = await page.locator('.sticky-paper').evaluateAll(nodes => nodes.map(node => getComputedStyle(node).backgroundColor));
    assert.notEqual(fills[0], fills[1]); assert.notEqual(fills[1], fills[2]);
    assert.equal(await note(0).locator('.sticky-title').evaluate(node => getComputedStyle(node).fontSize), '16px');
    assert.equal(await note(0).locator('.sticky-title').evaluate(node => getComputedStyle(node).webkitLineClamp), '3');
    assert.equal(await note(0).locator('.sticky-title').evaluate(node => getComputedStyle(node).textAlign), 'center');
    assert.equal(await note(0).locator('.sticky-title').evaluate(node => getComputedStyle(node).textWrap), 'balance');
    assert.equal(await note(0).locator('.sticky-author .author-avatar').count(), 1);
    assert.equal(await note(2).locator('.sticky-author .author-avatar').count(), 1);
    assert.equal(await note(0).locator('.sticky-replies').getAttribute('data-tooltip'), 'Open latest comment by Alex');
    assert.equal(await note(0).locator('.sticky-reply-count').textContent(), '1');
    assert.equal(await note(0).locator('.sticky-replies').isVisible(), true);
    assert.equal(await note(2).locator('.sticky-replies').isVisible(), false);
    const titleBounds = await note(0).locator('.sticky-title').boundingBox(), pinBounds = await note(0).locator('.pin-number').boundingBox();
    assert.ok(titleBounds.y >= pinBounds.y + pinBounds.height + 4, 'The pin never covers the heading');
    const replyBounds = await note(0).locator('.sticky-replies').boundingBox();
    assert.ok(titleBounds.y + titleBounds.height <= replyBounds.y - 4, 'The heading leaves clear space for the reply summary');
    const cdp = await context.newCDPSession(page); await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const { nodes } = await cdp.send('DOM.getFlattenedDocument', { depth: -1, pierce: true });
    const titleNode = nodes.find(node => node.attributes?.some((value, index) => index % 2 === 0 && value === 'class' && node.attributes[index + 1] === 'sticky-title'));
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId: titleNode.nodeId });
    assert.ok(fonts.some(font => font.isCustomFont && font.glyphCount > 0 && font.familyName.includes('Nunito')), JSON.stringify(fonts));
    fs.mkdirSync('.impeccable/review', { recursive: true });
    await page.screenshot({ path: '.impeccable/review/desktop.png', fullPage: true });
    const angle = await note(0).evaluate(node => parseFloat(node.style.getPropertyValue('--note-angle')));
    assert.ok(angle >= -1.5 && angle <= 1.5);
    const hoverPin = await note(0).locator('.pin-number').boundingBox();
    await note(0).hover(); assert.equal(await page.getByRole('tooltip').isVisible(), false);
    assert.equal(await note(0).locator('.sticky-sheet').evaluate(node => getComputedStyle(node, '::after').opacity), '1');
    assert.equal(await note(0).locator('.sticky-sheet').evaluate(node => getComputedStyle(node).transitionDuration), '0s');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await note(0).evaluate(async node => {
      getComputedStyle(node.querySelector('.sticky-sheet')).transform;
      await Promise.all(node.getAnimations({ subtree: true }).map(animation => animation.finished));
    });
    const hoverMatrix = await note(0).locator('.sticky-sheet').evaluate(node => { const matrix = new DOMMatrixReadOnly(getComputedStyle(node).transform); return { scale: matrix.a, depth: matrix.m23, perspective: matrix.m34, x: matrix.e, y: matrix.f }; });
    assert.ok(hoverMatrix.scale > 1.07 && hoverMatrix.depth > 0 && hoverMatrix.perspective < 0, 'The paper hinges toward the viewer and grows');
    assert.equal(hoverMatrix.x, 0); assert.equal(hoverMatrix.y, 0, 'The lift does not slide the note upward');
    assert.deepEqual(await note(0).locator('.pin-number').boundingBox(), hoverPin, 'Hover leaves the pin planted');
    assert.equal(await note(0).locator('.sticky-content').evaluate(node => getComputedStyle(node).transform), 'none', 'Hovered text is painted at native resolution outside the accelerated paper');
    assert.equal(await note(0).locator('.sticky-content').evaluate(node => getComputedStyle(node).willChange), 'auto');
    assert.equal(await note(0).locator('.sticky-title').evaluate(node => getComputedStyle(node).filter), 'none');
    assert.equal(await note(0).evaluate(node => parseFloat(node.style.getPropertyValue('--note-angle'))), angle, 'Hover does not reroll the resting angle');
    await page.screenshot({ path: '.impeccable/review/paper-hover.png', fullPage: true });
    await page.mouse.move(700, 200);
    await note(0).evaluate(node => node.getAnimations({ subtree: true }).forEach(animation => animation.finish()));
    const restingPaper = await note(0).locator('.sticky-sheet').evaluate(node => getComputedStyle(node).transform);
    await note(0).hover();
    await note(0).evaluate(node => node.getAnimations({ subtree: true }).forEach(animation => { animation.pause(); animation.currentTime = 75; }));
    assert.deepEqual(await note(0).locator('.pin-number').boundingBox(), hoverPin, 'The pin stays fixed during the lift');
    assert.equal(await note(0).locator('.sticky-content').evaluate(node => getComputedStyle(node).transitionDuration.split(',')[0].trim()), '0.3s', 'Lettering straightens with the paper instead of snapping');
    await page.screenshot({ path: '.impeccable/review/paper-hover-mid.png', fullPage: true });
    // Leaving and immediately re-entering reverses the current transition, without queued keyframes.
    await note(0).evaluate(node => node.getAnimations({ subtree: true }).forEach(animation => animation.play()));
    await page.mouse.move(700, 200); await note(0).hover(); await page.mouse.move(700, 200);
    await note(0).evaluate(node => node.getAnimations({ subtree: true }).forEach(animation => animation.finish()));
    assert.equal(await note(0).locator('.sticky-sheet').evaluate(node => getComputedStyle(node).transform), restingPaper);
    assert.deepEqual(await note(0).locator('.pin-number').boundingBox(), hoverPin);
    await note(0).hover(); await note(0).evaluate(node => node.getAnimations({ subtree: true }).forEach(animation => animation.finish()));
    await note(2).hover();
    await note(2).evaluate(async node => { getComputedStyle(node.querySelector('.sticky-sheet')).transform; await Promise.all(node.getAnimations({ subtree: true }).map(animation => animation.finished)); });
    assert.equal(await page.locator('.page-note-pins').evaluate(node => getComputedStyle(node).overflow), 'visible', 'A fitting page-note stack must not crop the lifted paper or shadow');
    await page.screenshot({ path: '.impeccable/review/page-note-hover.png' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await note(0).locator('.sticky-paper').evaluate(node => getComputedStyle(node).transform), 'none');
    await page.keyboard.press('Tab');
    // Click expands into the real ticket UI, preserving identity and text; closing restores paper.
    items[0].activity.push(sharedReply(2)); items[0].revision++;
    const beforeFirstOpen = await note(0).locator('.pin-number').boundingBox();
    await note(0).click(); const popup = page.getByRole('region', { name: 'Issue details', exact: true }); await popup.waitFor();
    assert.equal(await note(0).locator('.sticky-title').isVisible(), false);
    assert.deepEqual(await note(0).locator('.pin-number').boundingBox(), beforeFirstOpen, 'Opening a pin must not open the sidebar or resize the site');
    assert.equal(await page.getByRole('button', { name: 'View issues', exact: true }).getAttribute('aria-expanded'), 'false');
    await page.screenshot({ path: '.impeccable/review/pin-open-no-sidebar.png', fullPage: true });
    const paperPoint = await note(0).boundingBox();
    assert.equal(await page.evaluate(({x,y}) => document.elementFromPoint(x+20,y+100)?.id === 'feedbackpress-root', paperPoint), false, 'Hidden paper must pass clicks through to the site');
    assert.equal(await note(0).evaluate(node => getComputedStyle(node).outlineStyle), 'none', 'Pointer click does not inherit the keyboard outline');
    await note(0).locator('.sticky-reply-count').filter({ hasText: '2' }).waitFor({ state: 'attached' });
    assert.equal(await note(0).locator('.sticky-replies').getAttribute('data-tooltip'), 'Open latest comment by Sam', 'Last commenter updates with new replies');
    await popup.getByRole('button', { name: 'Dismiss issue', exact: true }).click();
    await page.setViewportSize({ width: 1440, height: 480 });
    await note(0).locator('.sticky-replies').click(); await popup.waitFor();
    await page.waitForFunction(() => document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.issue-thread').scrollTop > 0);
    await popup.getByRole('button', { name: 'Dismiss issue', exact: true }).click();
    await note(0).focus(); await page.keyboard.press('End'); await popup.waitFor();
    await page.waitForFunction(() => document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.issue-thread').scrollTop > 0);
    await page.setViewportSize({ width: 1440, height: 900 });

    await page.getByRole('button', { name: 'View issues', exact: true }).click();
    const brand = page.getByRole('complementary', { name: 'Issues', exact: true }).getByRole('img', { name: 'Pushpin', exact: true });
    await brand.evaluate(node => node.decode()); assert.equal(await brand.count(), 1);
    const sidebarRow = page.locator(`[data-issue="${items[0].id}"]`);
    await page.waitForFunction(() => document.querySelector('#feedbackpress-root').shadowRoot.querySelector('[data-pin-issue="11111111-1111-4111-8111-111111111111"] .sticky-replies').dataset.tooltip === 'Open latest comment by Sam');
    assert.equal(await note(0).locator('.sticky-author .author-avatar svg').evaluate(node => node.outerHTML), await sidebarRow.locator('.row-author .author-avatar svg').evaluate(node => node.outerHTML));
    assert.equal(await note(0).locator('.sticky-replies .author-avatar svg').evaluate(node => node.outerHTML), await sidebarRow.locator('.row-commenter .author-avatar svg').evaluate(node => node.outerHTML));

    assert.ok(await brand.evaluate(node => node.naturalWidth > 0));
    assert.equal(await popup.getByRole('textbox', { name: 'Reply', exact: true }).isVisible(), true);
    assert.equal(await popup.getByText(items[0].title, { exact: true }).isVisible(), true);
    assert.equal(await popup.evaluate(node => node.getAnimations().length), 0);
    await page.getByText('4 open issues', { exact: true }).waitFor(); await page.screenshot({ path: '.impeccable/review/open.png', fullPage: true });
    await popup.getByRole('button', { name: 'Dismiss issue', exact: true }).click();
    assert.equal(await note(0).locator('.sticky-title').isVisible(), true);
    const anchoredPin = await note(0).locator('.pin-number').boundingBox();
    await note(0).locator('.pin-number').click(); await popup.waitFor();
    assert.deepEqual(await note(0).locator('.pin-number').boundingBox(), anchoredPin, 'Opening an element issue keeps the pin in place');
    await popup.getByRole('button', { name: 'Dismiss issue', exact: true }).click();
    assert.deepEqual(await note(0).locator('.pin-number').boundingBox(), anchoredPin, 'Closing restores the paper without moving the pin');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const returnSurface = page.locator('.issue-popup');
    const pauseReturn = (issueId = items[0].id) => returnSurface.evaluate((node, id) => {
      window.fixtureReturnReady = false;
      const pause = () => {
        if (!node.hasAttribute('data-returning') || !node.getAnimations().length) return requestAnimationFrame(pause);
        const pin = node.getRootNode().querySelector(`[data-pin-issue="${id}"]`);
        for (const animation of [...node.getAnimations(), ...pin.getAnimations({ subtree: true })]) { animation.pause(); animation.currentTime = 0; }
        window.fixtureReturnReady = true;
      };
      requestAnimationFrame(pause);
    }, issueId);
    await note(0).locator('.pin-number').click(); await popup.waitFor();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await returnSurface.evaluate(node => node.getAnimations().forEach(animation => animation.finish()));
    await pauseReturn(); await page.mouse.click(600, 160); await page.waitForFunction(() => window.fixtureReturnReady);
    assert.equal(await returnSurface.getAttribute('aria-hidden'), 'true');
    assert.equal(await returnSurface.evaluate(node => node.inert && node.hidden), true, 'Closing ends interaction and selection immediately');
    assert.deepEqual(await note(0).locator('.pin-number').boundingBox(), anchoredPin);
    await page.screenshot({ path: '.impeccable/review/issue-return-start.png' });
    for (const target of [returnSurface, note(0)]) await target.evaluate(node => node.getAnimations({ subtree: true }).forEach(animation => animation.currentTime = 110));
    assert.ok(await returnSurface.evaluate(node => parseFloat(getComputedStyle(node).opacity) > 0 && parseFloat(getComputedStyle(node).opacity) < 1), 'The card remains visible midway through its return');
    assert.deepEqual(await note(0).locator('.pin-number').boundingBox(), anchoredPin, 'Return animation never moves the pin');
    await page.screenshot({ path: '.impeccable/review/issue-return-mid.png' });
    for (const target of [returnSurface, note(0)]) await target.evaluate(node => node.getAnimations({ subtree: true }).forEach(animation => animation.finish()));
    await page.locator('.issue-popup[data-returning]').waitFor({ state: 'detached' });
    assert.equal(await returnSurface.isVisible(), false);
    assert.equal(await note(0).locator('.sticky-content').evaluate(node => getComputedStyle(node).opacity), '1');
    await page.screenshot({ path: '.impeccable/review/issue-return-end.png' });
    // Reopening during return must cancel the old completion rather than hide the new conversation.
    await note(0).locator('.pin-number').click(); await popup.waitFor();
    await pauseReturn(); await popup.getByRole('button', { name: 'Dismiss issue', exact: true }).click(); await page.waitForFunction(() => window.fixtureReturnReady);
    await note(0).locator('.pin-number').click(); await popup.waitFor();
    assert.equal(await returnSurface.getAttribute('data-returning'), null);
    assert.equal(await returnSurface.evaluate(node => node.inert), false);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await popup.getByRole('button', { name: 'Dismiss issue', exact: true }).click();
    assert.equal(await returnSurface.isVisible(), false, 'Reduced motion restores the note immediately');
    await page.keyboard.press('Escape');
    // Drag from the paper, away from the pin: the grip and actual numbered anchor retain their offset.
    const paper = await note(0).boundingBox(), badge = await note(0).locator('.pin-number').boundingBox();
    const start = { x: paper.x + 24, y: paper.y + 70 }, destination = await page.locator('#destination').boundingBox();
    const dx = destination.x + 100 - (badge.x + badge.width / 2), dy = destination.y + 60 - (badge.y + badge.height / 2);
    await page.mouse.move(start.x, start.y); await page.mouse.down(); await page.mouse.move(start.x + dx, start.y + dy, { steps: 10 });
    const during = await note(0).boundingBox();
    assert.ok(Math.abs(during.x - paper.x - dx) < 2); assert.ok(Math.abs(during.y - paper.y - dy) < 2);
    const saved = page.waitForResponse(response => response.url().endsWith('/target')); await page.mouse.up(); await saved; await page.waitForFunction(() => !document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.pin').disabled);
    assert.equal(writes, 1); assert.equal(items[0].target.selector, '#destination'); assert.equal(page.url(), base + '/#feedbackpress=' + items[0].id);
    await page.reload(); await note(0).waitFor();
    assert.equal(await note(0).locator('.sticky-title').textContent(), items[0].title);
    // Keyboard activation and reduced-motion guard, followed by responsive/dark captures.
    await page.keyboard.press('Tab'); await note(1).focus();
    assert.notEqual(await note(1).evaluate(node => getComputedStyle(node).outlineStyle), 'none', 'Keyboard focus remains visible');
    await page.keyboard.press('Enter'); await popup.waitFor();
    assert.equal(await popup.getByText(items[1].title, { exact: true }).isVisible(), true);
    await page.keyboard.press('Escape');
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme });
      for (const width of [390, 320]) {
        await page.setViewportSize({ width, height: 844 });
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        const bounds = await note(1).boundingBox(); assert.ok(bounds.x >= 4 && bounds.x + bounds.width <= width - 4, 'Paper stays inside the viewport');
        await page.screenshot({ path: `.impeccable/review/${width}-${scheme}.png`, fullPage: true });
        const mobileAnchor = await note(1).locator('.pin-number').boundingBox();
        await note(1).locator('.pin-number').click(); await popup.waitFor();
        assert.deepEqual(await note(1).locator('.pin-number').boundingBox(), mobileAnchor, 'Mobile opening preserves the visible pin');
        await page.screenshot({ path: `.impeccable/review/pin-open-${width}-${scheme}.png`, fullPage: true });
        if (width === 390 && scheme === 'light') {
          await page.emulateMedia({ reducedMotion: 'no-preference' }); await pauseReturn(items[1].id);
          await popup.getByRole('button', { name: 'Dismiss issue', exact: true }).click(); await page.waitForFunction(() => window.fixtureReturnReady);
          for (const target of [returnSurface, note(1)]) await target.evaluate(node => node.getAnimations({ subtree: true }).forEach(animation => animation.currentTime = 110));
          assert.deepEqual(await note(1).locator('.pin-number').boundingBox(), mobileAnchor, 'Mobile return preserves the pin');
          await page.screenshot({ path: '.impeccable/review/issue-return-mobile-mid.png' });
          for (const target of [returnSurface, note(1)]) await target.evaluate(node => node.getAnimations({ subtree: true }).forEach(animation => animation.finish()));
          await page.locator('.issue-popup[data-returning]').waitFor({ state: 'detached' });
          await page.screenshot({ path: '.impeccable/review/issue-return-mobile-end.png' });
          await page.emulateMedia({ reducedMotion: 'reduce' });
        } else await popup.getByRole('button', { name: 'Dismiss issue', exact: true }).click();
        await page.getByRole('button', { name: 'View issues', exact: true }).click();
        const sidebar = page.getByRole('complementary', { name: 'Issues', exact: true }), logo = sidebar.getByRole('img', { name: 'Pushpin', exact: true });
        await logo.evaluate(node => node.decode());
        assert.ok(await logo.evaluate(node => node.naturalWidth > 0));
        assert.equal(await logo.evaluate(node => getComputedStyle(node).filter.includes('invert(1)')), scheme === 'dark');
        assert.ok(await sidebar.evaluate(node => node.scrollWidth <= node.clientWidth));
        await page.screenshot({ path: `.impeccable/review/sidebar-${width}-${scheme}.png`, fullPage: true });
        await page.keyboard.press('Escape');
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 }); await page.emulateMedia({ colorScheme: 'light' });
    await page.getByRole('button', { name: 'View issues', exact: true }).click();
    const markers = page.locator('[data-setting=markers]');
    assert.equal(await markers.getAttribute('data-value'), 'sticky');
    const savedTargets = JSON.stringify(items.map(item => item.target));
    const markerCenter = async () => note(0).locator('.pin-number').evaluate(node => { const r = node.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    const stickyCenter = await markerCenter();
    await markers.click();
    assert.equal(await note(0).locator('.sticky-content').isVisible(), false);
    assert.equal(await note(0).locator('.pin-art').isVisible(), false);
    assert.equal(await note(0).locator('.pin-cap').textContent(), '1');
    assert.deepEqual(await markerCenter(), stickyCenter, 'Changing marker style keeps the saved anchor');
    assert.equal(await note(2).getAttribute('class').then(value => value.includes('classic-pin')), true, 'Page notes switch too');
    assert.equal(await note(3).locator('.pin-cap').textContent(), '12345');
    await page.screenshot({ path: '.impeccable/review/marker-style-desktop.png' });
    await page.reload(); await note(0).waitFor();
    assert.equal(await page.locator('[data-setting=markers]').getAttribute('data-value'), 'pins', 'Marker preference survives reload');
    await note(0).locator('.pin-number').click(); await popup.waitFor();
    assert.equal(await popup.getByText(items[0].title, { exact: true }).isVisible(), true);
    await popup.getByRole('button', { name: 'Dismiss issue', exact: true }).click();
    await page.setViewportSize({ width: 390, height: 844 });
    if (!await markers.isVisible()) await page.getByRole('button', { name: 'View issues', exact: true }).click();
    assert.equal(await markers.isEnabled(), true, 'Marker preference remains usable on mobile');
    await page.screenshot({ path: '.impeccable/review/marker-style-mobile.png' });
    await markers.click();
    assert.equal(await note(0).getAttribute('class').then(value => value.includes('sticky-note')), true);
    assert.equal(JSON.stringify(items.map(item => item.target)), savedTargets, 'Presentation changes never alter targets');
    assert.equal(writes, 1, 'Only the earlier deliberate drag writes data');
    assert.deepEqual(errors, []);
    console.log('PASS Sticky titles/numbers, own status colors, safe text fallback, clamp/type, click-to-editor and restore, reduced motion, keyboard opening, paper drag grip/anchor persistence, link-drop protection and responsive captures.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
