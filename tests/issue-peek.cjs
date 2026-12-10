// Real review renderer with intercepted traffic; no customer data is changed.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 for(const width of [1280,390,320]){
  const base='https://feedbackpress.test',context=await browser.newContext({viewport:{width,height:800},reducedMotion:'reduce'}),errors=[];let writes=0;
  const issue={id:'11111111-1111-4111-8111-111111111111',number:27,title:'Change the heading',body:'Review this text change.',author:'Reviewer',status:'todo',revision:1,path:'/',target:{selector:'#target',x:.5,y:.5,text_change:{original:'Original copy',proposed:'Replacement copy'}},files:[],activity:[],created_at:'2026-12-10T12:00:00Z'};
  await context.route(base+'/**',route=>{const p=new URL(route.request().url()).pathname;
   if(p.endsWith('.css'))return route.fulfill({contentType:'text/css',body:fs.readFileSync('assets/review.css','utf8')});
   if(p.endsWith('.woff2'))return route.fulfill({body:fs.readFileSync('assets/fonts/InterVariable.woff2')});
   if(p.startsWith('/api/')){if(route.request().method()!=='GET')writes++;return route.fulfill({json:p==='/api/issues'?{issues:[issue],total:1,page:1}:issue});}
   return route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;height:3200px}#target{position:absolute;left:max(16px,calc((100vw - 760px)/2));top:780px;width:min(760px,calc(100vw - 32px));height:80px;margin:0}</style><h2 id="target">Original copy</h2><script>window.FeedbackPressConfig={api:'${base}/api/',home:'${base}',css:'${base}/review.css',nonce:'fixture',userName:'Reviewer'};</script><script>${fs.readFileSync('assets/review.js','utf8')}</script>`});
  });
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await page.locator('.pins .pin').waitFor();await page.locator('.pins .pin').dispatchEvent('click');
  const popup=page.getByRole('region',{name:'Issue details',exact:true}),reply=popup.getByRole('textbox',{name:'Reply',exact:true}),settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await popup.waitFor();await settle();
  let card=await popup.boundingBox(),text=await page.locator('#target').boundingBox();
  assert.ok(card.y+card.height<=text.y-10&&text.y-card.y-card.height<=16,JSON.stringify({width,card,text}));
  await reply.fill('Keep my unsent reply');
  const scroll=async y=>{await page.evaluate(y=>{document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.issue-popup').dispatchEvent(new WheelEvent('wheel',{bubbles:true,composed:true,deltaY:1}));scrollTo({top:y,behavior:'instant'});},y);await settle();};
  for(const y of [1600,0]){
   // At the top, the number is only just outside view: move the target farther down to test the bottom peek too.
   if(y===0)await page.locator('#target').evaluate(n=>n.style.top='1100px');
   await scroll(y);assert.equal(await popup.getAttribute('data-peeking'),'');card=await popup.boundingBox();
   assert.ok(Math.abs(card.y+card.height-800)<1&&card.height<=85,JSON.stringify({width,card}));assert.equal(await reply.isVisible(),false);assert.equal(await popup.locator('.issue-thread').isVisible(),false);
   await page.screenshot({path:`/tmp/feedbackpress-issue-peek-bar-${width}-${y}.png`});
   const back=popup.getByRole('button',{name:'Return to issue 27 location',exact:true});await back.focus();await page.keyboard.press('Enter');
   await page.waitForFunction(()=>!document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.issue-popup').hasAttribute('data-peeking'));await settle();assert.equal(await reply.inputValue(),'Keep my unsent reply');
   text=await page.locator('#target').boundingBox();card=await popup.boundingBox();assert.ok(card.y+card.height<=text.y-10||card.y>=text.y+text.height+10||card.x+card.width<=text.x-10||card.x>=text.x+text.width+10);
  }
  if(width===1280){
   await page.getByRole('button',{name:'View issues',exact:true}).click();await popup.getByRole('button',{name:'Dock issue window',exact:true}).click();await scroll(2200);assert.equal(await popup.getAttribute('data-docked'),'');assert.equal(await popup.getAttribute('data-peeking'),null);assert.equal(await reply.isVisible(),true);
   await popup.getByRole('button',{name:'Undock issue window',exact:true}).click();assert.equal(await popup.getAttribute('data-peeking'),'');
  }
  await page.screenshot({path:`/tmp/feedbackpress-issue-peek-${width}.png`});assert.equal(writes,0);assert.deepEqual(errors,[]);await context.close();
 }
 console.log('PASS near-edge text clearance, top/bottom offscreen header peek, keyboard return, retained reply and docking exemption at desktop/390/320px; no writes.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
