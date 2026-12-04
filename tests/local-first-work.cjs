// Slow, intercepted uploads and writes; no live service or client data.
const { chromium } = require('playwright'), fs = require('node:fs'), assert = require('node:assert/strict');
(async () => {
 const browser = await chromium.launch({channel:'chrome',headless:true});
 try {
  const base='https://local-first.test',context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});
  const issue={id:'11111111-1111-4111-8111-111111111111',number:1,title:'Local first',body:'Original',author:'Reviewer',status:'todo',path:'/',revision:1,target_revision:1,activity:[],files:[],target:{selector:'#first',x:.5,y:.5}};
  let releaseUpload,releaseTarget,uploadStarted=false,targetStarted=false;
  const writes=[], errors=[];
  let source=fs.readFileSync('assets/review.js','utf8'),at=source.lastIndexOf('})();');
  source=source.slice(0,at)+'\nwindow.fixtureWork={storeJob,workDatabase,issueCache};\n'+source.slice(at);
  await context.route(base+'/**',async route=>{
   const req=route.request(),path=new URL(req.url()).pathname;
   if(path.endsWith('.css'))return route.fulfill({contentType:'text/css',body:fs.readFileSync('assets/review.css','utf8')});
   if(path==='/api/issues')return route.fulfill({json:{issues:[issue],total:1,page:1}});
   if(path.endsWith('/files')){uploadStarted=true;await new Promise(resolve=>releaseUpload=resolve);return route.fulfill({json:{id:'file-1'}})}
   if(path.endsWith('/target')){
    targetStarted=true;const body=req.postDataJSON();writes.push('target');assert.equal(body.revision,issue.target_revision);
    await new Promise(resolve=>releaseTarget=resolve);
    issue.target=body.target;issue.target_revision++;issue.revision++;return route.fulfill({json:issue});
   }
   if(req.method()==='POST'&&path.startsWith('/api/issues/')){
    const body=req.postDataJSON();writes.push(path.split('/').at(-1));assert.equal(body.revision,issue.revision);
    issue.revision++;
    if(path.endsWith('/status'))issue.status=body.status;
    else if(path.endsWith('/replies'))issue.activity.push({id:'reply-'+issue.revision,kind:'reply',created_at:new Date().toISOString(),payload:{body:body.body,author:'Reviewer'}});
    return route.fulfill({json:{...issue,...(path.endsWith('/replies')?{reply_id:issue.activity.at(-1).id}:{})}});
   }
   if(path.startsWith('/api/'))return route.fulfill({json:issue});
   return route.fulfill({contentType:'text/html',body:`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><div id="first" style="position:absolute;left:60px;top:150px;width:220px;height:160px">First</div><div id="second" style="position:absolute;left:400px;top:400px;width:220px;height:160px">Second</div><script>window.FeedbackPressConfig={home:'${base}',api:'${base}/api/',css:'${base}/review.css',nonce:'fixture',userName:'Reviewer',network:'local-first',maxBytes:5242880}</script><script>${source}</script>`});
  });
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(base);
  await page.getByRole('button',{name:'View issues',exact:true}).click();await page.locator('.issue-open').click();
  const popup=page.getByRole('region',{name:'Issue details'});
  await popup.getByRole('textbox',{name:'Reply',exact:true}).fill('Upload keeps running');
  await popup.getByLabel('Issue attachments').setInputFiles({name:'proof.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\nfixture\n%%EOF')});
  await popup.getByRole('button',{name:'Reply',exact:true}).click();
  for(let n=0;!uploadStarted&&n<100;n++)await page.waitForTimeout(20);assert.ok(uploadStarted);
  await popup.getByRole('button',{name:'Dismiss issue',exact:true}).click();
  await page.evaluate(()=>fixtureWork.issueCache.clear()); // A visible marker can outlive the bounded detail cache.
  const pin=page.locator(`[data-pin-issue="${issue.id}"]`);
  const pos=await pin.locator('.pin-number').boundingBox();
  const destination=await page.locator('#second').boundingBox(),drop={x:destination.x+destination.width/2,y:destination.y+destination.height/2};
  await page.mouse.move(pos.x+pos.width/2,pos.y+pos.height/2);await page.mouse.down();await page.mouse.move(drop.x,drop.y,{steps:8});await page.mouse.up();
  await page.waitForFunction(()=>document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.pin').classList.contains('is-dragging')===false);
  const local=await pin.locator('.pin-number').boundingBox();assert.ok(Math.abs(local.x+local.width/2-drop.x)<1);
  for(let n=0;!targetStarted&&n<100;n++)await page.waitForTimeout(20);assert.ok(targetStarted,'A held upload must not block target saves');
  assert.equal(issue.target.selector,'#first','The server response is still held');
  releaseTarget();await page.waitForFunction(()=>document.querySelector('#feedbackpress-root').shadowRoot.querySelectorAll('.work-item[data-state=done]').length>0);
  await pin.locator('.pin-number').click();await popup.waitFor();
  await popup.locator('[data-status-action=doing]').click();
  await popup.getByRole('textbox',{name:'Reply',exact:true}).fill('A second change during upload');await popup.getByRole('button',{name:'Reply',exact:true}).click();
  await popup.getByText('A second change during upload',{exact:true}).waitFor();
  for(let n=0;writes.filter(x=>x==='replies').length<2&&n<100;n++)await page.waitForTimeout(20);
  assert.equal(writes.filter(x=>x==='replies').length,2,'Text must reach the server before releasing the old upload');assert.equal(issue.status,'doing');
  releaseUpload();
  // Persisting an old file snapshot must not resurrect a job removed while its bytes were pending.
  const stored=await page.evaluate(async()=>{
   const {storeJob,workDatabase}=fixtureWork,db=await workDatabase;let release;
   const file=new File(['bytes'],'slow.pdf',{type:'application/pdf'});file.arrayBuffer=()=>new Promise(resolve=>release=()=>resolve(new Uint8Array([1,2,3]).buffer));
   const job={id:'storage-race',scope:'fixture',phase:'files',files:[{file,key:'file-key'}]};
   const save=storeJob(job);while(!release)await new Promise(resolve=>setTimeout(resolve,0));const remove=storeJob(job,true);release();await Promise.all([save,remove]);
   return new Promise(resolve=>{const r=db.transaction('jobs').objectStore('jobs').get(job.id);r.onsuccess=()=>resolve(r.result||null)});
  });assert.equal(stored,null);
  assert.deepEqual(errors,[]);console.log('PASS held upload permits local pin moves, independent target/status/reply saves with revision ordering, and ordered storage prevents resurrected jobs.');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
