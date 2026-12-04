// Unique cross-environment identity versus real ambiguity; no real service traffic or writes.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const base='https://anchor-confidence.test',context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});let target=null,missing=false,writes=0;
 const issue=()=>({id:'11111111-1111-4111-8111-111111111111',number:1,title:'Portable link',body:'Existing feedback',author:'Reviewer',path:'/',status:'todo',revision:1,created_at:'2026-11-01T12:00:00Z',target,activity:[],files:[]});
 const link='<a class="portable-link" href="https://other-environment.example/details/?token=ignored">A unique product specification</a>';
 let source=fs.readFileSync('assets/review.js','utf8'),at=source.lastIndexOf('})();');source=source.slice(0,at)+'\nwindow.fixtureAnchors={makeTarget,resolveTarget,message};\n'+source.slice(at);
 await context.route(base+'/**',async route=>{
  const req=route.request(),url=new URL(req.url());if(url.pathname.endsWith('.css'))return route.fulfill({contentType:'text/css',body:fs.readFileSync('assets/review.css','utf8')});
  if(url.pathname.endsWith('.woff2'))return route.fulfill({contentType:'font/woff2',body:fs.readFileSync('assets/fonts/InterVariable.woff2')});
  if(url.pathname.startsWith('/api/')){if(req.method()!=='GET')writes++;return route.fulfill({json:url.pathname==='/api/issues'?{issues:target?[issue()]:[],total:target?1:0,page:1}:issue()})}
  return route.fulfill({contentType:'text/html',body:`<!doctype html><style>body{margin:0;min-height:1500px}main{padding:60px}article{height:150px}a{display:inline-block;width:300px;height:60px}</style><main><article id="wp-block-aaaaaa">${missing?'':link}</article><article id="wp-block-bbbbbb"><a href="/unrelated/">Another link</a></article><div class="empty-block" style="height:20px"></div></main><script>window.FeedbackPressConfig={home:'${base}',api:'${base}/api/',css:'${base}/review.css',nonce:'fixture',userName:'Reviewer'};</script><script>${source}</script>`});
 });
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base);
 target=await page.evaluate(()=>{const node=document.querySelector('article a'),r=node.getBoundingClientRect();return fixtureAnchors.makeTarget(node,r.left+r.width/2,r.top+r.height/2)});
 assert.equal(target.fingerprint.href,'/details/');assert.equal(target.fingerprint.id,'');
 const pin=page.locator('[data-pin-issue="11111111-1111-4111-8111-111111111111"]');
 const approximate=async expected=>page.waitForFunction(expected=>document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.pins .pin')?.dataset.approximate===String(expected),expected);
 await page.reload();await approximate(false);
 // A stale generated landmark selector can still exist, but now identify a different article.
 await page.evaluate(()=>{const [first,second]=document.querySelectorAll('article');first.id='wp-block-cccccc';second.id='wp-block-aaaaaa';first.querySelector('a').href='/details/?different=environment';});
 const recovered=await page.evaluate(t=>({approximate:fixtureAnchors.resolveTarget({target:t}).approximate}),target);assert.equal(recovered.approximate,false,'A unique text + resource identity survives a stale landmark selector');
 await approximate(false);
 const correct=await page.locator('article').first().locator('a').boundingBox(),anchored=await pin.locator('.pin-number').boundingBox();
 assert.ok(Math.abs(anchored.x+anchored.width/2-correct.x-correct.width*target.x)<1,'Unique text + path must follow the original link across generated landmark changes');
 // Two equally good identities outside that stale landmark remain genuinely ambiguous.
 await page.evaluate(()=>{const first=document.querySelector('article'),copy=first.cloneNode(true);copy.id='wp-block-dddddd';document.querySelector('main').append(copy)});await approximate(true);
 await page.reload();await approximate(false);await page.evaluate(()=>document.querySelector('article a').style.display='none');await pin.waitFor({state:'detached'});
 await page.reload();await approximate(false);await page.evaluate(()=>document.querySelector('article a').remove());await approximate(true);
 // Textless positional/class-only matches are still insufficient to invent an exact identity.
 assert.equal(await page.evaluate(()=>{const n=document.querySelector('.empty-block'),r=n.getBoundingClientRect(),t=fixtureAnchors.makeTarget(n,r.left,r.top);return fixtureAnchors.resolveTarget({target:t}).approximate}),true);
 // A real missing target warns, then a late page-builder render removes that now-stale warning.
 missing=true;await page.reload();await approximate(true);await page.getByRole('button',{name:'View issues',exact:true}).click();await page.locator('.issue-open').click();
 const notice=page.locator('.notice');await notice.getByText(/Showing an approximate pin location/).waitFor();
 await page.evaluate(html=>document.querySelector('article').innerHTML=html,link);await approximate(false);await notice.waitFor({state:'hidden'});
 // Recovery must not dismiss a newer unrelated message that replaced the warning.
 await page.evaluate(()=>{const r=document.querySelector('#feedbackpress-root').shadowRoot;r.querySelector('.issue-popup [aria-label="Dismiss issue"]')?.click();r.querySelector('[aria-label="Dismiss issues"]')?.click();history.replaceState(null,'',location.pathname)});await page.reload();await approximate(true);await page.getByRole('button',{name:'View issues',exact:true}).click();await page.locator('.issue-open').click();
 await notice.getByText(/Showing an approximate pin location/).waitFor();
 await page.evaluate(html=>{fixtureAnchors.message('Unrelated upload notice');document.querySelector('article').innerHTML=html},link);await approximate(false);
 assert.equal(await notice.getByText('Unrelated upload notice',{exact:true}).isVisible(),true);
 assert.equal(writes,0);assert.deepEqual(errors,[]);
 console.log('PASS Unique text/resource recovery across stale landmarks and environment origins; duplicate/missing/hidden/textless safeguards; late exact recovery clears only its own stale warning. No feedback writes.');
}finally{await browser.close()}})().catch(error=>{console.error(error);process.exitCode=1});
