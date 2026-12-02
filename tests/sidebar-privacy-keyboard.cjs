// Intercepted gateway: no live feedback or private content writes.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const base='https://feedbackpress.test',owner='owner',ids=[1,2,3].map(n=>`${String(n).repeat(8)}-1111-4111-8111-111111111111`);
 const items=ids.map((id,i)=>({id,number:i+1,title:'Issue '+(i+1),body:i===1?'PRIVATE BODY SENTINEL':'Shared body',author:i===2?'Other':'Owner',author_id:i===2?'other':owner,owner_id:i===2?'other':owner,status:'todo',revision:1,edit_revision:1,visibility:i===1?'private':'shared',path:'/',activity:[],files:[],target:{selector:'',x:.5,y:.5}}));
 let release,fail=false;const writes=[],errors=[],context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});
 await context.route(base+'/**',async route=>{const req=route.request(),u=new URL(req.url()),reply=json=>route.fulfill({headers:{'X-FeedbackPress-Actor-Id':owner},json});
  if(u.pathname.endsWith('.css'))return route.fulfill({contentType:'text/css',body:fs.readFileSync('assets/review.css','utf8')});
  if(u.pathname.endsWith('.woff2'))return route.fulfill({contentType:'font/woff2',body:fs.readFileSync('assets/fonts/InterVariable.woff2')});
  if(u.pathname==='/api/issues')return reply({issues:structuredClone(items),total:3,page:1});
  if(u.pathname.endsWith('/notes'))return reply({notes:[]});
  if(u.pathname.endsWith('/manage')){const item=items.find(i=>u.pathname.includes(i.id)),body=req.postDataJSON();writes.push(body);assert.equal(body.revision,item.revision);await new Promise(r=>release=r);release=null;if(fail){fail=false;return route.fulfill({status:409,headers:{'X-FeedbackPress-Actor-Id':owner},json:{message:'Visibility save failed'}})}item.visibility=body.action==='private'?'private':'shared';item.revision++;return reply(structuredClone(item));}
  if(u.pathname.startsWith('/api/issues/'))return reply(structuredClone(items.find(i=>u.pathname.endsWith(i.id))));
  if(u.pathname.startsWith('/api/'))return reply({});
  return route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8"><div id="content" style="padding:100px">Page content</div><script>window.FeedbackPressConfig={api:'${base}/api/',home:'${base}',css:'${base}/review.css',nonce:'fixture',userName:'Owner',authorId:'owner',privateNotes:true};</script><script>${fs.readFileSync('assets/review.js','utf8')}</script>`});
 });
 const page=await context.newPage();page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await page.getByRole('button',{name:'View issues',exact:true}).click();
 const panel=page.getByRole('complementary',{name:'Issues',exact:true}),popup=page.getByRole('region',{name:'Issue details',exact:true}),row=i=>panel.locator(`[data-issue="${ids[i]}"]`);
 await row(0).locator('.issue-open').click();await popup.waitFor();await row(1).hover();
 await row(1).getByRole('button',{name:'Actions for issue',exact:true}).click();const visibilityAction=panel.locator('.note-actions:popover-open').getByRole('button',{name:'Make public',exact:true});assert.equal(await visibilityAction.getAttribute('aria-keyshortcuts'),'P');await visibilityAction.hover();
 const first=page.waitForRequest(r=>r.url().endsWith('/manage'));await page.keyboard.press('p');await first;
 assert.equal(await row(1).getAttribute('data-visibility'),'shared','Public styling did not update before acknowledgment');assert.equal(items[1].visibility,'private');assert.equal(await popup.locator('[data-comment="'+ids[0]+'"]').count(),1,'Hovered P navigated the open conversation');assert.ok(!await page.evaluate(()=>JSON.stringify(sessionStorage).includes('PRIVATE BODY SENTINEL')),'Unconfirmed publication persisted private text');
 await page.keyboard.press('p');assert.equal(writes.length,1,'Duplicate in-flight toggle');fail=true;release();await page.getByText('Visibility save failed',{exact:true}).waitFor();await row(1).getByText('Private · Only you',{exact:true}).waitFor();assert.equal(await row(1).getAttribute('data-visibility'),'private','Failure did not restore privacy indicator');
 await row(1).hover();const second=page.waitForRequest(r=>r.url().endsWith('/manage'));await page.keyboard.press('p');await second;assert.equal(await row(1).getAttribute('data-visibility'),'shared');release();await page.getByText('Now public to project reviewers.',{exact:true}).waitFor();assert.equal(items[1].visibility,'shared');
 await row(1).hover();const third=page.waitForRequest(r=>r.url().endsWith('/manage'));await page.keyboard.press('p');await third;assert.equal(await row(1).getAttribute('data-visibility'),'private');release();await page.getByText('Now private to your WordPress email.',{exact:true}).waitFor();assert.equal(items[1].visibility,'private');
 await row(2).hover();await page.keyboard.press('p');assert.equal(writes.length,3,'Another reviewer privacy changed');
 const search=panel.getByRole('searchbox');await search.fill('');await search.focus();await page.keyboard.type('p');assert.equal(writes.length,3,'Typing invoked privacy shortcut');await search.fill('');await search.evaluate(n=>n.blur());
 await row(0).hover();await page.evaluate(()=>{for(const key of ['metaKey','ctrlKey','altKey','shiftKey'])dispatchEvent(new KeyboardEvent('keydown',{key:'p',[key]:true,bubbles:true}));});await page.evaluate(()=>{dispatchEvent(new KeyboardEvent('keydown',{key:'p',repeat:true,bubbles:true}));dispatchEvent(new KeyboardEvent('keydown',{key:'p',isComposing:true,bubbles:true}));});assert.equal(writes.length,3);
 await page.locator('#content').hover();await page.keyboard.press('n');await popup.locator(`[data-comment="${ids[1]}"]`).waitFor();await page.keyboard.press('p');await popup.locator(`[data-comment="${ids[0]}"]`).waitFor();assert.deepEqual(errors,[]);
 console.log('PASS hovered-row P instant public/private styling, rollback, duplicate and ownership guards, no unconfirmed private persistence, typing/modifier/composition guards and previous-issue P outside the sidebar.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
