(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const burst=$('#burst'),frames=[...burst.querySelectorAll('.film')];
 const captions=['01 / FULL DROP','02 / CURBSIDE','03 / OFF THE GROUND'];
 const descriptions=['The four POP! Fizz cans bursting open against the dark.','A skater on the curb holding a cold Acid Lime can under direct flash.','A skateboarder jumping over the lens against the night sky.'];
 const packTitle=$('#pack-title');
 function measure(){
   burst.style.setProperty('--filmW',Math.ceil(burst.clientHeight*2.016)+'px');
   packTitle.style.setProperty('--fit-pack',$('.mixhead').clientWidth/inkWidth(packTitle));
 }
 document.fonts.ready.then(measure);
 const observer=new ResizeObserver(measure);
 observer.observe(burst);observer.observe($('.mixhead'));
 let frame=0,layer=1,press;
 function advance(direction){
   const total=campaign.length,last=frame,next=n=>(n+1)%total;
   frame=direction?(frame+direction+total)%total:0;
   // Two layers are enough for any number of frames.
   layer=1-layer;
   const photo=frames[layer],old=frames[1-layer];
   if(burst.classList.contains('media-ready'))photo.style.backgroundImage='url("'+campaign[frame]+'")';
   $('.proof i').style.backgroundImage=burst.classList.contains('media-ready')?'url("'+campaign[next(frame)]+'")':'';
   gsap.killTweensOf(frames);
   photo.style.zIndex='-2';old.style.zIndex='-3';
   photo.setAttribute('role','img');photo.setAttribute('aria-label',descriptions[frame]);
   photo.removeAttribute('aria-hidden');old.setAttribute('aria-hidden','true');
   $('.frames span').textContent=captions[frame];
   burst.dataset.frame=frame;
   $('.proof').setAttribute('aria-label','Next / '+captions[next(frame)]);
   $('.proof b').textContent='NEXT / '+captions[next(frame)].slice(0,2);
   gsap.set(old,{clipPath:'none',filter:'none',scale:1});
   gsap.set(photo,{visibility:'visible',clipPath:'none',filter:'none',scale:1});
   if(!direction||reduce.matches)return;
   gsap.fromTo(photo,{clipPath:direction>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',filter:'brightness(1.65)',scale:1.09},
     {clipPath:'inset(0 0% 0 0%)',filter:'brightness(1)',scale:1,duration:.54,ease:'power3.out'});
 }
 $('.proof').onclick=()=>advance(1);
 advance(0);
 addEventListener('plate',()=>{if(burst.classList.contains('media-ready')&&!frames[layer].style.backgroundImage){frames[layer].style.backgroundImage='url("'+campaign[frame]+'")';$('.proof i').style.backgroundImage='url("'+campaign[(frame+1)%campaign.length]+'")'}});
 burst.querySelectorAll('.frames button').forEach((el,i)=>el.onclick=()=>advance(i?1:-1));
 burst.onpointerdown=e=>{press=e.target.closest('button')?null:[e.clientX,e.clientY]};
 burst.onpointerup=e=>{
   if(press&&Math.abs(e.clientX-press[0])>52&&Math.abs(e.clientY-press[1])<55)advance(Math.sign(press[0]-e.clientX));
   press=null;
 };
 burst.onpointercancel=()=>press=null;
 gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
   // The pressure gauge opens into the macro shot, then the contact sheet feeds into the campaign.
   gsap.fromTo('.exposure',{clipPath:'circle(9% at 70% 50%)'},{clipPath:'circle(110% at 70% 50%)',ease:'none',scrollTrigger:{trigger:'#inside',start:'top 94%',end:'top 18%',scrub:true}});
   gsap.fromTo('#burst',{'--filmInset':'7%'},{'--filmInset':'0%',ease:'none',scrollTrigger:{trigger:'#burst',start:'top bottom',end:'top 28%',scrub:true}});
   gsap.fromTo('#burst-title',{skewX:-15,yPercent:35},{skewX:0,yPercent:0,ease:'none',scrollTrigger:{trigger:burst,start:'top bottom',end:'top 10%',scrub:true}});
 });
 const tray=$('.turntable'),canvas=tray.querySelector('canvas'),flat=$('.flat');
 const colors=['#d9f436','#ff8a30','#b4b2ff','#ff95bc'];
 const urls=[...document.querySelectorAll('.lineup img')].map(img=>img.src);
 const capacity=12;
 let list=[],rig,building=false,near=false,bad=false,grab;
 const orbit={angle:-.46,tilt:.65};
 const draftKey='pop.fizz.mix.v1';
 let beforeReset=null;
 try{
   const draft=JSON.parse(localStorage.getItem(draftKey));
   if(Array.isArray(draft)&&draft.length<=capacity&&draft.every(i=>Number.isInteger(i)&&i>=0&&i<4))list=draft;
 }catch{}
 const controls=flavors.map(([name],i)=>{
   const el=document.createElement('div');
   el.className='picker';el.style.setProperty('--sw',colors[i]);
   el.innerHTML='<button class="popcan" aria-label="Add '+name+'"><img loading="lazy" alt="" draggable="false"></button><b>'+name+'</b><div class="stepper"><button aria-label="Remove '+name+'">−</button><output></output><button aria-label="Increase '+name+'">+</button></div>';
   el.querySelector('img').src=urls[i];
   const [add,minus,plus]=el.querySelectorAll('button');
   add.onclick=plus.onclick=()=>{if(list.length<capacity){list.push(i);refresh(1)}};
   minus.onclick=()=>{const j=list.lastIndexOf(i);if(j>=0){list.splice(j,1);refresh()}};
   $('.pickers').append(el);
   return {add,minus,plus,out:el.querySelector('output')};
 });
 const slots=Array.from({length:capacity},()=>{
   const spot=document.createElement('i'),bar=document.createElement('i');
   flat.append(spot);$('.total div').append(bar);return {spot,bar};
 });
 const counts=()=>flavors.map((_,i)=>list.filter(n=>n===i).length);
 let queued=false;
 function paint(){
   if(queued||!near||document.hidden)return;
   queued=true;
   gsap.ticker.add(()=>{
     queued=false;
     if(near&&rig&&!bad&&volume.on)rig.draw(orbit.angle,orbit.tilt);
   },true);
 }
 function stagePack(added){
   if(!rig||bad)return;
   rig.contents(list);
   rig.slots.forEach((m,i)=>{
     if(!m.visible){gsap.killTweensOf(m.position);m.position.y=1.89}
     if(!reduce.matches&&near&&added&&i>=list.length-added&&m.visible){
       gsap.fromTo(m.position,{y:5.7},{y:1.89,delay:added===1?0:i*.042,duration:.42,ease:'bounce.out',overwrite:true,onUpdate:paint});
     }
   });
   paint();
 }
 function refresh(added=0){
   const focused=document.activeElement;
   const nums=counts(),left=capacity-list.length;
   if(list.length)beforeReset=null;
   try{localStorage.setItem(draftKey,JSON.stringify(list))}catch{}
   $("#even").disabled=!left;$("#even").textContent=!left?"CASE FULL ✓":list.length?"FILL REMAINING →":"MIX ALL FOUR →";
   controls.forEach(({out,add,minus,plus},i)=>{
     out.value=number(nums[i]);minus.disabled=!nums[i];add.disabled=plus.disabled=!left;
   });
   slots.forEach(({spot,bar},i)=>{
     spot.style.backgroundImage=i<list.length?'url("'+urls[list[i]]+'")':'';
     bar.classList.toggle('in',i<list.length);
     bar.style.setProperty('--sw',list[i]===2?'#1e1b24':colors[list[i]]||'transparent');
   });
   $('.total b').textContent=number(list.length)+' / 12 PACKED';
   $('#empty').disabled=!list.length&&!beforeReset;
   $('#empty').textContent=beforeReset?'UNDO RESET ↶':'RESET ↺';
   $('#checkout').disabled=!!left;
   $('#checkout').textContent=left?'ADD '+left+' MORE '+(left===1?'CAN':'CANS'):'ADD 12-PACK TO CART '+(catalog.price.pack==null?'→':'· '+money(catalog.price.pack));
   // Native disabled controls drop keyboard focus. Land on the next usable action.
   if(focused.disabled&&focused.closest('#pack')){
     const source=controls.find(c=>c.minus===focused);
     (source?source.plus:$('#checkout')).focus({preventScroll:true});
   }
   stagePack(added);
 }
 $('#empty').onclick=()=>{
   if(beforeReset){list=beforeReset;refresh(list.length)}
   else{beforeReset=list;list=[];refresh()}
 };
 $('#even').onclick=()=>{
   const added=capacity-list.length;
   while(list.length<capacity){
     const n=counts();list.push(n.indexOf(Math.min(...n)));
   }
   refresh(added);
 };
 $('#checkout').onclick=()=>{
   if(list.length!==capacity)return;
   const nums=counts(),key=nums.join('-');
   if(!packs.has(key))packs.set(key,{counts:nums,qty:0});
   packs.get(key).qty++;
   syncCart();showPanel('cart');
 };
 refresh();
 function flatMode(){
   tray.classList.remove('live');tray.removeAttribute('tabindex');
   $('#turnhint').textContent='12 × 330 ML';
 }
 function resize(){
   if(!rig||bad||!near)return;
   rig.resize(Math.min(1060,Math.round(canvas.clientWidth*Math.min(devicePixelRatio*1.35,2))));
   paint();
 }
 async function start(){
   if(!volume.on||bad){flatMode();return}
   if(!near||building)return;
   building=true;
   try{
     if(!rig){
       await document.fonts.ready;
       rig=await FizzModel.makeCarton(canvas,printMaps,$('.stamp'));
     }
     if(!near||!volume.on||bad)return;
     tray.classList.add('live');tray.tabIndex=0;
     tray.setAttribute('role','group');tray.setAttribute('aria-label','Pack preview. Drag or use arrow keys to rotate. Home resets.');
     $('#turnhint').textContent='DRAG TO TURN ↔';
     resize();stagePack(0);
   }catch{bad=true;flatMode()}finally{building=false}
 }
 flatMode();
 new IntersectionObserver(([entry])=>{near=entry.isIntersecting;start()},{rootMargin:'250px'}).observe(tray);
 new ResizeObserver(resize).observe(tray);
 new MutationObserver(start).observe($('.dimension'),{attributes:true,attributeFilter:['aria-pressed']});
 canvas.addEventListener('webglcontextlost',()=>{bad=true;flatMode()});
 document.addEventListener('visibilitychange',paint);
 tray.onpointerdown=e=>{
   if(!tray.classList.contains('live')||!e.isPrimary||e.button!==0)return;
   gsap.killTweensOf(orbit);
   tray.setPointerCapture(e.pointerId);
   grab={x:e.clientX,angle:orbit.angle,last:e.timeStamp,speed:0};
 };
 tray.onpointermove=e=>{
   if(!grab)return;
   const angle=grab.angle+(e.clientX-grab.x)*5/tray.clientWidth;
   grab.speed=gsap.utils.clamp(-.009,.009,(angle-orbit.angle)/Math.max(8,e.timeStamp-grab.last));
   grab.last=e.timeStamp;orbit.angle=angle;paint();
 };
 tray.onpointerup=e=>{
   if(!grab||reduce.matches||e.timeStamp-grab.last>90)return;
   gsap.to(orbit,{angle:orbit.angle+grab.speed*110,duration:.43,ease:'power3.out',onUpdate:paint});
 };
 tray.onlostpointercapture=()=>grab=null;
 tray.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
   e.preventDefault();gsap.killTweensOf(orbit);orbit.angle=e.key==='Home'?-.46:orbit.angle+(e.key==='ArrowRight'?.2:-.2);paint();
 };
})();
