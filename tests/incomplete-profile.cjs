// All browser traffic intercepted; no site, account, feedback or email changes.
const {chromium}=require('playwright'), fs=require('node:fs'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  for(const [width,colorScheme] of [[1280,'light'],[390,'dark']]) {
   const context=await browser.newContext({viewport:{width,height:850},colorScheme}), calls=[], errors=[];
   let completed=false, attempts=0;
   await context.route('**/*',route=>{
    const req=route.request(),url=new URL(req.url());
    if(url.pathname==='/review.js')return route.fulfill({contentType:'text/javascript',body:fs.readFileSync('assets/review.js')});
    if(url.pathname==='/review.css')return route.fulfill({contentType:'text/css',body:fs.readFileSync('assets/review.css')});
    if(url.pathname.endsWith('.woff2'))return route.fulfill({contentType:'font/woff2',body:fs.readFileSync('assets/fonts/InterVariable.woff2')});
    if(url.pathname.startsWith('/api/')) {
     calls.push(url.pathname);
     if(url.pathname==='/api/identity/profile') {
      const body=req.postDataJSON();assert.deepEqual(body,{author:'Reviewer',author_email:'reviewer@example.test'});
      assert.equal(req.headers()['x-wp-nonce'],'fixture');
      if(++attempts===1)return route.fulfill({status:400,json:{message:'That email address is already in use.'}});
      completed=true;return route.fulfill({json:{saved:true}});
     }
     return route.fulfill({json:url.pathname==='/api/issues'?{issues:[],total:0,page:1}:url.pathname==='/api/review-access'?{can_create:true}:[]});
    }
    if(url.origin!=='https://test-feedbackpress.test')return route.abort();
    return route.fulfill({contentType:'text/html',body:`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><h1>Profile fixture</h1><script>window.FeedbackPressConfig=${JSON.stringify({api:'https://test-feedbackpress.test/api/',home:'https://test-feedbackpress.test',css:'https://test-feedbackpress.test/review.css',nonce:'fixture',needsProfile:!completed,userName:completed?'Reviewer':'admin',authorId:completed?'a'.repeat(64):'',privateNotes:completed,activitySync:false})}</script><script src="/review.js"></script>`});
   });
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
   await page.goto('https://test-feedbackpress.test/');
   const prompt=page.getByRole('region',{name:'Introduce yourself',exact:true});
   await prompt.getByRole('heading',{name:'Who are you?'}).waitFor();
   assert.deepEqual(calls,[],'Incomplete identity made background service requests');
   await prompt.getByRole('button',{name:'Dismiss name prompt'}).click();
   assert.equal(await prompt.isVisible(),false);
   await page.getByRole('button',{name:'View issues',exact:true}).click();
   await prompt.getByRole('heading',{name:'Who are you?'}).waitFor();
   assert.deepEqual(calls,[],'Dismissal bypassed the identity gate');
   assert.equal(await prompt.getByRole('link').count(),0,'Logged-in user asked to log in again');
   await prompt.getByRole('textbox',{name:'Your name',exact:true}).fill('Reviewer');
   await prompt.getByRole('textbox',{name:'Email address',exact:true}).fill('bad-email');
   await prompt.getByRole('button',{name:'Save and continue'}).click();assert.deepEqual(calls,[],'Invalid email submitted');
   await prompt.getByRole('textbox',{name:'Email address',exact:true}).fill('reviewer@example.test');
   await prompt.getByRole('button',{name:'Save and continue'}).click();
   await prompt.getByRole('status').filter({hasText:'already in use'}).waitFor();
   assert.equal(await prompt.getByRole('textbox',{name:'Your name',exact:true}).inputValue(),'Reviewer');
   const bounds=await prompt.boundingBox();assert(bounds.x>=0&&bounds.x+bounds.width<=width+1,'Prompt exceeds viewport');
   await page.screenshot({path:`/tmp/feedbackpress-profile-${width}.png`});
   await prompt.getByRole('button',{name:'Save and continue'}).click();
   await page.waitForFunction(()=>window.FeedbackPressConfig.needsProfile===false);
   await page.getByRole('button',{name:'View issues',exact:true}).waitFor();
   assert.equal(await prompt.isVisible(),false,'Prompt survived successful reload');
   assert.deepEqual(errors,[]);await context.close();
  }
  console.log('PASS incomplete-profile prompt on desktop/light and mobile/dark: no invalid actor requests, validation, save retry, retained input and successful reload.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
