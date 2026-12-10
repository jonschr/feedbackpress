// Real renderer with synthetic tickets; all network requests are intercepted.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const base='https://feedbackpress.test',items=Array.from({length:8},(_,n)=>({id:`${n+1}1111111-1111-4111-8111-111111111111`,number:n+1,title:'Anchor ticket '+(n+1),body:'Keep this conversation beside its marker.',author:'Reviewer',status:'todo',revision:1,path:'/',target:n===0?{selector:'#target',x:.5,y:.5}:{selector:'',x:.5,y:.5},files:[],activity:[],created_at:`2026-11-${String(n+1).padStart(2,'0')}T12:00:00Z`}));
 items[7].target={selector:'#neighbor',x:.5,y:.5};
 const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'}),errors=[];let writes=0;
 await context.route(base+'/**',route=>{const p=new URL(route.request().url()).pathname;
  if(p.endsWith('.css'))return route.fulfill({contentType:'text/css',body:fs.readFileSync('assets/review.css','utf8')});
  if(p.endsWith('.woff2'))return route.fulfill({body:fs.readFileSync('assets/fonts/InterVariable.woff2')});
  if(p.startsWith('/api/')){if(route.request().method()!=='GET')writes++;return route.fulfill({json:p==='/api/issues'?{issues:items,total:items.length,page:1}:items.find(i=>p.endsWith(i.id))||{}});}
  return route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;height:2000px}#target{position:absolute;left:20px;top:220px;width:40px;height:40px}</style><div id="target">Target</div><div id="neighbor" style="position:absolute;left:80px;top:290px;width:40px;height:40px">Neighbor</div><script>window.FeedbackPressConfig={api:'${base}/api/',home:'${base}',css:'${base}/review.css',nonce:'fixture',userName:'Reviewer'}</script><script>${fs.readFileSync('assets/review.js','utf8')}</script>`});
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(base);
 const popup=page.getByRole('region',{name:'Issue details',exact:true}),pin=n=>page.locator(`[data-pin-issue="${items[n].id}"] .pin-number`);
 const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 for(const style of ['pins','sticky']){
  await page.evaluate(style=>{sessionStorage.clear();localStorage.setItem('feedbackpress-marker-style:'+location.origin,style);history.replaceState(null,'','/');},style);await page.reload();await pin(0).waitFor();
  for(const n of [1,6,0]){
   if(n===0) await pin(n).dispatchEvent('click'); else await pin(n).click();await popup.waitFor();await settle();
   const marker=await pin(n).boundingBox(),card=await popup.boundingBox();
   assert.ok(Math.abs(card.x-(marker.x+marker.width/2+22))<1,JSON.stringify({style,n,marker,card}));
   assert.ok(marker.y+marker.height/2>=card.y && marker.y+marker.height/2<=card.y+card.height,JSON.stringify({style,n,marker,card}));
   const before=await popup.boundingBox();await page.evaluate(()=>dispatchEvent(new Event('resize')));await settle();assert.deepEqual(await popup.boundingBox(),before);
   if(n===0){
    // A neighboring page note may be covered, rather than displacing the issue.
    const covered=await popup.evaluate(node=>{const root=node.getRootNode(),r=node.getBoundingClientRect();return [...root.querySelectorAll('.pin:not(.is-selected)')].some(pin=>{const p=pin.getBoundingClientRect(),x=Math.max(r.left,p.left)+1,y=Math.max(r.top,p.top)+1;return x<Math.min(r.right,p.right)&&y<Math.min(r.bottom,p.bottom)&&node.contains(root.elementFromPoint(x,y));});});
    assert.ok(covered,'Floating conversation covers overlapping neighboring notes');
    await page.screenshot({path:`/tmp/feedbackpress-anchor-${style}.png`});
   }
   await popup.getByRole('button',{name:'Dismiss issue',exact:true}).click();
  }
  for(const width of [390,320]){await page.setViewportSize({width,height:844});await pin(6).click();await popup.waitFor();await settle();const r=await popup.boundingBox();assert.ok(r.x>=0&&r.x+r.width<=width&&r.y>=0&&r.y+r.height<=844);await page.screenshot({path:`/tmp/feedbackpress-anchor-${style}-${width}.png`});await popup.getByRole('button',{name:'Dismiss issue',exact:true}).click();}
  await page.setViewportSize({width:1280,height:900});
 }
 assert.equal(writes,0);assert.deepEqual(errors,[]);console.log('PASS selected page-note identity, nearby dots/sticky anchors, overlap layering, stable reflow and mobile bounds; no writes.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
