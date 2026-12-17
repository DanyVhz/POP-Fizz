// Local regression check. Optional dependency: Playwright in the model folder.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'model')]}));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
 try{
  for(const [width,height] of [[1366,768],[390,844],[320,640]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   page.on('requestfailed',req=>errors.push(req.url().slice(0,100)));
   page.setDefaultTimeout(8500);
   await page.context().setOffline(true);
   const html=pathToFileURL(path.resolve(__dirname,process.argv[2]||'index.html'));
   const flat=width===320;
   html.search=flat?'view=2d':'view=3d';
   await page.goto(html.href);
   await page.evaluate(()=>document.fonts.ready);
   if(!flat)await page.waitForSelector('.product.spatial');
   assert.equal(await page.evaluate(()=>document.body.scrollWidth),width);
   await page.keyboard.press('Tab');
   assert(await page.locator('.skip').evaluate(el=>el===document.activeElement));
   await page.keyboard.press('Enter');
   await page.waitForSelector('#archive:focus');
   await page.locator('.lineup button').first().press('ArrowRight');
   assert.equal(await page.innerText('.record strong'),'BITTER CITRUS');
   if(!flat){
    await page.waitForSelector('.lineup canvas');
    await page.keyboard.press('ArrowUp');
   }
   await page.locator('#archive [data-go="burst"]').press('Enter');
   await page.locator('.frames button').last().press('Enter');
   assert.equal(await page.getAttribute('#burst','data-frame'),'1');
   await page.locator('#burst .issue [data-go="pack"]').press('Enter');
   if(!flat)await page.waitForSelector('.turntable.live');
   await page.locator('#even').press('Enter');
   await page.waitForSelector('#checkout:focus');
   await page.keyboard.press('Enter');
   await page.waitForSelector('dialog[open]');
   await page.reload();
   assert.equal(await page.innerText('#count'),'12');
   await page.locator('#pack [data-open="cart"]').press('Enter');
   await page.locator('dialog [data-delta="-1"]').press('Enter');
   assert.equal(await page.innerText('#count'),'00');
   await page.locator('[data-undo]').press('Enter');
   assert.equal(await page.innerText('#count'),'12');
   await page.keyboard.press('Escape');
   assert.deepEqual(errors,[]);
   console.log(width,'PASS');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
