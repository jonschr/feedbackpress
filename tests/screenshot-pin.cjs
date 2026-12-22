const { presentationChoice } = require('./presentation.cjs');
// Requires Playwright and installed Chrome: node tests/screenshot-pin.cjs. All API writes are intercepted.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
const root=require('node:path').resolve(__dirname,'..'),base='https://feedbackpress.test';
async function scenario({width,height,dpr=1,point,pageFeedback=false,delay=false,fail=false,room=null,layout='room',scroll=600,motion=false,touch=false,name}){
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:touch,isMobile:touch,reducedMotion:motion?'no-preference':'reduce'}),items=[];let files=0;const errors=[];
 await ctx.addInitScript(base=>localStorage.setItem('feedbackpress-marker-style:'+base,'sticky'),base);
 await ctx.route(base+'/**',async route=>{const url=new URL(route.request().url());if(url.pathname==='/review.css')return route.fulfill({contentType:'text/css',body:fs.readFileSync(root+'/assets/review.css','utf8')});if(url.pathname==='/review.js')return route.fulfill({contentType:'text/javascript',body:fs.readFileSync(root+'/assets/review.js','utf8')});if(url.pathname==='/capture.js')return route.fulfill({contentType:'text/javascript',body:fs.readFileSync(root+'/assets/vendor/html2canvas-pro.min.js','utf8')});if(url.pathname==='/api/issues'&&route.request().method()==='GET')return route.fulfill({json:{issues:items,total:items.length,page:1,order:'number'}});if(url.pathname==='/api/issues'&&route.request().method()==='POST'){const body=route.request().postDataJSON();const item={...body,id:'11111111-1111-4111-8111-111111111111',number:'1',status:'todo',conflict:false,heads:[],revision:'1',created_at:'2026-11-05T12:00:00Z',activity:[],files:[]};items.push(item);return route.fulfill({status:201,json:item})}if(url.pathname.endsWith('/files')){files++;assert.ok(route.request().postDataBuffer().includes(Buffer.from('filename="screenshot.jpg"')));return route.fulfill({json:items[0]})}if(url.pathname.startsWith('/api/'))return route.fulfill({status:404,json:{message:'Missing'}});
 return route.fulfill({contentType:'text/html',body:`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#eee}body{height:2400px;font:24px sans-serif}#target{position:absolute;top:900px;left:0;width:100%;height:200px;background:#ddd}${room?'#target{position:relative;top:auto;margin-top:900px}':''}#adminbar{position:fixed;inset:0 0 auto;height:32px;background:rgb(40,60,80)}#target{cursor:help!important}#target p{margin:30px}#target input{margin-left:30px}</style></head><body><div id="adminbar">Admin</div><div id="target"><p>Original pinned section</p><input value="Hidden field"></div><script src="/capture.js"></script><script>
 window.fpUploads=[];window.fpRendered=false;window.fpMode=${JSON.stringify({delay,fail})};const realCapture=window.html2canvas.default||window.html2canvas;window.html2canvas=async(...args)=>{if(fpMode.fail)throw Error('Expected failure');window.fpLiveBefore={rect:document.documentElement.getBoundingClientRect().toJSON(),x:scrollX,y:scrollY};const options=args[1],onclone=options.onclone;options.onclone=doc=>{onclone(doc);window.fpClone={room:doc.documentElement.hasAttribute('data-feedbackpress-room'),width:doc.querySelector('#target').getBoundingClientRect().width,bar:doc.querySelector('#adminbar').getBoundingClientRect().toJSON(),field:getComputedStyle(doc.querySelector('input')).visibility,y:doc.defaultView.scrollY}};const canvas=await realCapture(...args);window.fpLiveAfter={rect:document.documentElement.getBoundingClientRect().toJSON(),x:scrollX,y:scrollY};fpRendered=true;if(fpMode.delay)await new Promise(resolve=>window.fpRelease=resolve);return canvas};const realFetch=window.fetch.bind(window);window.fetch=async(url,options)=>{if(options?.body instanceof FormData&&options.body.get('screenshot')==='1'){const file=options.body.get('file');const data=await new Promise(resolve=>{const reader=new FileReader;reader.onload=()=>resolve(reader.result);reader.readAsDataURL(file)});fpUploads.push({data,mime:file.type,size:file.size})}return realFetch(url,options)};window.FeedbackPressConfig={home:'${base}',api:'${base}/api/',nonce:'test',userName:'Screenshot tester',css:'${base}/review.css',maxBytes:15728640};</script><script src="/review.js"></script></body></html>`});
 });
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'/test/');if(room){await p.getByRole('button',{name:'View issues',exact:true}).click();const panel=p.getByRole('complementary',{name:'Issues',exact:true});await presentationChoice(panel, room==='left'?'Left':'Right').check();await presentationChoice(panel, layout==='room'?'Make room':'Overlay page').check();}await p.evaluate(y=>scrollTo(0,y),scroll);await p.getByRole('button',{name:'Leave feedback',exact:true}).click();
 const cursor=await p.locator('#target').evaluate(n=>({value:getComputedStyle(n).cursor,ink:getComputedStyle(document.querySelector('#feedbackpress-root')).getPropertyValue('--fp-todo-ink').trim(),ui:getComputedStyle(document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.launcher button')).cursor}));assert.match(cursor.value,/data:image\/svg\+xml/);assert.ok(decodeURIComponent(cursor.value).includes('--status-ink: '+cursor.ink));assert.match(cursor.value,/50 71/);assert.equal(cursor.ui,'pointer');
 if(motion){const data=cursor.value.match(/url\("([^"]+)"\)/)[1];fs.mkdirSync(root+'/.impeccable/review',{recursive:true});fs.writeFileSync(root+'/.impeccable/review/placement-cursor.svg',decodeURIComponent(data.slice(data.indexOf(',')+1)));
  const metal=await p.evaluate(async src=>{const image=new Image;image.src=src;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const g=canvas.getContext('2d');g.drawImage(image,0,0);return [6,12,18].map(distance=>[...g.getImageData(Math.round(50+distance*.488),Math.round(71-distance*.873),1,1).data]);},data);
  assert.ok(metal.every(([r,g,b,a])=>a>160&&Math.min(r,g,b)>95&&Math.max(r,g,b)-Math.min(r,g,b)<35),'The native cursor must show a continuous visible metal shaft: '+JSON.stringify(metal));
 }
 const capturePoint=room&&layout==='room'&&!pageFeedback?await p.evaluate(point=>{const rect=document.documentElement.getBoundingClientRect(),scale=rect.width/innerWidth;return {x:(point.x-rect.left)/scale,y:point.y}},point):point;
 if(motion)await p.evaluate(()=>{const root=document.querySelector('#feedbackpress-root').shadowRoot;const observer=new MutationObserver(()=>{const press=root.querySelector('.placement-press');if(!press)return;for(const animation of press.getAnimations({subtree:true})){animation.pause();animation.currentTime=0;}observer.disconnect();});observer.observe(root,{childList:true});});
 if(pageFeedback)await p.keyboard.press('p');else if(touch)await p.touchscreen.tap(point.x,point.y);else await p.mouse.click(point.x,point.y);
 const composer=p.getByRole('region',{name:'New feedback',exact:true});await composer.waitFor();assert.equal(await p.locator('#target').evaluate(n=>getComputedStyle(n).cursor),'help');
 if(motion){
  const press=p.locator('.placement-press');await press.waitFor();assert.equal(await press.evaluate(n=>getComputedStyle(n).pointerEvents),'none');
  const shadow=press.locator('[data-placement-part=shadow]'),needle=press.locator('[data-placement-part=needle]');assert.equal(await shadow.evaluate(n=>Number(getComputedStyle(n).opacity)),.45);assert.equal(await needle.evaluate(n=>Number(getComputedStyle(n).opacity)),1);
  fs.mkdirSync(root+'/.impeccable/review',{recursive:true});await p.screenshot({path:root+'/.impeccable/review/pin-press-'+(touch?'mobile-':'')+'start.png'});
  await press.evaluate(n=>n.getAnimations({subtree:true}).forEach(a=>a.currentTime=160));assert.ok(await shadow.evaluate(n=>Number(getComputedStyle(n).opacity))>.45);await p.screenshot({path:root+'/.impeccable/review/pin-press-'+(touch?'mobile-':'')+'mid.png'});
  await press.evaluate(n=>n.getAnimations({subtree:true}).forEach(a=>a.finish()));await press.waitFor({state:'detached'});assert.equal(await p.locator('.draft-pin').evaluate(n=>getComputedStyle(n).visibility),'visible');await p.screenshot({path:root+'/.impeccable/review/pin-press-'+(touch?'mobile-':'')+'end.png'});
 }else assert.equal(await p.locator('.placement-press').count(),0,'Reduced motion places the pin immediately');
 if(delay){await p.waitForFunction(()=>window.fpRendered&&window.fpRelease);await p.evaluate(()=>{document.querySelector('#target').style.display='none';scrollTo(0,1100);fpRelease()});}
 await composer.getByRole('textbox',{name:'Issue title',exact:true}).fill('Screenshot issue');await composer.getByRole('textbox',{name:'What needs to change?',exact:true}).fill('Screenshot marker '+name);await composer.getByRole('button',{name:'Submit feedback',exact:true}).click();await p.waitForFunction(()=>document.querySelector('#feedbackpress-root').shadowRoot.querySelector('.work-item[data-state=done]'));
 assert.equal(items.length,1);assert.equal(files,fail?0:1);if(!fail){const capture=await p.evaluate(()=>({before:fpLiveBefore,after:fpLiveAfter,clone:fpClone}));assert.deepEqual(capture.before,capture.after);assert.equal(capture.clone.room,false);assert.ok(Math.abs(capture.clone.width-width)<1,JSON.stringify(capture));assert.equal(capture.clone.field,'hidden');assert.ok(Math.abs(capture.clone.bar.width-width)<1,JSON.stringify(capture));assert.ok(Math.abs(capture.clone.bar.y)<1,JSON.stringify(capture));const upload=await p.evaluate(()=>fpUploads[0]);assert.equal(upload.mime,'image/jpeg');if(name==='desktop-original-location')fs.writeFileSync('/tmp/feedbackpress-automatic-screenshot.jpg',Buffer.from(upload.data.split(',')[1],'base64'));assert.deepEqual([...Buffer.from(upload.data.split(',')[1],'base64').subarray(0,3)],[255,216,255],'Uploaded screenshot must contain actual JPEG bytes');const result=await p.evaluate(async({data,point,pageFeedback})=>{const image=await createImageBitmap(await(await fetch(data)).blob());const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const g=canvas.getContext('2d');g.drawImage(image,0,0);const sx=image.width/innerWidth,sy=image.height/innerHeight;const pixel=(x,y)=>[...g.getImageData(Math.max(0,Math.min(image.width-1,Math.round(x*sx))),Math.max(0,Math.min(image.height-1,Math.round(y*sy))),1,1).data].slice(0,3);const rgba=g.getImageData(0,0,image.width,image.height).data;let amber=0;for(let n=0;n<rgba.length;n+=4)if(Math.abs(rgba[n]-152)<24&&Math.abs(rgba[n+1]-113)<24&&Math.abs(rgba[n+2]-31)<24)amber++;return{width:image.width,height:image.height,center:point?pixel(point.x,point.y):null,ring:point?pixel(point.x+7,point.y):null,near:point?pixel(point.x+30,point.y):null,left:point?pixel(15,point.y):null,right:point?pixel(innerWidth-15,point.y):null,bar:pixel(innerWidth-15,16),amber}}, {data:upload.data,point:capturePoint,pageFeedback});assert.equal(result.width,Math.floor(width*Math.min(dpr,1.5)));assert.equal(result.height,Math.floor(height*Math.min(dpr,1.5)));if(pageFeedback)assert.equal(result.amber,0);else{assert.ok(result.center.every(v=>v>220),JSON.stringify(result));assert.ok(Math.abs(result.ring[0]-152)<30&&Math.abs(result.ring[1]-113)<30&&Math.abs(result.ring[2]-31)<30,JSON.stringify(result));assert.ok(result.amber>150,JSON.stringify(result));if(room){for(const sample of ['near','left','right'])assert.ok(result[sample].every(v=>Math.abs(v-221)<8),JSON.stringify(result));assert.ok(result.bar.every((v,i)=>Math.abs(v-[40,60,80][i])<8),JSON.stringify(result));}}
}
 assert.match(await p.locator('#target').evaluate(n=>getComputedStyle(n).cursor),/data:image\/svg\+xml/);await p.keyboard.press('Escape');assert.equal(await p.locator('#target').evaluate(n=>getComputedStyle(n).cursor),'help');assert.equal(await p.locator('style[data-feedbackpress-cursor]').textContent(),'');
 if(name==='right-sidebar-unscaled-real-renderer'){
  const target=p.locator('#target'),cursor=()=>target.evaluate(n=>getComputedStyle(n).cursor);
  await p.getByRole('button',{name:'View issues',exact:true}).click();
  await p.getByRole('button',{name:'Markers: sticky notes',exact:true}).click();
  await p.getByRole('button',{name:'Leave feedback',exact:true}).click();
  assert.equal(await cursor(),'crosshair','Numbered-pin placement must never use pushpin artwork');
  await p.getByRole('button',{name:'Markers: numbered pins',exact:true}).click();
  assert.match(await cursor(),/data:image\/svg\+xml/,'Switching to sticky notes updates the active cursor');
  await p.getByRole('button',{name:'Markers: sticky notes',exact:true}).click();
  assert.equal(await cursor(),'crosshair','Switching back clears the pushpin cursor immediately');
  await p.keyboard.press('t');assert.equal(await cursor(),'text');
  await p.getByRole('button',{name:'Markers: numbered pins',exact:true}).click();
  assert.equal(await cursor(),'text','Marker style must not replace the text-mode cursor');
  await p.keyboard.press('t');assert.equal(await cursor(),'help');
  await p.getByRole('button',{name:'Markers: sticky notes',exact:true}).click();
  await p.keyboard.press('c');await target.click({position:{x:10,y:10}});
  await composer.waitFor();assert.equal(await cursor(),'help');
  assert.equal(await p.locator('.placement-press').count(),0,'Numbered pins must not reuse cached pushpin press artwork');
  const draftMarker=p.locator('.draft-pin'),draftArtwork=draftMarker.locator('.pin-art');
  assert.equal(await draftMarker.isVisible(),true,'Keep a location marker while composing');
  assert.equal(await draftMarker.evaluate(n=>getComputedStyle(n).pointerEvents),'none','Draft markers must not intercept page interactions');
  assert.equal(await draftArtwork.isVisible(),false,'Numbered-pin drafts must never show 3D pushpin artwork');
  const flat=await draftMarker.evaluate(n=>{const s=getComputedStyle(n);return {width:s.width,height:s.height,background:s.backgroundColor,radius:s.borderRadius}});
  assert.equal(flat.width,'30px');assert.equal(flat.height,'30px');assert.equal(flat.radius,'50%');assert.notEqual(flat.background,'rgba(0, 0, 0, 0)');
  const location=()=>draftMarker.evaluate(n=>({left:n.style.left,top:n.style.top})),anchor=await location();
  await composer.getByRole('textbox',{name:'Issue title',exact:true}).fill('Keep this unsent draft');
  await p.getByRole('button',{name:'Markers: numbered pins',exact:true}).click();
  assert.equal(await draftArtwork.isVisible(),true,'Enabling sticky notes updates the open draft marker');
  assert.deepEqual(await location(),anchor,'Changing marker style keeps the draft anchor');
  await p.getByRole('button',{name:'Markers: sticky notes',exact:true}).click();
  assert.equal(await draftArtwork.isVisible(),false,'Disabling sticky notes clears draft pushpin artwork immediately');
  assert.deepEqual(await location(),anchor);
  assert.equal(await composer.getByRole('textbox',{name:'Issue title',exact:true}).inputValue(),'Keep this unsent draft');
  await p.keyboard.press('Escape');assert.equal(await cursor(),'help');assert.equal(await draftMarker.isVisible(),false);
 }
 assert.deepEqual(errors,[]);await ctx.close();console.log('PASS '+name);
}
await scenario({width:1440,height:900,point:{x:310,y:400},motion:true,name:'animated-pin-press'});
await scenario({width:390,height:844,dpr:2,point:{x:150,y:400},motion:true,touch:true,name:'touch-pin-press'});
await scenario({width:1440,height:900,point:{x:310,y:400},delay:true,name:'desktop-original-location'});
await scenario({width:1440,height:900,point:{x:710,y:110},room:'left',name:'left-sidebar-unscaled-real-renderer'});
await scenario({width:1440,height:900,point:{x:310,y:110},room:'right',name:'right-sidebar-unscaled-real-renderer'});
await scenario({width:1440,height:900,point:{x:310,y:650},scroll:100,room:'right',name:'right-sidebar-low-pin-stays-in-frame'});
await scenario({width:1440,height:900,dpr:2,point:{x:710,y:110},room:'left',name:'left-sidebar-high-dpi'});
await scenario({width:1440,height:900,point:{x:310,y:400},room:'right',layout:'overlay',name:'overlay-sidebar-unchanged'});
await scenario({width:1440,height:900,pageFeedback:true,room:'left',name:'scaled-whole-page-no-pin'});
await scenario({width:390,height:844,dpr:2,point:{x:3,y:400},name:'mobile-edge-scaled'});
await scenario({width:800,height:700,pageFeedback:true,name:'whole-page-no-pin'});
await scenario({width:800,height:700,point:{x:310,y:400},fail:true,name:'capture-failure-comment-kept'});
console.log('Screenshot marker checks passed using real bundled renderer and intercepted API writes. No client data changed.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
