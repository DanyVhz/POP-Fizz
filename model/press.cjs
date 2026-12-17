// Print separations from the 2D label. Render the ink only, not the metal highlights.
const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({reducedMotion:'reduce'});
 await page.goto(require('node:url').pathToFileURL(require('node:path').resolve('../index.html')).href+'?view=2d');
 await page.evaluate(()=>document.fonts.ready);
 for(let i=0;i<4;i++){
 const data=await page.evaluate(async i=>{
  selectFlavor(i);
  const el=document.querySelector('.sleeve'), ground=el.style.getPropertyValue('--base'), ink=el.style.getPropertyValue('--ink-label'),paper=el.style.getPropertyValue('--paper');
  const W=2048,H=1184,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const c=canvas.getContext('2d');c.scale(W/1280,H/740);
  c.fillStyle=ground;c.fillRect(0,0,1280,740);
  // Face spans ~140 degrees. Leave the outer columns for technical copy.
  let logo=document.querySelector('.stamp').innerHTML;
  let pattern=el.querySelector('.pattern').innerHTML;
  const art=('<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="260 265 430 600" preserveAspectRatio="none"><g fill="'+ink+'">'+pattern+'<g transform="translate(345 794) rotate(-90) scale(.568 .454)">'+logo+'</g></g></svg>').replaceAll('var(--paper)',paper).replaceAll('var(--ink-label)',ink).replaceAll('var(--base)',ground);
  const im=new Image(); im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art);await im.decode();
  c.drawImage(im,364,82,552,604);
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const text=(s,x,y,style,color,width)=>{
    c.save();c.font=style;c.fillStyle=color;
    c.translate(x,y);if(width)c.scale(width/c.measureText(s).width,1);c.fillText(s,0,0);c.restore();
  };
  const id='0'+(i+1),name=flavors[i][0];
  const mono='14px Plex', small='11px Plex', hi=i===2?paper:ground;
  rect(0,0,1280,87,'#151616');rect(0,85,1280,3,hi);
  for(let n=0;n<3;n++)text('BUILT TO BURST   +   POP! FIZZ',n*426+46,65,'16px Plex',hi,331);
  c.save();c.translate(767,620);c.rotate(-Math.PI/2);
  rect(0,-2,487,69,ink);text(id+' / '+name,12,49,'850 46px Anybody',ground,463);c.restore();
  rect(463,631,355,32,ground);text('CARBONATED SODA / 330 ML',474,654,'18px Plex',ink,331);
  c.save();c.translate(393,601);c.rotate(-Math.PI/2);rect(-10,-30,446,42,ground);
  rect(-7,-27,181,52,'#f8f6e8');for(let j=0;j<42;j++)rect(j*4,-21,1+(j*17%3),39,'#111');
  text('UNDER PRESSURE   /   '+id,190,2,mono,ink,236);c.restore();
  for(let k=0;k<22;k++)rect(321,99+k*26,13,k%5===0?5:1,ink);
  for(let k=0;k<16;k++)rect(944,113+k*34,10,19,ink);
  // Reverse of the can is a separate editorial panel with a custom flavor seal.
  c.save();c.translate(976,0);
  [0,-904].forEach((x,j)=>{
    c.save();c.translate(x,0);
    text('PF / '+id+'        POP! FIZZ',0,139,mono,ink,208);
    rect(0,151,210,3,ink);
    text(j?'BUILT':'POP!',-3,255,'900 112px Shoulders',ink,209);
    text(j?'TO BURST':name,0,304,'900 49px Anybody',ink,208);
    rect(0,325,209,1,ink);
    text(j?'UNDER PRESSURE':'SMALL BATCH / '+id,0,355,'700 19px Grotesk',ink,208);
    const lines=j?['COLD CAN. CLEAN BREAK.','A SHARP CRACK, THEN','A THOUSAND TINY BUBBLES.','SERVE ICE COLD.']:['FIZZ SERIES   /   VOL. '+id,'330 ML   /   SPARKLING','RECYCLABLE ALUMINIUM','DESIGN STUDY  /  POP!'];
    lines.forEach((s,k)=>text(s,0,394+21*k,mono,ink));
    rect(0,502,210,1,ink);
    for(let n=0;n<25;n++){c.save();c.translate(62,578);c.rotate(n*Math.PI*2/25);rect(21+n%3*3,0,22+i*3,2,ink);c.restore()}
    text(id,131,605,'900 84px Shoulders',ink,76);
    c.restore()
  });c.restore();
  for(let n=0;n<12;n++){const y=108+n*48;rect(10,y,44,2,ink);rect(1224,y,44,2,ink);rect(22,y+10,20,2,ink);rect(1236,y+10,20,2,ink)}
  rect(0,682,1280,58,'#151616');
  for(let k=0;k<80;k++){c.save();c.translate(k*16,694);c.transform(1,0,-.7,1,0,0);rect(0,0,8,7,hi);c.restore()}
  return canvas.toDataURL().split(',')[1];
 },i);
 fs.writeFileSync('maps/ink'+i+'.png',Buffer.from(data,'base64'));
 }
 }finally{await browser.close()}
})();
