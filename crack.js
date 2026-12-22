// Opening shot. It starts on the ring-pull of the hero can and ends on the hero itself:
// one mesh, one canvas, one continuous move. volume.js still decides the pose; this file
// only bends it towards the close-up and hands the canvas back when the two views match.
(()=>{
 const html=document.documentElement,stage=$('.stage'),can=$('.product'),canvas=$('.vessel');
 if(!html.classList.contains('sealed')){return}
 const clamp=gsap.utils.clamp,mix=(a,b,t)=>a+(b-a)*t;
 const rad=Math.PI/180,TAB=[0,1.75,.13];
 const root=document.createElement('div'),flood=document.createElement('div');
 root.className='opening';flood.className='flood';
 root.innerHTML='<button class="tear" aria-label="Pull the tab to open the can and enter"></button>'+
  '<div class="tag" aria-hidden="true"><span>PULL THE TAB ↑</span><em>PULL THE TAB ↑</em></div>'+
  '<div class="gauge" aria-hidden="true"><span>330 ML // SEALED</span><b>8.4 BAR</b></div>'+
  '<div class="exits"><button class="hear" aria-pressed="false">SOUND OFF</button><button class="pass-by">SKIP INTRO →</button></div>';
 stage.prepend(root);stage.prepend(flood);
 const tear=root.querySelector('.tear'),tag=root.querySelector('.tag'),gauge=root.querySelector('.gauge b'),hear=root.querySelector('.hear');
 const blocked=[$('header'),$('.copy'),$('.rail'),$('footer'),can,$('.dimension')];
 blocked.forEach(el=>el.inert=true);
 // pull: tab · hatch: panel · fly 0→1: camera from the ring to the hero · t: seconds since the crack
 const s={pull:0,hatch:0,fly:0,t:-1,near:0,punch:0,look:0,flood:0,hint:0,mx:0,my:0};
 const drag={goal:0,value:0,speed:0,x:0,lean:0};
 let phase='wait',w,h,cx,cy,unit,quality=1,loud=false,grab=null,tl,hintLoop,clock=0,tick=0,held=0,last=0,frames=0,sum=0,dirty=true,deadline;
 function measure(){
   w=innerWidth;h=innerHeight;
   const box=can.offsetParent.getBoundingClientRect();
   cx=box.left+can.offsetParent.clientLeft+can.offsetLeft+can.offsetWidth/2;cy=box.top+scrollY+can.offsetTop+can.offsetHeight/2;unit=can.offsetWidth*1.5555/4.88;
   if(canvas.parentNode===root)size();
   dirty=true;
 }
 function size(){
   const budget=volume.modest?760000:1700000;
   const ratio=Math.min(devicePixelRatio,2,Math.sqrt(budget/(w*h)))*quality;
   volume.rig.resize(Math.round(w*ratio),Math.round(h*ratio));
 }
 // Called by volume.js with the pose the hero would draw right now.
 function shot(hero){
   const m=new DOMMatrix(can.style.transform||'none');
   const scale=Math.hypot(m.a,m.b),turn=Math.atan2(m.b,m.a),f=s.fly;
   const small=w<h,close=small?Math.min(w*1.18,h*.72):Math.min(h*.84,w*.6);
   const zoom=close*(1+(1-s.near)*.34+s.punch*.055);
   const arc=f*f*(3-2*f);
   const pull=s.pull+drag.value*.92+s.hint*.13;
   return {...hero,
     pitch:mix(.98-s.my*.05-drag.value*.10+s.punch*.05,hero.pitch,arc),
     yaw:mix(.22+s.mx*.10+drag.lean*.16-(1-s.near)*.5,hero.yaw,arc),
     roll:mix(-.27+drag.lean*.03,hero.roll-turn,arc),
     tilt:mix(0,hero.tilt+turn,arc),
     pull,open:Math.max(s.hatch,hero.open),time:clock,burst:s.t,
     view:{w,h,near:1-f,k:.165*(1-f),hold:1-f,focus:TAB,
       x:mix(w*.5,cx+m.e,f),y:mix(h*((small?.44:.455)+s.look*(small?.03:.13)),cy+m.f,f),
       unit:zoom*Math.pow(unit*scale/zoom,f)}};
 }
 // The accent colour fills the frame, then the released pressure pushes it back to the hero's edge.
 function edge(){
   const e=s.flood,W=stage.clientWidth,H=stage.clientHeight,compact=matchMedia('(max-width:900px),(max-aspect-ratio:10/11)').matches;
   let a,b,bottom=H,rem=parseFloat(getComputedStyle(html).fontSize);
   if(compact){
     const art=$('.art'),aw=art.clientWidth,ah=art.clientHeight,top=$('main').offsetTop+art.offsetTop;
     const sx=Math.sin(104*rad),sy=-Math.cos(104*rad),reach=.34*(aw*sx+ah*Math.abs(sy));
     const at=y=>aw/2+(reach-(y-ah/2)*sy)/sx;
     bottom=mix(H,top+ah,e);a=at(-top);b=at(ah);
   }else{a=W/2+92*rem;b=W/2-92*rem}
   flood.style.clipPath='polygon(0 0,'+mix(W*1.06,a,e)+'px 0,'+mix(W*1.06+184*rem,b,e)+'px '+bottom+'px,0 '+bottom+'px)';
 }
 function frame(){
   const now=performance.now(),dt=Math.min(.034,(now-last)/1000);
   // Lower the sharpness once, early, if this machine cannot keep up with a full frame.
   if(dirty&&phase!=='wait'&&quality===1&&now-last<400){sum+=now-last;if(++frames===16){if(sum/16>40){quality=.68;size()}frames=sum=0}}
   last=now;clock+=dt;
   if(phase==='sealed'){
     if(!grab&&!drag.auto&&now-held>140&&drag.goal)drag.goal=Math.max(0,drag.goal-dt*2.4);
     drag.speed+=((drag.goal-drag.value)*330-drag.speed*(grab?30:17))*dt;
     drag.value+=drag.speed*dt;
     if(Math.abs(drag.speed)<.002&&Math.abs(drag.goal-drag.value)<.001){drag.value=drag.goal;drag.speed=0}else dirty=true;
     const load=clamp(0,1,drag.value);
     root.style.setProperty('--load',load);
     gauge.textContent=(8.4+load*3.6).toFixed(1)+' BAR';
     const step=Math.floor(load*7);
     if(step>tick&&loud)chamber.voice.tone(760+step*110,420,.035,.09,0,true);
     tick=step;
     if(drag.goal>=1&&drag.value>.93){crack();return}
   }
   if(dirty||phase==='venting'){dirty=false;volume.render()}
 }
 function seat(){
   measure();canvas.classList.add('wide');root.prepend(canvas);
   volume.rig.charge(volume.modest||w<700?.62:1);size();
   volume.lens=shot;phase='sealed';last=performance.now();
   html.classList.add('ready');
   gsap.ticker.add(frame);
   gsap.to(s,{near:1,duration:1.25,ease:'power3.out',onUpdate:()=>dirty=true});
   hintLoop=gsap.timeline({repeat:-1,repeatDelay:2.3,delay:1.7,onUpdate:()=>dirty=true})
     .to(s,{hint:1,duration:.2,ease:'power2.out'}).to(s,{hint:0,duration:.9,ease:'elastic.out(1.1,.3)'});
 }
 function crack(){
   if(phase!=='sealed')return;
   phase='venting';hintLoop.kill();gsap.killTweensOf(s);grab=null;
   s.pull=drag.value*.92;drag.value=drag.goal=0;s.hint=0;s.near=1;
   root.classList.add('gone');
   navigator.vibrate?.(22);
   if(loud)chamber.voice.open();
   edge();
   // The layout is wound up behind the can and lets go as the camera clears the lid.
   pressure.wind();
   tl=gsap.timeline({onComplete:land});
   tl.fromTo(s,{t:0},{t:2.5,duration:2.5,ease:'none'},0)
     .to(s,{pull:1.16,duration:.10,ease:'power3.out'},0)
     .to(s,{hatch:1,duration:.12,ease:'power2.in'},.02)
     .to(s,{punch:1,duration:.07,ease:'power2.out'},.03).to(s,{punch:0,duration:.55,ease:'elastic.out(1.2,.28)'},.10)
     .to(s,{look:1,duration:.4,ease:'power3.out'},.02)
     .to(s,{fly:1,duration:1.42,ease:'power2.inOut'},.24)
     .to(s,{pull:.05,duration:.62,ease:'power2.inOut'},.62)
     .to(s,{flood:1,duration:1.0,ease:'back.out(1.25)',onUpdate:edge},.62)
     .call(()=>{html.classList.replace('sealed','arrive');pressure.burst()},null,.80)
     .call(land,null,2.06);
 }
 function land(){
   if(phase==='done')return;
   phase='done';clearTimeout(deadline);tl?.kill();hintLoop?.kill();gsap.killTweensOf(s);
   gsap.ticker.remove(frame);
   volume.lens=null;
   if(volume.rig){volume.rig.settle();canvas.classList.remove('wide');can.append(canvas);volume.opened=s.hatch;volume.refit()}
   for(const [type,fn] of listeners)removeEventListener(type,fn,{capture:true});
   const focus=root.contains(document.activeElement);
   blocked.forEach(el=>el.inert=false);
   html.classList.remove('sealed','arrive','ready');
   root.remove();flood.remove();
   if(focus)$('header').focus({preventScroll:true});
   dispatchEvent(new Event('opened'));
 }
 function skip(){if(phase!=='done'){const early=phase!=='venting';s.hatch=0;land();if(early)pressure.rest()}}
 function auto(){
   if(phase!=='sealed'||drag.auto)return;
   drag.auto=true;gsap.to(drag,{goal:1.02,duration:.34,ease:'power2.in'});
 }
 // Direct pull. Up is the natural direction, any firm drag works.
 tear.onpointerdown=e=>{
   if(phase!=='sealed'||e.button||!e.isPrimary||drag.auto)return;
   tear.setPointerCapture(e.pointerId);grab={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now(),far:0};
   hintLoop.pause(0);s.hint=0;root.classList.add('held');
   if(loud)chamber.voice.arm();
 };
 tear.onpointermove=e=>{
   if(grab){
     const a=e.clientX-grab.x,b=grab.y-e.clientY,reach=Math.min(h*.34,300);
     grab.far=Math.max(grab.far,Math.hypot(a,b));
     drag.goal=clamp(0,1.05,Math.max(b,Math.hypot(a,b)*.62)/reach);drag.lean=Math.tanh(a/260);
   }else if(e.pointerType==='mouse'){
     gsap.to(s,{mx:e.clientX/w*2-1,my:e.clientY/h*2-1,duration:.7,ease:'power2.out',overwrite:'auto',onUpdate:()=>dirty=true});
   }
 };
 tear.onpointerup=tear.onpointercancel=e=>{
   if(!grab)return;
   const tap=e.type==='pointerup'&&grab.far<8&&performance.now()-grab.at<420;
   grab=null;root.classList.remove('held');
   if(tap)auto();
   else{if(phase==='sealed'){drag.goal=0;gsap.to(drag,{lean:0,duration:.6,ease:'back.out(2)'});hintLoop.restart(true)}}
 };
 tear.onclick=e=>{if(!e.detail)auto()};
 root.querySelector('.pass-by').onclick=skip;
 hear.onclick=()=>{
   loud=!loud;chamber.voice.set(loud);if(loud)chamber.voice.arm();
   hear.textContent=loud?'SOUND ON':'SOUND OFF';hear.setAttribute('aria-pressed',loud);
 };
 // Nobody is trapped: the wheel pulls the tab, Escape or the scrollbar leaves.
 const listeners=[
  ['wheel',e=>{
    e.preventDefault();e.stopImmediatePropagation();
    if(phase==='venting')tl.timeScale(1.8);
    else if(phase==='sealed'&&!grab&&!drag.auto&&e.deltaY>0){drag.goal=Math.min(1.05,drag.goal+Math.min(120,e.deltaY*(e.deltaMode?33:1))/520);held=performance.now()}
  }],
  ['touchmove',e=>{if(e.cancelable)e.preventDefault()}],
  ['keydown',e=>{
    if(e.key==='Escape')skip();
    else if(['ArrowDown','PageDown','End',' '].includes(e.key)&&!e.target.closest?.('button,a')){e.preventDefault();auto()}
  }],
  ['scroll',()=>{if(scrollY>4)skip()}],['resize',()=>{measure();if(s.flood)edge()}]
 ];
 for(const [type,fn] of listeners)addEventListener(type,fn,{capture:true,passive:false});
 // A lost context or a slow download falls back to the original hero.
 canvas.addEventListener('webglcontextlost',skip,{once:true});
 deadline=setTimeout(()=>{if(phase==='wait'){land();pressure.burst()}},6500);
 volume.ready.then(ok=>{if(phase!=='wait')return;clearTimeout(deadline);if(ok)document.fonts.ready.then(seat);else{land();pressure.burst()}});
})();
