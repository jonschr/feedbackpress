// Browser -> actual PHP listing code, using synthetic snapshots only.
const {chromium}=require('playwright'),fs=require('node:fs'),{spawnSync}=require('node:child_process'),assert=require('node:assert/strict');
const fixture=require('./fixtures/list-orders.json');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const base='https://feedbackpress.test',context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce',locale:'en-US',timezoneId:'America/Chicago',hasTouch:process.env.FEEDBACKPRESS_TOUCH==='1'}),items=structuredClone(fixture.items),errors=[],requests=[];let delay=0,syncs=0;
 await context.route(base+'/**',async route=>{const req=route.request(),u=new URL(req.url());
  if(u.pathname.endsWith('/brand/pushpin-logo.png'))return route.fulfill({body:fs.readFileSync('assets/brand/pushpin-logo.png'),contentType:'image/png'});
  if(u.pathname.endsWith('.woff2'))return route.fulfill({body:fs.readFileSync('assets/fonts/InterVariable.woff2'),contentType:'font/woff2'});
  if(u.pathname.endsWith('.css'))return route.fulfill({body:fs.readFileSync('assets/review.css','utf8'),contentType:'text/css'});
  if(u.pathname==='/api/issues'){
   const params=Object.fromEntries(u.searchParams);requests.push(params);if(delay)await new Promise(r=>setTimeout(r,delay));
   const result=spawnSync('php',['tests/list-orders.php','serve'],{input:JSON.stringify({items,params}),encoding:'utf8'});assert.equal(result.status,0,result.stderr);return route.fulfill({json:JSON.parse(result.stdout)});
  }
  if(u.pathname==='/api/sync/activity'){syncs++;return route.fulfill({json:{issues:structuredClone(items),new_issues:items.map(i=>i.id),cursor:syncs}})}
  if(u.pathname.startsWith('/api/issues/'))return route.fulfill({json:items.find(i=>u.pathname.includes(i.id))});
  return route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body><a id="another-page" style="display:block;margin:100px 180px 0" href="/?page_id=2&view=full">Sample Page</a><div id="target" style="margin:180px">Target</div><script>window.FeedbackPressConfig={home:'${base}',api:'${base}/api/',css:'${base}/review.css',userName:'Reviewer',nonce:'fixture',activitySync:true}</script><script>${fs.readFileSync('assets/review.js','utf8')}</script><script>window.listViewBoot={rows:[...document.querySelector('#feedbackpress-root').shadowRoot.querySelectorAll('.issue-row')].map(n=>n.dataset.issue),counts:[...document.querySelector('#feedbackpress-root').shadowRoot.querySelectorAll('[data-count-status]')].map(n=>n.textContent)}</script>`});
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/b/');await page.getByRole('button',{name:'View issues',exact:true}).click();
 const panel=page.getByRole('complementary',{name:'Issues',exact:true}),view=panel.getByLabel('Issue page view'),order=panel.getByLabel('Order issues'),filter=panel.getByRole('button',{name:'Filter statuses'});
 const dateGroups={
  created_asc:[['Created on November 1, 2026',[1]],['Created on November 2, 2026',[2]],['Created on November 3, 2026',[3]],['Created on November 4, 2026',[4]]],
  created_desc:[['Created on November 4, 2026',[4]],['Created on November 3, 2026',[3]],['Created on November 2, 2026',[2]],['Created on November 1, 2026',[1]]],
  updated_asc:[['Last edited on November 3, 2026',[3]],['Last edited on November 4, 2026',[2]],['Last edited on November 5, 2026',[1]],['Last edited on November 6, 2026',[4]]],
  updated_desc:[['Last edited on November 6, 2026',[4]],['Last edited on November 5, 2026',[1]],['Last edited on November 4, 2026',[2]],['Last edited on November 3, 2026',[3]]],
  completed_asc:[['Completed on November 4, 2026',[3]],['Completed on November 5, 2026',[4]],['Completed on November 6, 2026',[1]],['Date unavailable',[2]]],
  completed_desc:[['Completed on November 6, 2026',[1]],['Completed on November 5, 2026',[4]],['Completed on November 4, 2026',[3]],['Date unavailable',[2]]]
 };
 const groups=()=>panel.locator('.date-group').evaluateAll(nodes=>nodes.map(node=>[node.querySelector('.date-heading').textContent,[...node.querySelectorAll('.row-number')].map(n=>Number(n.textContent))]));
 const rows=async numbers=>{await page.waitForFunction(numbers=>{const root=document.querySelector('#feedbackpress-root').shadowRoot;return root.querySelector('.issue-list')?.getAttribute('aria-busy')==='false'&&JSON.stringify([...root.querySelectorAll('.issue-row .row-number')].map(n=>Number(n.textContent)))===JSON.stringify(numbers)},numbers)};
 await rows([2]);assert.equal(await view.inputValue(),'list');assert.equal(await order.inputValue(),'updated_desc');assert.equal(await panel.locator('.page-heading').count(),0);assert.deepEqual(await groups(),[['Last edited on November 4, 2026',[2]]]);
 assert.ok(requests.some(r=>r.order==='updated_desc'&&r.group==='none'&&!r.path));
 await panel.getByRole('checkbox',{name:'Done',exact:true}).check();await rows(fixture.flat.updated_desc);assert.deepEqual(await groups(),dateGroups.updated_desc);await panel.getByRole('checkbox',{name:'Done',exact:true}).uncheck();await rows([2]);
 const legacy=await context.newPage();await legacy.addInitScript(base=>sessionStorage.setItem('feedbackpress-view:'+base,JSON.stringify({sort:'created_desc',scope:'all',grouping:'page'})),base);await legacy.goto(base+'/b/');await legacy.getByRole('button',{name:'View issues',exact:true}).click();assert.equal(await legacy.getByLabel('Order issues').inputValue(),'created_desc');assert.equal(await legacy.getByLabel('Issue page view').inputValue(),'paged');await legacy.close();
 await order.selectOption('created_asc');await view.selectOption('paged');await rows([2]);await page.reload();await rows([2]);assert.equal(await view.inputValue(),'paged');assert.equal(await order.inputValue(),'created_asc');
 const revisit=await context.newPage();await revisit.goto(base+'/b/');await revisit.getByRole('button',{name:'View issues',exact:true}).click();assert.equal(await revisit.getByLabel('Issue page view').inputValue(),'paged');assert.equal(await revisit.getByLabel('Order issues').inputValue(),'created_asc');await revisit.close();
 await view.selectOption('list');await rows([2]);await page.reload();await rows([2]);assert.equal(await view.inputValue(),'list');assert.deepEqual(await view.locator('option').allTextContents(),['Issues by date','Issues by page','Current page']);assert.equal(await order.inputValue(),'created_asc');assert.ok(requests.some(r=>!r.path));
 if(await filter.getAttribute('aria-expanded')!=='true')await filter.click();await filter.focus();await panel.getByRole('checkbox',{name:'Done',exact:true}).check();await page.keyboard.press('Escape');await rows([1,2,3,4]);assert.equal(await order.locator('option').count(),6);assert.equal((await order.boundingBox()).width,32);await page.evaluate(()=>addEventListener('keydown',event=>{window.orderKey={key:event.key,prevented:event.defaultPrevented}},{once:true}));await order.focus();await order.press('ArrowDown');assert.deepEqual(await page.evaluate(()=>orderKey),{key:'ArrowDown',prevented:false});await order.selectOption('created_desc');await rows(fixture.flat.created_desc);assert.equal(await order.inputValue(),'created_desc');await order.hover();await page.getByRole('tooltip').getByText('Order issues: Created: newest first',{exact:true}).waitFor();await order.selectOption('created_asc');await rows([1,2,3,4]);
 for(const groupValue of ['list','paged','current']){
  for(const [sort,numbers] of Object.entries(fixture.flat)){
   await view.selectOption(groupValue);
   await order.selectOption(sort);assert.equal(await view.inputValue(),'list');await rows(numbers);assert.equal(await panel.locator('.page-heading').count(),0);assert.deepEqual(await groups(),dateGroups[sort]);
   const query=requests.filter(r=>r.order===sort&&r.group==='none'&&!r.path).at(-1);assert.ok(query,'Ordering must request an all-page flat list');assert.equal(query.page,'1');
   // Choosing a page view again must retain the selected chronology.
   await view.selectOption(groupValue);await rows(groupValue==='list'?numbers:groupValue==='current'?numbers.filter(n=>n%2===1):fixture.grouped[sort]);if(groupValue==='paged')assert.equal(await panel.locator('.date-group').count(),0);else assert.deepEqual(await groups(),dateGroups[sort].map(([label,ids])=>[label,ids.filter(n=>groupValue==='list'||n%2===1)]).filter(([,ids])=>ids.length));
  }
 }
 const completionVisit=await context.newPage();await completionVisit.goto(base+'/b/');await completionVisit.getByRole('button',{name:'View issues',exact:true}).click();assert.equal(await completionVisit.getByLabel('Order issues').inputValue(),'completed_desc');assert.equal(await completionVisit.locator('[data-filter-status=done]').isChecked(),true);await completionVisit.close();
 if(await filter.getAttribute('aria-expanded')!=='true')await filter.click();await filter.focus();assert.equal(await panel.locator('[data-count-status=todo]').textContent(),'0');assert.equal(await panel.locator('[data-count-status=done]').textContent(),'2');await page.keyboard.press('Escape');
 await page.locator('#target').click({position:{x:5,y:5}});
 const sync=async()=>{const before=syncs;await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+61000;document.dispatchEvent(new Event('visibilitychange'))});await page.waitForResponse(r=>new URL(r.url()).pathname==='/api/sync/activity');assert.ok(syncs>before);await page.waitForTimeout(50)};
 await sync();items.push({...items[1],id:'00000005-1111-4111-8111-111111111111',number:5,title:'Foreign page new issue'});await sync();await rows([1,3]);if(await filter.getAttribute('aria-expanded')!=='true')await filter.click();await filter.focus();assert.equal(await panel.locator('[data-count-status=todo]').textContent(),'0');await page.keyboard.press('Escape');
 delay=500;await page.locator('#another-page').click();await page.waitForURL(base+'/?page_id=2&view=full');await rows([4,2,5]);const boot=await page.evaluate(()=>listViewBoot);assert.deepEqual(boot.rows,[]);assert.ok(boot.counts.every(v=>!v||v==='…'));assert.equal(await view.inputValue(),'current');assert.equal(await panel.locator('.page-heading').count(),0);assert.equal(await order.inputValue(),'completed_desc');assert.equal(await panel.locator('.outside-filter').count(),0);
 await view.selectOption('paged');await rows([4,2,5,1,3]);delay=500;await order.selectOption('updated_asc');assert.equal(await view.inputValue(),'list','The page-view control changes before the delayed response');await rows([3,2,5,1,4]);await page.reload();await rows([3,2,5,1,4]);assert.equal(await view.inputValue(),'list');assert.equal(await order.inputValue(),'updated_asc');
 for(const width of [1280,390,320]){await page.setViewportSize({width,height:900});await panel.waitFor();assert.ok(await panel.evaluate(n=>n.scrollWidth<=n.clientWidth));assert.equal(await panel.locator('.filters').count(),1);const controls=await panel.locator('.filters select,.status-filter-trigger').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return{width:r.width,right:r.right,left:r.left}}));await page.screenshot({path:`/tmp/feedbackpress-list-views-${process.env.FEEDBACKPRESS_TOUCH?'touch-':''}${width}.png`});assert.ok(controls.every(r=>r.left>=0&&r.right<=width+1),JSON.stringify({width,controls}))}
 delay=1200;await view.selectOption('current');await page.reload({waitUntil:'domcontentloaded'});assert.deepEqual(await page.evaluate(()=>listViewBoot.rows),[]);await rows([2,5,4]);assert.equal(await view.inputValue(),'current');
 // UTC timestamps on the same UTC day can belong to different local calendar days.
 items.splice(0,items.length,...structuredClone(fixture.items));for(const item of items)item.status='todo';
 items[0].created_at='2026-11-02T05:30:00Z';items[1].created_at='2026-11-02T06:30:00Z';items[2].created_at='2026-11-02T18:00:00Z';items[3].created_at='invalid';delay=0;
 await page.evaluate(()=>sessionStorage.clear());await page.reload();await view.selectOption('list');await order.selectOption('created_asc');await rows([1,2,3,4]);
 assert.deepEqual(await groups(),[['Created on November 1, 2026',[1]],['Created on November 2, 2026',[2,3]],['Date unavailable',[4]]]);
 await order.selectOption('created_desc');await rows([4,3,2,1]);assert.deepEqual(await groups(),[['Date unavailable',[4]],['Created on November 2, 2026',[3,2]],['Created on November 1, 2026',[1]]]);
 await view.selectOption('current');await rows([4,2]);assert.deepEqual(await groups(),[['Date unavailable',[4]],['Created on November 2, 2026',[2]]]);
 // Date folds share page-fold interactions, but remember each timestamp kind separately.
 await page.setViewportSize({width:1280,height:900});
 const dateToggle=label=>panel.getByRole('button',{name:'Toggle issues: '+label,exact:true});
 const created='Created on November 2, 2026';
 await view.selectOption('list');await order.selectOption('created_asc');await rows([1,2,3,4]);
 const dateGroup=panel.locator('.date-group[data-date-key="created_at:2026-11-2"]');
 await dateGroup.locator('.date-heading').click({position:{x:20,y:20}});
 assert.equal(await dateToggle(created).getAttribute('aria-expanded'),'false');
 assert.equal(await dateGroup.locator('.date-rows').evaluate(n=>n.inert),true);
 assert.equal(await dateGroup.locator('.date-rows').getAttribute('aria-hidden'),'true');
 assert.equal(await dateGroup.locator('.issue-open').first().isVisible(),false);
 assert.equal(await dateGroup.locator('.issue-open').count(),2,'Folding keeps both issues in the list');
 await dateToggle(created).focus();await dateToggle(created).press('Enter');assert.equal(await dateToggle(created).getAttribute('aria-expanded'),'true');
 await dateToggle(created).press('Space');assert.equal(await dateToggle(created).getAttribute('aria-expanded'),'false');
 await order.selectOption('created_desc');await rows([4,3,2,1]);assert.equal(await dateToggle(created).getAttribute('aria-expanded'),'false');
 await view.selectOption('current');await rows([4,2]);assert.equal(await dateToggle(created).getAttribute('aria-expanded'),'false');
 await order.selectOption('created_asc');await view.selectOption('current');await rows([2,4]);
 await dateToggle(created).focus();await dateToggle(created).press('ArrowDown');
 await page.getByRole('region',{name:'Issue details',exact:true}).waitFor();assert.equal(await dateToggle(created).getAttribute('aria-expanded'),'true','Navigating into a folded date opens it');
 await panel.locator('[data-issue="'+items[1].id+'"] .issue-open').click();await dateToggle(created).click();
 items[1].updated_at=items[1].created_at;
 await page.reload();await rows([2,4]);assert.equal(await dateToggle(created).getAttribute('aria-expanded'),'false');
 assert.deepEqual(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('feedbackpress-view:https://feedbackpress.test')).collapsedDates),['created_at:2026-11-2']);
 await order.selectOption('updated_asc');await rows([2,3,1,4]);assert.equal(await dateToggle('Last edited on November 2, 2026').getAttribute('aria-expanded'),'true');
 await order.selectOption('created_asc');await rows([1,2,3,4]);assert.equal(await dateToggle(created).getAttribute('aria-expanded'),'false');
 await dateToggle('Date unavailable').click();await order.selectOption('completed_asc');await rows([3,4,1,2]);assert.equal(await dateToggle('Date unavailable').getAttribute('aria-expanded'),'true','Unknown dates are independent across timestamp kinds');
 await order.selectOption('created_asc');await rows([1,2,3,4]);assert.equal(await dateToggle('Date unavailable').getAttribute('aria-expanded'),'false');
 await dateToggle(created).click();await page.emulateMedia({reducedMotion:'no-preference'});
 const animation=await dateGroup.evaluate(group=>{const fold=group.querySelector('.date-rows'),toggle=group.querySelector('.date-toggle'),full=fold.getBoundingClientRect().height;toggle.click();fold.getBoundingClientRect();const closing=fold.getAnimations().find(a=>a.transitionProperty==='grid-template-rows');if(!closing)throw Error('Missing closing transition');closing.pause();closing.currentTime=90;const middle=fold.getBoundingClientRect().height;toggle.click();const reversed=fold.getBoundingClientRect().height;fold.getAnimations().forEach(a=>a.finish());return{full,middle,reversed,restored:fold.getBoundingClientRect().height}});
 assert.ok(animation.middle>0&&animation.middle<animation.full);assert.ok(Math.abs(animation.reversed-animation.middle)<1);assert.ok(Math.abs(animation.restored-animation.full)<1);
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [390,320]){await page.setViewportSize({width,height:900});assert.ok(await panel.locator('.date-heading').evaluateAll(nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth)));await page.screenshot({path:`/tmp/feedbackpress-date-folds-${width}.png`})}
 // A private-only date stays in memory, without saving its timestamp in browser preferences.
 items[0].visibility='private';items[0].created_at='2026-10-01T12:00:00Z';await page.reload();await rows([1,2,3,4]);
 await dateToggle('Created on October 1, 2026').click();assert.equal(await dateToggle('Created on October 1, 2026').getAttribute('aria-expanded'),'false');
 assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('feedbackpress-view:https://feedbackpress.test')).collapsedDates.includes('created_at:2026-10-1')),false);
 console.log('PASS Date folds: whole-header clicks, Enter/Space, inert rows, destination expansion, sort-kind isolation, reverse-order/current-page persistence, reversible animation, reduced motion, private-date persistence exclusion and 390/320px layout.');
 assert.deepEqual(errors,[]);console.log('PASS Last-edited newest-first date default, legacy session choices and cross-tab preferences, all six PHP-backed orders switch each page view to Issues by date with correct day sections, local midnight/invalid/missing dates, immediate control update, persisted view/order, explicit page-view restoration, keyboard/icon sort, null completions, query-specific isolation/counts/background arrivals, 390/320px controls.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
