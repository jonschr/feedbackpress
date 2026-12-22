// Synthetic gateway only: every note, upload and identity response is intercepted.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const base='https://feedbackpress.test',home=base+'/site',owner='owner',items=[],writes=[],errors=[];
  let actor=owner,failCreate=true,failMove=false;
  const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});
  await context.route(base+'/**',async route=>{
   const req=route.request(),path=new URL(req.url()).pathname;
   const respond=(json,status=200)=>route.fulfill({status,headers:{'X-FeedbackPress-Actor-Id':actor},json});
   if(path==='/review.css')return route.fulfill({contentType:'text/css',body:fs.readFileSync('assets/review.css','utf8')});
   if(path.startsWith('/api/')){
    if(path==='/api/issues'&&req.method()==='POST'){
     const data=req.postDataJSON();writes.push({path,data,key:req.headers()['idempotency-key']});
     if(failCreate)return respond({message:'Fixture connection unavailable'},503);
     const item={...data,id:crypto.randomUUID(),number:items.length+1,author_id:owner,owner_id:owner,revision:1,edit_revision:1,created_at:'2026-12-22T07:00:00Z',activity:[],files:[],visibility:data.visibility||'shared'};items.push(item);return respond(item);
    }
    if(path==='/api/issues')return respond({issues:items,total:items.length,page:1});
    if(path.endsWith('/notes'))return respond({notes:[]});
    if(path.endsWith('/files'))return respond({id:crypto.randomUUID()});
    if(path==='/api/mentions')return respond({people:[],delivery:'capture'});
    const item=items.find(item=>path.includes(item.id));
    if(path.endsWith('/manage')){
     const data=req.postDataJSON();writes.push({path,data});
     if(failMove)return respond({message:'This note changed elsewhere.'},409);
     assert.equal(data.action,'url');assert.equal(data.revision,item.revision);
     item.path=data.path;item.revision++;item.edit_revision=item.revision;
    }
    return respond(item||{});
   }
   return route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><h1 id="target" style="margin:160px">Review target</h1><script>window.FeedbackPressConfig=${JSON.stringify({home,api:base+'/api/',css:base+'/review.css',userName:'Owner',authorId:owner,privateNotes:actor===owner,nonce:'fixture'})}</script><script>${fs.readFileSync('assets/review.js','utf8')}</script>`});
  });
  const page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));
  const composer=page.getByRole('region',{name:'New feedback',exact:true});
  const start=async()=>{await page.goto(home+'/');await page.getByRole('button',{name:'Leave feedback',exact:true}).click();await page.locator('#target').click();await composer.waitFor();};
  const idle=()=>page.waitForFunction(()=>!document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.work-item[data-state=text]'));
  const storage=()=>page.evaluate(async()=>{
   const jobs=await new Promise(resolve=>{const open=indexedDB.open('feedbackpress-work',1);open.onsuccess=()=>{const db=open.result;const get=db.transaction('jobs').objectStore('jobs').getAll();get.onsuccess=()=>{resolve(get.result);db.close();};};});
   return JSON.stringify([sessionStorage,localStorage,jobs]);
  });
  await start();const title=composer.getByRole('textbox',{name:'Issue title',exact:true}),body=composer.getByRole('textbox',{name:'What needs to change?',exact:true}),privacy=composer.getByRole('switch',{name:'Private note',exact:true});
  assert.equal(await privacy.isChecked(),false);
  await title.fill('PRIVATE_CREATE_TITLE_SENTINEL');await body.fill('PRIVATE_CREATE_BODY_SENTINEL');
  await privacy.check();assert.equal(await body.getAttribute('aria-autocomplete'),null);
  await privacy.uncheck();assert.equal(await body.getAttribute('aria-autocomplete'),'list');await privacy.check();
  assert.equal(await title.inputValue(),'PRIVATE_CREATE_TITLE_SENTINEL');assert.equal(await body.inputValue(),'PRIVATE_CREATE_BODY_SENTINEL');
  await composer.locator('input[type=file]').setInputFiles({name:'PRIVATE_FILE_SENTINEL.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 fixture')});
  await title.press('Control+Enter');await idle();assert.equal(writes[0].data.visibility,'private');assert.deepEqual(writes[0].data.mentions,[]);
  assert.ok(!(await storage()).includes('PRIVATE_'),'Failed private creates and files stay out of browser persistence');
  failCreate=false;await page.getByRole('button',{name:'Retry',exact:true}).click();await idle();assert.equal(items.length,1);assert.equal(writes[1].key,writes[0].key);
  assert.ok(!(await storage()).includes('PRIVATE_'),'Successful private creates stay out of browser persistence');
  await page.keyboard.press('Escape');await page.getByRole('button',{name:'View issues',exact:true}).click();await page.locator('.issue-open').click();
  const popup=page.getByRole('region',{name:'Issue details',exact:true});
  const choose=async(surface,label)=>{await surface.hover();await surface.getByRole('button',{name:'Actions for issue',exact:true}).click();await surface.locator('.note-actions:popover-open').getByRole('button',{name:label,exact:true}).click();};
  await choose(popup,'Edit URL');const url=popup.getByRole('textbox',{name:'Note URL',exact:true});assert.equal(await url.inputValue(),home+'/');
  const before=writes.length;
  for(const invalid of ['https://other.test/page','https://feedbackpress.test/outside-site/','//other.test/','/bad#hash','/%5cunsafe','/%2fother','/%00','/%zz']){
   await url.fill(invalid);await popup.getByRole('button',{name:'Save URL',exact:true}).click();assert.equal(writes.length,before);assert.equal(await url.inputValue(),invalid);
  }
  failMove=true;await url.fill(home+'/new-page/?a=one%20two&a=three');await popup.getByRole('button',{name:'Save URL',exact:true}).click();await page.getByText('This note changed elsewhere.',{exact:true}).waitFor();assert.equal(await url.inputValue(),home+'/new-page/?a=one%20two&a=three');assert.equal(items[0].path,'/');
  failMove=false;await popup.getByRole('button',{name:'Save URL',exact:true}).click();await url.waitFor({state:'detached'});assert.equal(items[0].path,'/new-page/?a=one%20two&a=three');
  assert.equal(await page.locator(`[data-pin-issue="${items[0].id}"]`).count(),0,'Old-page pin is removed after relocation');
  assert.equal(items[0].visibility,'private');assert.equal(items[0].body,'PRIVATE_CREATE_BODY_SENTINEL');assert.ok(!(await storage()).includes('PRIVATE_'));
  // Sidebar action, no-op/cancel, narrow-screen bounds and relative project paths.
  await popup.getByRole('button',{name:'Dismiss issue',exact:true}).click();const sidebar=page.locator('.issue-row');await choose(sidebar,'Edit URL');let sidebarUrl=sidebar.getByRole('textbox',{name:'Note URL',exact:true});
  const noop=writes.length;await sidebar.getByRole('button',{name:'Save URL',exact:true}).click();await sidebarUrl.waitFor({state:'detached'});assert.equal(writes.length,noop);
  await choose(sidebar,'Edit URL');sidebarUrl=sidebar.getByRole('textbox',{name:'Note URL',exact:true});await sidebarUrl.fill('/cancelled/');await sidebarUrl.press('Escape');assert.equal(writes.length,noop);
  await page.setViewportSize({width:320,height:844});await choose(sidebar,'Edit URL');sidebarUrl=sidebar.getByRole('textbox',{name:'Note URL',exact:true});const box=await sidebarUrl.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=320);
  await sidebarUrl.fill('/?page_id=7&view=full');await sidebar.getByRole('button',{name:'Save URL',exact:true}).click();await sidebarUrl.waitFor({state:'detached'});assert.equal(items[0].path,'/?page_id=7&view=full');
  await page.setViewportSize({width:1280,height:900});await start();assert.equal(await composer.getByRole('switch',{name:'Private note',exact:true}).isChecked(),false,'Each new note starts shared');
  await composer.getByRole('switch',{name:'Private note',exact:true}).check();await composer.getByRole('button',{name:'Text change',exact:true}).click();await composer.getByRole('textbox',{name:'Change text to',exact:true}).fill('PRIVATE_TEXT_CHANGE_SENTINEL');
  await composer.locator('button[type=submit]').click();await idle();assert.equal(items.at(-1).visibility,'private');assert.equal(items.at(-1).target.text_change.proposed,'PRIVATE_TEXT_CHANGE_SENTINEL');assert.ok(!(await storage()).includes('PRIVATE_'));
  // Another author's shared page note exposes URL editing without granting their owner controls.
  const other={...structuredClone(items[0]),id:crypto.randomUUID(),number:50,title:'Another reviewer page note',body:'Keep the other reviewer wording',author:'Another reviewer',author_id:'other',owner_id:'other',visibility:'shared',revision:1,edit_revision:1,path:'/',target:{selector:'',x:.5,y:.5}};items.push(other);
  await page.goto(home+'/#feedbackpress='+other.id);await popup.waitFor();await popup.getByRole('button',{name:'Actions for issue',exact:true}).click();
  await popup.locator('.note-actions:popover-open').getByRole('button',{name:'Edit URL',exact:true}).waitFor();
  assert.deepEqual(await popup.locator('.note-actions:popover-open').getByRole('button').allTextContents(),['Edit URL']);
  await popup.locator('.note-actions:popover-open').getByRole('button',{name:'Edit URL',exact:true}).click();await url.fill('/moved-by-another-reviewer/?a=one%20two');await popup.getByRole('button',{name:'Save URL',exact:true}).click();await url.waitFor({state:'detached'});
  assert.equal(other.path,'/moved-by-another-reviewer/?a=one%20two');assert.equal(other.owner_id,'other');assert.equal(other.body,'Keep the other reviewer wording');assert.equal(other.visibility,'shared');assert.deepEqual(writes.at(-1).data,{action:'url',path:other.path,revision:1});
  await popup.getByRole('button',{name:'Dismiss issue',exact:true}).click();
  const view=page.getByRole('button',{name:'View issues',exact:true});if(await view.isVisible())await view.click();
  await page.getByRole('combobox',{name:'Order issues',exact:true}).selectOption('created_desc');
  const otherRow=page.locator(`[data-issue="${other.id}"]`);await choose(otherRow,'Edit URL');await otherRow.getByRole('textbox',{name:'Note URL',exact:true}).fill('/cancelled-other/');await otherRow.getByRole('button',{name:'Cancel',exact:true}).click();assert.equal(other.path,'/moved-by-another-reviewer/?a=one%20two');
  // Losing native login removes the composer privacy control on the next page.
  actor='';await page.goto(home+'/guest/');await page.getByRole('button',{name:'Leave feedback',exact:true}).click();await page.keyboard.press('p');await composer.waitFor();assert.equal(await composer.getByRole('switch',{name:'Private note',exact:true}).count(),0);assert.deepEqual(errors,[]);
  console.log('PASS Private create/toggle/retry/files/persistence, URL ownership UI, query/subdirectory validation, stale draft retention, cancel/no-op, sidebar/mobile and guest controls.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
