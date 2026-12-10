// A scroll-triggered header changes the centering target at its activation threshold.
// All page/API traffic is synthetic; no customer tickets or settings are written.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 for(const width of [390,320,1280]) for(const motion of ['no-preference','reduce']){
  const context=await browser.newContext({viewport:{width,height:844},reducedMotion:motion}),base='https://feedbackpress.test',errors=[];let writes=0;
  const issue={id:'11111111-1111-4111-8111-111111111111',number:1,title:'Sticky header scroll',body:'Review this heading.',author:'Reviewer',status:'todo',revision:1,path:'/',target:{selector:'#target',x:.5,y:.5},files:[],activity:[],created_at:'2026-12-10T12:00:00Z'};
  await context.route(base+'/**',route=>{const p=new URL(route.request().url()).pathname;
   if(p.endsWith('.css'))return route.fulfill({contentType:'text/css',body:fs.readFileSync('assets/review.css','utf8')});
   if(p.endsWith('.woff2'))return route.fulfill({body:fs.readFileSync('assets/fonts/InterVariable.woff2')});
   if(p.startsWith('/api/')){if(route.request().method()!=='GET')writes++;return route.fulfill({json:p==='/api/issues'?{issues:[issue],total:1,page:1}:issue});}
   return route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html{scroll-behavior:smooth}body{margin:0;height:3200px}header{position:fixed;inset:0 0 auto;height:100px;background:#ddd;display:none;z-index:5}header.active{display:block}#target{position:absolute;left:80px;top:1080px;height:40px;width:120px}</style><header>Sticky header</header><h2 id="target">Target</h2><script>
   window.samples=[];window.flips=0;const header=document.querySelector('header');addEventListener('scroll',()=>{const active=scrollY>1100-(innerHeight/2+25);if(header.classList.contains('active')!==active)flips++;header.classList.toggle('active',active)});window.sampleScroll=()=>{samples.push({at:performance.now(),y:scrollY});requestAnimationFrame(sampleScroll)};requestAnimationFrame(sampleScroll);
   window.FeedbackPressConfig={api:'${base}/api/',home:'${base}',css:'${base}/review.css',nonce:'fixture',userName:'Reviewer'};</script><script>${fs.readFileSync('assets/review.js','utf8')}</script>`});
  });
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await page.getByRole('button',{name:'View issues',exact:true}).click();await page.locator('.issue-open').click();await page.waitForTimeout(1600);
  const result=await page.evaluate(()=>{const recent=samples.filter(p=>p.at>performance.now()-500).map(p=>p.y),target=document.querySelector('#target').getBoundingClientRect();return {flips,range:Math.max(...recent)-Math.min(...recent),targetY:target.top+target.height/2,headerBottom:document.querySelector('header').getBoundingClientRect().bottom}});
  assert.ok(result.flips<=2,`Header repeatedly crossed its sticky threshold: ${JSON.stringify({width,motion,...result})}`);
  assert.ok(result.range<=2,`Reveal kept jumping: ${JSON.stringify({width,motion,...result})}`);
  assert.ok(result.targetY>result.headerBottom&&result.targetY<844);assert.equal(writes,0);assert.deepEqual(errors,[]);
  await context.close();
 }
 console.log('PASS scroll-triggered header settles without repeated threshold crossings/jumping at 320/390/1280px, animated and reduced motion; no writes.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
