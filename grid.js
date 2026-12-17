(() => {
  gsap.registerPlugin(ScrollTrigger);
  const stage=$('.stage'), sheet=$('.sheet'), box=$('.diagram'), can=$('.product');
  const media=matchMedia('(max-width:900px),(max-aspect-ratio:10/11)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=$('.blueprint'),ctx=canvas.getContext('2d');
  const headlines=[...sheet.querySelectorAll('h2 span')];
  const heroControls=[$('.copy'),$('.rail'),$('footer')];
  const clamp=gsap.utils.clamp(0,1);
  const part=(n,a,b)=>clamp((n-a)/(b-a));
  function ramp(n,a,b){const t=part(n,a,b);return t*t*(3-2*t)}
  let dx,dy,scale,extra,travel,smooth,trigger,lastStep=-1;
  let docked=false,chapter=false;
  // A fixed fracture pattern keeps the technical drawing reversible.
  let seed=997;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const debris=Array.from({length:220},()=>[rand()*Math.PI*2,rand(),rand(),rand()]);
  function field(energy){
    const step=Math.round(energy*64);
    if(step===lastStep)return;
    lastStep=step;
    ctx.setTransform(canvas.width/600,0,0,canvas.height/560,0,0);
    ctx.clearRect(0,0,600,560);
    ctx.save();ctx.translate(300,280);
    // Orthogonal rails converge at the can, then buckle into a radial mesh.
    ctx.beginPath();
    for(let i=-6;i<=6;i++){
      for(const d of [-1,1]){
        ctx.moveTo(50*i,280*d);ctx.lineTo(13*i,72*d);
        ctx.moveTo(300*d,46.67*i);ctx.lineTo(78*d,12*i);
      }
    }
    for(let i=1;i<=8;i++){
      const s=1/(1+i*.154);
      ctx.rect(-300*s,-280*s,600*s,560*s);
    }
    ctx.lineWidth=.85;ctx.strokeStyle='#37393350';ctx.stroke();
    ctx.rotate(.18);
    ctx.lineWidth=.68;
    function node(i,j){
      const a=i*Math.PI/44;
      const r=132+j*5.4+energy*(19*Math.sin(7*a+j*.24)+13*Math.cos(17*a-j*.32)+7*Math.cos(a*31));
      return [Math.cos(a)*r*.85,Math.sin(a)*r*1.04];
    }
    ctx.beginPath();
    for(let i=0;i<88;i++){
      for(let j=0;j<13;j++){
        ctx.moveTo(...node(i,j));ctx.lineTo(...node(i+1,j));ctx.lineTo(...node(i+1,j+1));
        if((i+j)%3===0)ctx.lineTo(...node(i,j));
      }
    }
    ctx.strokeStyle='rgba(21,22,17,'+(.49*energy)+')';ctx.stroke();
    ctx.fillStyle='#111';ctx.strokeStyle='#191910';
    debris.forEach(([a,t,k,l],i)=>{
      const r=118+energy*(36+101*t*t);
      ctx.save();ctx.rotate(a);ctx.translate(r,0);ctx.globalAlpha=energy*(.35+k*.6);
      if(i%6===0){
        ctx.beginPath();ctx.moveTo(-26,-3);ctx.lineTo(24*l,0);ctx.stroke();
        ctx.beginPath();ctx.moveTo(24*l,0);ctx.lineTo(24*l-6,1);ctx.lineTo(24*l-5,-2);ctx.fill();
      }else if(i%4===0){
        ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-16*k,3*l);ctx.lineTo(3,-3);ctx.closePath();ctx.stroke();
      }else ctx.fillRect(0,0,1+2*k,1+2*l);
      ctx.restore();
    });
    ctx.restore();
  }
  function measure(){
    extra=Math.max(0,stage.offsetHeight-window.innerHeight);
    stage.style.setProperty('--stick',-extra+'px');
    travel=$('.track').offsetHeight-stage.offsetHeight;
    const rect=box.getBoundingClientRect(), main=$('main').getBoundingClientRect();
    dx=rect.left+rect.width/2-main.left-$('main').clientLeft-can.offsetLeft-can.offsetWidth/2;
    dy=rect.top+rect.height/2-main.top-can.offsetTop-can.offsetHeight/2;
    scale=rect.width*.547/can.offsetWidth;
    const factor=Math.min(1.7,devicePixelRatio);
    canvas.width=Math.round(rect.width*factor);canvas.height=Math.round(rect.height*factor);
    lastStep=-1;
    chamber.measure(rect,extra);
  }
  const wipe = $('.art'),word=$('.word'),copy=$('.copy');
  const sub=[$('.sys'),$('.pressure'),$('.seal'),$('.marks'),$('.ticks'),$('.rail'),$('footer')];
  const details=[...sheet.querySelectorAll('.pin,.leaders,.notes,.choices,.strip,mark,.batch,.scale-label')];
  function render(progress){
    const distance=progress*2.35;
    const p=reduced.matches?Number(distance>=.5):clamp(distance);
    const q=reduced.matches?Number(distance>=1.8):clamp((distance-1.25)/1.1);
    const mobile=media.matches;
    $('header').style.translate=mobile?'0 '+extra*ramp(p,.15,.65)+'px':'';
    if(docked!==(p>.005)){
      docked=!docked;
      stage.classList.toggle('in-file',docked);
      if(docked)stage.dispatchEvent(new Event('dock'));
    }
    if(chapter!==(p>.5)){
      chapter=p>.5;
      sheet.inert=!chapter;heroControls.forEach(el=>el.inert=chapter);
    }
    const turn=ramp(p,.07,.87),bend=Math.sin(turn*Math.PI);
    const open=ramp(p,.17,.73),close=ramp(p,0,.37);
    sheet.style.visibility=p===0?'hidden':'visible';
    sheet.style.clipPath=open===1?'none':'polygon('+(101-open*123)+'% 0,100% 0,100% 100%,'+(123-open*123)+'% 100%)';
    stage.style.setProperty('--pull',-ramp(p,.08,.72)*innerWidth*.7+'px');
    word.style.transformOrigin='0 55%';
    word.style.transform='translateX('+(-68*close)+'%) scaleX('+(1-.57*close)+')';
    wipe.style.opacity=1-ramp(p,.19,.5);
    copy.style.transformOrigin='right center';
    copy.style.transform='translateY('+(-58*close)+'%) skewY('+(-7*close)+'deg) scaleY('+(1-.8*close)+')';
    copy.style.opacity=1-ramp(p,.08,.27);
    sub.forEach(el=>el.style.opacity=1-ramp(p,0,.18));
    can.style.translate=(turn*dx+(mobile?innerWidth*.12*bend:0))+'px '+(turn*dy-bend*(mobile?18:innerHeight*.057))+'px';
    can.style.rotate=(-17*turn-27*bend)+'deg';
    const zoom=1+(scale-1)*turn+bend*.19+Math.sin(part(p,.71,1)*Math.PI*2)*.048;
    can.style.scale=zoom;
    volume.scroll(p,q,turn,bend);
    chamber.render(q,{dx,dy,scale});
    if(chapter)sheet.inert=q>.48;
    if(p===0)return;
    const impact=ramp(p,.47,.86);
    field(impact);
    box.style.clipPath='inset(0 0 0 '+((1-ramp(p,.21,.56))*100)+'%)';
    headlines.forEach((line,i)=>{
      const a=ramp(p,.32+i*.055,.72+i*.06);
      line.style.fontVariationSettings="'wdth' "+Math.round(73+a*43)+", 'wght' 900";
      line.style.transform='scaleY('+a+') skewX('+((1-a)*-23)+'deg)';
    });
    const ink=ramp(p,.72,.95);
    details.forEach(el=>el.style.opacity=ink);
    $('.leaders').style.strokeDasharray=(ink*245)+' 250';
  }
  function resize(){ measure();if(trigger)render(trigger.progress) }
  ScrollTrigger.addEventListener('refreshInit',resize);
  function setup(){
    smooth?.destroy();smooth=null;
    if(!reduced.matches && matchMedia('(pointer:fine)').matches){
      smooth=new Lenis({autoRaf:true,lerp:.115,smoothWheel:true,anchors:false});
      smooth.on('scroll',ScrollTrigger.update);
    }
    measure();
    trigger?.kill();
    trigger=ScrollTrigger.create({
      start:()=>extra,end:()=>extra+travel,
      onUpdate:self=>render(self.progress),onRefresh:self=>render(self.progress)
    });
    render(trigger.progress);
  }
  setup();
  reduced.addEventListener('change',setup);
  document.fonts.ready.then(()=>ScrollTrigger.refresh());
  let pendingFocus=0;
  function seek(end){
    const top=end?extra+travel*end:0;
    cancelAnimationFrame(pendingFocus);
    const target=end===1?$('#pressure-title'):end?$('.story h2'):$('header');
    const start=performance.now(),source=document.activeElement;
    // Wait for the sticky track to unset inert. Never steal focus after another Tab.
    function land(){
      if(document.activeElement!==source&&document.activeElement!==document.body)return;
      if(Math.abs(scrollY-top)<2&&!target.closest('[inert]'))target.focus({preventScroll:true});
      else if(performance.now()-start<2300)pendingFocus=requestAnimationFrame(land);
    }
    pendingFocus=requestAnimationFrame(land);
    if(smooth)smooth.scrollTo(top,{duration:.98,force:true});
    else window.scrollTo({top,behavior:reduced.matches?'instant':'smooth'});
  }
  document.addEventListener("click",event=>{
    const id=event.target.closest("[data-go]")?.dataset.go;
    if(!id)return;
    if(dialog.open)dialog.close();
    if(id==="top"||id==="chamber"){seek(id==="chamber");return}
    const target=document.getElementById(id);
    target.focus({preventScroll:true});
    if(smooth)smooth.scrollTo(target,{duration:1.04,force:true});
    else target.scrollIntoView({behavior:reduced.matches?"instant":"smooth"});
  });
  const gridStop=1.12/2.35;
  $('#jump').onclick=()=>seek(gridStop);
  $('#enter').onclick=()=>seek(1);
  $('#previous').onclick=()=>seek(gridStop);
  $('#back').onclick=()=>seek(false);
  function caption(){
    $('.notes').textContent=flavors[active][2]+' Crack it open. Serve it ice cold.';
    $('.flavor').textContent=number(active+1)+' / '+flavors[active][0]+' +';
    if(chapter&&!reduced.matches&&sheet.inert===false&&!volume.on){
      gsap.fromTo(can.querySelector('.shell'),{rotationY:-42},{rotationY:0,duration:.64,ease:'back.out(1.9)',overwrite:true});
      gsap.fromTo($('.notes'),{x:-14},{x:0,duration:.38,ease:'power3.out',overwrite:true});
    }
  }
  caption();
  rail.addEventListener('flavor',caption);
  $('.next').onclick=()=>selectFlavor((active+1)%flavors.length);
})();
