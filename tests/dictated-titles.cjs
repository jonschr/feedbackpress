// Isolated dictation/save fixtures: every request, upload and mutation is intercepted.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const base='https://feedbackpress.test',owner='owner',items=[],writes=[],errors=[];
  const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});
  await context.route(base+'/**',async route=>{
   const req=route.request(),path=new URL(req.url()).pathname;
   const respond=(json,status=200)=>route.fulfill({status,headers:{'X-FeedbackPress-Actor-Id':owner},json});
   if(path==='/review.css')return route.fulfill({contentType:'text/css',body:fs.readFileSync('assets/review.css','utf8')});
   if(path.startsWith('/api/')){
    if(path==='/api/issues'&&req.method()==='POST'){
     const data=req.postDataJSON();writes.push(data);assert.ok(data.title.length<=20000);assert.ok(data.body.length<=20000);
     const issue={...data,id:crypto.randomUUID(),number:items.length+1,status:data.status||'todo',author_id:owner,owner_id:owner,revision:1,edit_revision:1,created_at:'2026-12-16T18:00:00Z',activity:[],files:[]};items.push(issue);return respond(issue);
    }
    if(path==='/api/issues')return respond({issues:items,total:items.length,page:1});
    if(path.endsWith('/notes'))return respond({notes:[]});
    const issue=items.find(item=>path.includes(item.id));
    if(path.includes('/comments/')&&req.method()==='POST'){
     const data=req.postDataJSON();writes.push(data);assert.equal(data.revision,issue.revision);assert.ok(data.title.length<=20000);assert.ok(data.body.length<=20000);
     issue.title=data.title;issue.body=data.body;issue.mentions=data.mentions||[];issue.revision++;issue.edit_revision=issue.revision;
    }
    return respond(issue||{});
   }
   return route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="min-height:1200px"><h1 id="target" style="margin:120px">Review this heading</h1><script>window.html2canvas=async()=>{const c=document.createElement('canvas');c.width=c.height=10;return c};window.FeedbackPressConfig={api:'${base}/api/',home:'${base}',css:'${base}/review.css',userName:'Reviewer',authorId:'${owner}',privateNotes:true,nonce:'fixture'};</script><script>${fs.readFileSync('assets/review.js','utf8')}</script>`});
  });
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  const composer=page.getByRole('region',{name:'New feedback',exact:true}),title=composer.getByRole('textbox',{name:'Issue title',exact:true}),description=composer.getByRole('textbox',{name:'What needs to change?',exact:true});
  const idle=()=>page.waitForFunction(()=>!document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.work-item[data-state=text]'));
  const start=async()=>{await page.goto(base);await page.getByRole('button',{name:'Leave feedback',exact:true}).click();await page.keyboard.press('p');await composer.waitFor();assert.equal(await title.getAttribute('maxlength'),null);};
  const dictate=async value=>{await title.focus();await page.keyboard.insertText(value);assert.equal(await title.inputValue(),value,'Native text insertion must keep the complete dictation');};
  const save=async()=>{await title.press('Control+Enter');await composer.waitFor({state:'hidden'});await idle();return items.at(-1);};
  const first='Please replace the heading with the approved wording and make sure the revised layout preserves the generous spacing around the main call to action.';
  assert.ok(first.length>120);
  const cases=[
   [first+' Use the blue button. Keep its current link.','',first,'Use the blue button. Keep its current link.'],
   ['A single title with no sentence punctuation '+ 'and more dictated detail '.repeat(12),'',null,''],
   ['Dr. Smith needs a new photo. Use the approved portrait.','','Dr. Smith needs a new photo.','Use the approved portrait.'],
   ['Use version 2.5 from https://example.test/logo.png. Keep it centered.','','Use version 2.5 from https://example.test/logo.png.','Keep it centered.'],
   ['“Move the heading?” Yes, to the left! Keep the margin.','','“Move the heading?”','Yes, to the left! Keep the margin.'],
   ['把这个标题改掉。然后替换照片。','','把这个标题改掉。','然后替换照片。'],
   ['Fix the heading. Add more breathing room.','   ','Fix the heading.','Add more breathing room.'],
   [first+' Keep this title intact.','Existing description stays exactly as written.',null,'Existing description stays exactly as written.'],
   ['Title only','','Title only','']
  ];
  for(const [input,body,expectedTitle,expectedBody]of cases){await start();await dictate(input);await description.fill(body);const saved=await save();assert.equal(saved.title,expectedTitle??input.trim());assert.equal(saved.body,expectedBody);}
  await start();const oversized='x'.repeat(20001),count=writes.length;await dictate(oversized);await title.press('Control+Enter');await page.getByText('Titles and descriptions can each contain up to 20,000 characters. Your draft is kept.',{exact:true}).waitFor();assert.equal(writes.length,count);assert.equal(await title.inputValue(),oversized);assert.equal(await composer.isVisible(),true);
  await title.fill('x'.repeat(20000));assert.equal((await save()).title.length,20000,'The practical storage limit is inclusive');
  // Editing the title of an existing empty-description note splits atomically in the same request.
  const item=items.find(item=>item.title==='Title only');await page.goto(base+'/#feedbackpress='+item.id);
  const popup=page.getByRole('region',{name:'Issue details',exact:true}),editTitle=popup.getByRole('textbox',{name:'Edit issue title',exact:true});
  await popup.locator('.issue-title').dblclick();await editTitle.waitFor();assert.equal(await editTitle.getAttribute('maxlength'),null);
  await editTitle.fill(first+' Explain the revised layout here.');await editTitle.press('Enter');await idle();assert.equal(item.title,first);assert.equal(item.body,'Explain the revised layout here.');
  await popup.locator('.issue-title').dblclick();await editTitle.fill(first+' Keep both sentences in this title.');await editTitle.press('Enter');await idle();assert.equal(item.title,first+' Keep both sentences in this title.');assert.equal(item.body,'Explain the revised layout here.');
  const beforeNoop=writes.length;await popup.locator('.issue-title').dblclick();await editTitle.press('Enter');assert.equal(await editTitle.count(),0);assert.equal(writes.length,beforeNoop);
  // Full-note editing uses the same rule, and clearing only a description never rewrites its title.
  await popup.getByRole('button',{name:'Actions for issue',exact:true}).click();await popup.locator('.note-actions:popover-open').getByRole('button',{name:'Edit',exact:true}).click();
  const editBody=popup.getByRole('textbox',{name:'Edit comment',exact:true});await editTitle.fill('Update the photo. Use the landscape crop.');await editBody.fill('');await editBody.press('Control+Enter');await idle();assert.equal(item.title,'Update the photo.');assert.equal(item.body,'Use the landscape crop.');
  await popup.locator('.comment').first().dblclick();await editBody.fill('');await editBody.press('Control+Enter');await idle();assert.equal(item.body,'');assert.equal(item.title,'Update the photo.','Description-only editing preserves the title');
  await popup.locator('.issue-title').dblclick();await editTitle.fill('Move the heading. Keep it above the photo.');await popup.locator('.popup-header').click({position:{x:3,y:3}});await idle();assert.equal(item.title,'Move the heading.');assert.equal(item.body,'Keep it above the photo.','Click-away title saves split just like Enter');
  const beforeOversizedEdit=writes.length;await popup.locator('.issue-title').dblclick();await editTitle.fill(oversized);await editTitle.press('Enter');assert.equal(writes.length,beforeOversizedEdit);assert.equal(await editTitle.inputValue(),oversized,'An oversized title edit remains editable');await editTitle.fill('Corrected title');await editTitle.press('Enter');await idle();assert.equal(item.title,'Corrected title');assert.equal(item.body,'Keep it above the photo.');
  assert.deepEqual(errors,[]);console.log('PASS Uncut native dictation, long first/single sentences, automatic sentence split, punctuation/URLs/decimals/abbreviations/Unicode, existing descriptions, safe bounds, inline/full title edits and unchanged-edit cancellation. No real feedback writes.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
