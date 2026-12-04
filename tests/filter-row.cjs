// Intercepted fixture: compact sidebar grouping and responsive geometry, without live feedback writes.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const base='https://feedbackpress.test',context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce',...(process.env.FEEDBACKPRESS_TOUCH==='1'?{hasTouch:true,isMobile:true}:{})});
 const issue={id:'11111111-1111-4111-8111-111111111111',number:1,title:'Review the header',body:'Fixture',author:'Reviewer',path:'/',status:'todo',revision:1,target:{selector:'#target',x:.5,y:.5},created_at:'2026-12-03T12:00:00Z',files:[],activity:[]};
 await context.route(base+'/**',route=>{const path=new URL(route.request().url()).pathname;
  if(path.endsWith('.css'))return route.fulfill({contentType:'text/css',body:fs.readFileSync('assets/review.css','utf8')});
  if(path.endsWith('/pushpin-logo.png'))return route.fulfill({contentType:'image/png',body:fs.readFileSync('assets/brand/pushpin-logo.png')});
  if(path.endsWith('.woff2'))return route.fulfill({contentType:'font/woff2',body:fs.readFileSync('assets/fonts/'+path.split('/').pop())});
  if(path==='/api/issues')return route.fulfill({json:{issues:[issue],total:1,page:1,project_counts:{open:123,closed:45,contains_private:false}}});
  if(path.startsWith('/api/'))return route.fulfill({json:issue});
  return route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><div id="target" style="margin:160px;height:100px">Target</div><script>window.FeedbackPressConfig={home:'${base}',api:'${base}/api/',css:'${base}/review.css',nonce:'fixture',userName:'Reviewer'};</script><script>${fs.readFileSync('assets/review.js','utf8')}</script>`});
 });
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base);
 await page.getByRole('button',{name:'View issues',exact:true}).click();const panel=page.getByRole('complementary',{name:'Issues',exact:true});
 await panel.locator('.issue-row').waitFor();await page.evaluate(()=>document.fonts.ready);await panel.locator('.sidebar-logo').evaluate(n=>n.decode());
 assert.deepEqual(await panel.locator('.panel-actions button').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label'))),['Leave feedback','Change text','Dismiss issues']);
 assert.equal(await panel.locator('.list-controls [aria-label="Order issues"]').count(),1);
 assert.equal(await panel.locator('.panel-actions [aria-label="Order issues"]').count(),0);
 const captures='/private/tmp/feedbackpress-filter-row';
 for(const width of [1280,390,320]){
  await page.setViewportSize({width,height:900});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const geometry=await panel.evaluate(panel=>{
   const box=n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
   const nodes=['.issue-search','.filters>select','.status-filter-trigger','.order-control'].map(s=>panel.querySelector(s));
   const open=panel.querySelector('.open-issue-count'),closed=panel.querySelector('.closed-issue-count');
   return{panel:box(panel),header:box(panel.querySelector('.panel-header')),logo:box(panel.querySelector('.sidebar-brand')),open:box(open),closed:box(closed),actions:box(panel.querySelector('.panel-actions')),buttons:[...panel.querySelectorAll('.panel-actions button')].map(box),controls:nodes.map(box),font:[parseFloat(getComputedStyle(open).fontSize),parseFloat(getComputedStyle(closed).fontSize)],weight:[parseFloat(getComputedStyle(open).fontWeight),parseFloat(getComputedStyle(closed).fontWeight)],overflow:panel.scrollWidth>panel.clientWidth};
  });
  assert.equal(geometry.overflow,false,JSON.stringify(geometry));
  const [search,view,status,order]=geometry.controls;
  for(const [a,b] of [[search,view],[view,status],[status,order]]){assert.ok(a.right<=b.x+1,JSON.stringify(geometry));assert.ok(Math.abs(a.y+a.h/2-b.y-b.h/2)<1.1,JSON.stringify(geometry))}
  assert.ok(search.w>=60&&Math.abs(order.w-32)<1,JSON.stringify(geometry));assert.ok(order.right<=geometry.panel.right+1);
  assert.ok(geometry.logo.right<=geometry.open.x&&geometry.open.right<=geometry.actions.x);
  assert.ok(geometry.closed.y>=geometry.open.bottom-.1);
  const center=(geometry.logo.right+geometry.actions.x)/2;
  assert.ok(Math.abs(geometry.open.x+geometry.open.w/2-center)<1&&Math.abs(geometry.closed.x+geometry.closed.w/2-center)<1,'Counts center in the available space: '+JSON.stringify(geometry));
  assert.equal(geometry.font[1],11);if(width===1280)assert.equal(geometry.logo.w,116);
  assert.ok(geometry.font[0]>geometry.font[1]&&geometry.weight[0]>geometry.weight[1]);
  assert.ok(geometry.buttons.every(b=>b.w>=32&&b.right<=geometry.panel.right));
  await page.screenshot({path:captures+'-'+width+'.png'});
 }
 const search=panel.getByRole('searchbox'),order=panel.getByLabel('Order issues'),view=panel.getByLabel('Issue page view');
 await search.focus();if(process.env.FEEDBACKPRESS_TOUCH==='1')assert.ok(await panel.locator('.list-controls').evaluate(n=>[...n.querySelectorAll('input,select,.status-filter-trigger')].every(c=>getComputedStyle(c).fontSize==='16px')));await page.keyboard.press('Tab');assert.ok(await view.evaluate(n=>n===n.getRootNode().activeElement),'Keyboard follows search → view');
 await page.keyboard.press('Tab');assert.ok(await panel.getByRole('button',{name:'Filter statuses',exact:true}).evaluate(n=>n===n.getRootNode().activeElement),'Keyboard follows view → status');
 await page.keyboard.press('Tab');assert.ok(await order.evaluate(n=>n===n.getRootNode().activeElement),'Keyboard follows status → order');
 await order.selectOption('updated_desc');await panel.locator('.issue-list[aria-busy=false]').waitFor();assert.equal(await order.inputValue(),'updated_desc');assert.equal(await view.inputValue(),'list');
 const statusTrigger=panel.getByRole('button',{name:'Filter statuses',exact:true});
 for(const [name,checked,count] of [['Done',true,'4/5'],['Doing',true,'5/5'],['Done',false,'4/5'],['Doing',false,'3/5']]){await panel.getByRole('checkbox',{name,exact:true}).setChecked(checked);assert.equal(await statusTrigger.getAttribute('data-selected-count'),count);}
 await statusTrigger.click();assert.equal(await panel.getByRole('button',{name:'Filter statuses',exact:true}).getAttribute('aria-expanded'),'false');
 assert.deepEqual(errors,[]);console.log('PASS Search/view/status/order share one row; logo, stacked counts and three actions fit 400/390/320px; keyboard order and sort/filter actions work.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
