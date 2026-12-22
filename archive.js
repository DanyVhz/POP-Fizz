(()=>{
 const inside=$('#inside'), shelf=$('.lineup'), lens=$('.loupe');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const notes=tasteNotes;
 const plates=[...inside.querySelectorAll('.negative')];
 let front=0;
 const title=$('#inside-title');
 const narrow=matchMedia('(max-width:900px),(max-aspect-ratio:1/1)');
 function fit(){title.style.setProperty('--stretch',narrow.matches?inside.clientWidth*.92/inkWidth(title):1)}
 document.fonts.ready.then(fit);
 new ResizeObserver(fit).observe(inside);
 // Sample the same moving crop through a magnifying glass.
 inside.onpointermove=e=>{
   const rect=plates[front].getBoundingClientRect();
   const x=e.clientX-rect.x,y=e.clientY-rect.y;
   if(e.pointerType!=='mouse'||reduce.matches||e.target.closest('button,.transport,.register')||
     Math.abs(x/rect.width-.5)>.32||Math.abs(y/rect.height-.5)>.41){
     lens.style.display='none';return;
   }
   lens.style.display='block';
   const zoom=1.65,w=rect.width*zoom,r=lens.offsetWidth/2;
   const box=inside.getBoundingClientRect();
   Object.assign(lens.style,{left:e.clientX-box.x+'px',top:e.clientY-box.y+'px',
     backgroundImage:'url("'+fruit[active]+'")',backgroundSize:w+'px '+w+'px',
     backgroundPosition:(r-x*zoom)+'px '+(r-y*zoom)+'px'});
 };
 inside.onpointerleave=()=>lens.style.display='none';
 inside.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>selectFlavor((active+4+Number(btn.dataset.step))%4));
 const pictures=['assets/shelf0.webp','assets/shelf1.webp','assets/shelf2.webp','assets/shelf3.webp'];
 shelf.innerHTML=flavors.map(([name],i)=>'<button aria-label="'+number(i+1)+' '+name+'" aria-describedby="spin-help"><img loading="lazy" draggable="false" alt="" src="'+pictures[i]+'"><b>'+number(i+1)+'</b></button>').join('');
 const cans=[...shelf.children];
 const lane=document.createElement('i');lane.className='lane';shelf.append(lane);
 function follow(){const can=cans[active];lane.style.width=can.offsetWidth*1.24+'px';lane.style.left=can.offsetLeft-can.offsetWidth*.12+'px'}
 new ResizeObserver(follow).observe(shelf);
 // One live turntable. The other three poses are offline renders of the same mesh.
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 let visible=false, rig, pending, revision=0, failed=false, drag=null;
 const pose={yaw:0,pitch:.11};
 function park(){
   gsap.killTweensOf(pose);canvas.remove();
   cans.forEach(can=>can.firstChild.style.visibility='');
 }
 function draw(){
   if(!visible||!rig||!canvas.isConnected)return;
   rig.pose({yaw:.038+pose.yaw,pitch:pose.pitch});
 }
 function rest(){
   if(reduce.matches){pose.yaw=0;pose.pitch=.11;draw();return}
   gsap.to(pose,{yaw:Math.round(pose.yaw/(2*Math.PI))*Math.PI*2,pitch:.11,duration:.85,ease:'back.out(1.35)',onUpdate:draw,overwrite:true});
 }
 function fallback(){failed=true;park();$('.rotate-tip').textContent='SELECT AN EDITION'}
 canvas.addEventListener('webglcontextlost',fallback);
 async function mount(){
   const token=++revision;
   park();drag=null;
   if(!visible||!volume.on||failed){$('.rotate-tip').textContent='SELECT AN EDITION';return}
   try{
     pending ||= FizzModel.makeCan(canvas,printMaps,active,1024);
     rig=await pending;
     if(token!==revision)return;
     await rig.change(active);
     if(token!==revision)return;
     const can=cans[active];
     const size=Math.round(Math.min(880,Math.max(420,can.clientWidth*1.8*devicePixelRatio)));
     if(canvas.width!==size)rig.resize(size);
     can.append(canvas);
     pose.yaw=reduce.matches?0:-.63;pose.pitch=reduce.matches?.11:.32;
     draw();can.firstChild.style.visibility='hidden';rest();
     $('.rotate-tip').textContent='DRAG TO SPIN   /   ← → SELECT';
   }catch{fallback()}
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;mount()}).observe(shelf);
 new MutationObserver(()=>{if(visible)mount()}).observe($('.dimension'),{attributes:true,attributeFilter:['aria-pressed']});
 reduce.addEventListener('change',mount);
 cans.forEach((can,i)=>{
   can.onclick=()=>{if(i!==active)selectFlavor(i)};
   can.onkeydown=e=>{
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
       e.preventDefault();
       const j=(i+(e.key==='ArrowLeft'?3:1))%4;
       selectFlavor(j);cans[j].focus({preventScroll:true});
     }
     if(i===active&&canvas.isConnected&&['ArrowUp','ArrowDown','Home'].includes(e.key)){
       e.preventDefault();gsap.killTweensOf(pose);
       pose.yaw=e.key==='Home'?0:pose.yaw+(e.key==='ArrowUp'?1:-1)*Math.PI/6;draw();
     }
   };
   can.onpointerdown=e=>{
     if(active!==i||!canvas.isConnected||!e.isPrimary||e.button!==0)return;
     can.setPointerCapture(e.pointerId);gsap.killTweensOf(pose);
     drag={x:e.clientX,y:e.clientY,angle:pose.yaw,id:e.pointerId};
   };
   can.onpointermove=e=>{
     if(!drag||drag.id!==e.pointerId)return;
     pose.yaw=drag.angle+(e.clientX-drag.x)*Math.PI/can.clientWidth;
     pose.pitch=gsap.utils.clamp(-.55,.65,.11+(drag.y-e.clientY)*.005);
     draw();
   };
   can.onlostpointercapture=()=>{if(drag){drag=null;rest()}};
 });
 function update(event){
   if(event&&event.detail.previous===active)return;
   const [stock,print,...words]=notes[active];
   inside.style.setProperty('--stock',stock);inside.style.setProperty('--print',print);
   lens.style.display='none';
   front=1-front;
   const plate=plates[front];
   plate.style.backgroundImage=inside.classList.contains('media-ready')?'url("'+fruit[active]+'")':'';
   gsap.killTweensOf(plates);
   plates[1-front].style.zIndex=0;
   plate.style.zIndex=1;
   if(event&&!reduce.matches&&ScrollTrigger.isInViewport(inside)){
     gsap.fromTo(plate,{clipPath:'circle(0% at 50% 50%)','--zoom':1.16,opacity:1},{clipPath:'circle(80% at 50% 50%)','--zoom':1,duration:.65,ease:'power3.out'});
   }else gsap.set(plate,{clipPath:'none',opacity:1,'--zoom':1});
   inside.querySelectorAll('.tasting span').forEach((el,i)=>el.innerHTML='<small>0'+(i+1)+'</small>'+words[i]);
   $('.transport small').textContent=number(active+1)+' — 04';
   $('.transport strong').textContent=flavors[active][0];
   cans.forEach((can,i)=>can.setAttribute('aria-pressed',active===i));
   $('.record strong').textContent=flavors[active][0];
   $('.record p').textContent=flavors[active][2];
   document.querySelectorAll('.quick').forEach(b=>{b.dataset.change=active;b.setAttribute('aria-label','Add '+flavors[active][0]+' to cart')});
   follow();
   mount();
 }
 rail.addEventListener('flavor',update);update();
 // The photograph arrives with the section, then only the chosen flavor is fetched.
 addEventListener('plate',()=>{plates[front].style.backgroundImage='url("'+fruit[active]+'")'});
 gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
   gsap.fromTo($('.exposure'),{yPercent:-9,scale:1.16},{yPercent:0,scale:1,ease:'none',scrollTrigger:{trigger:inside,start:'top bottom',end:'top top',scrub:true}});
   gsap.fromTo(cans,{'--lean':i=>[14,-9,12,-16][i]+'deg','--rise':i=>[8,19,12,23][i]+'%'},{'--lean':'0deg','--rise':'0%',ease:'power2.out',scrollTrigger:{trigger:shelf,start:'top bottom',end:'center 62%',scrub:true}});
 });
})();
