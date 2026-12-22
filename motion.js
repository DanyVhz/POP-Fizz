// One pressure field drives the can, lettering, tension lines and spray.
(() => {
  const stage = $('.stage'), can = $('.product'), mist = $('.mist');
  const letters = [...document.querySelectorAll('.word path')];
  const lines = [...document.querySelectorAll('h1 span')];
  const meter = $('.meter'), readout = $('.meter span'), gauge = $('.pressure');
  const cable = $('.wires > path'), originalCable = cable.getAttribute('d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const foam = $('.foam'), pen = foam.getContext('2d');
  pen.scale(1.5, 1.5);
  const clamp = gsap.utils.clamp;
  const state = { squeeze:0, kick:0, roll:0, lift:0, sweep:0 };
  const x = {value:0, speed:0, goal:0}, y = {...x};
  const bubbles = [];
  const ripple = [...letters,...lines].map(()=>({energy:0}));
  const flex = lines.map(()=>({amount:0}));
  let held = null, load = 0, running = false, hintTimer, blockClick = false;
  let unit, centerX, centerY, last = 0, lastMist = 0;
  let cycle, intro, wave = 0, waveStrength = 0;
  function measure(){
    const rect = can.offsetParent.getBoundingClientRect();
    unit = can.offsetWidth / 320;
    centerX = rect.left + can.offsetLeft + can.offsetWidth / 2;
    centerY = rect.top + can.offsetTop + can.offsetHeight / 2;
  }
  measure();
  new ResizeObserver(measure).observe(stage);
  window.addEventListener('scroll',measure,{passive:true});
  function spring(axis,dt){
    const force = held ? 245 : 125, drag = held ? 22 : 14;
    axis.speed += ((axis.goal-axis.value)*force-axis.speed*drag)*dt;
    axis.value += axis.speed*dt;
    if(Math.abs(axis.speed)<.08 && Math.abs(axis.goal-axis.value)<.04){
      axis.value=axis.goal; axis.speed=0;
    }
  }
  function wake(){
    if(running || reduce.matches || document.hidden)return;
    last = performance.now();
    running = true;
    gsap.ticker.add(frame);
  }
  function sleep(){gsap.ticker.remove(frame);running=false}
  function spray(strength){
    if(reduce.matches)return;
    wave = 1;
    waveStrength = strength;
    const count = Math.round((unit<.7?42:78)*strength);
    for(let i=0;i<count;i++){
      const a = i * 2.4 + Math.random()*.4;
      const speed = (65+Math.random()*180)*strength;
      bubbles.push({x:269+x.value+Math.cos(a)*109, y:278+y.value+Math.sin(a)*146,
        vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-34,r:.65+Math.random()**3*5,
        life:1,decay:.72+Math.random()*.95});
    }
    if(bubbles.length>125)bubbles.splice(0,bubbles.length-125);
    wake();
  }
  function drawBubbles(dt){
    pen.clearRect(0,0,570,540);
    if(wave>0){
      wave=Math.max(0,wave-dt*1.95);
      pen.strokeStyle='rgba(255,255,255,'+wave*.74+')';
      pen.lineWidth=1+wave*2;
      pen.beginPath();
      const r=90+(1-wave**3)*150*waveStrength;
      pen.ellipse(269+x.value,278+y.value,r*.79,r,-.48,0,Math.PI*2);
      pen.stroke();
    }
    for(let i=bubbles.length-1;i>=0;i--){
      const b=bubbles[i];
      b.life-=dt*b.decay;
      if(b.life<=0){bubbles.splice(i,1);continue}
      b.vx*=Math.exp(-dt*1.9); b.vy-=dt*45;
      b.x+=b.vx*dt; b.y+=b.vy*dt;
      pen.globalAlpha=Math.min(1,b.life*2);
      pen.beginPath();pen.arc(b.x,b.y,b.r,0,Math.PI*2);
      pen.lineWidth=.85;pen.strokeStyle='#ffffffdf';pen.stroke();
      pen.fillStyle='#fff';pen.beginPath();
      pen.arc(b.x-b.r*.32,b.y-b.r*.4,b.r*.26,0,Math.PI*2);pen.fill();
    }
    pen.globalAlpha=1;
  }
  function paint(){
    const dx=x.value, dy=y.value;
    const pressure=state.squeeze+load*.33;
    const angle=dx*.125+x.speed*.008+state.roll-load*13;
    const j=load**3*Math.sin(last*.063)*1.6;
    volume.hero(dx,dy,x.speed,angle,load,state.kick,state.roll);
    can.style.transform='translate3d('+((dx+j)*unit)+'px,'+((dy+state.lift)*unit)+'px,0) rotate('+angle+'deg) scale('+(1-pressure*.34+state.kick*.08)+')';
    mist.style.transform='translate('+(dx*.74*unit)+'px,'+(dy*.74*unit)+'px) scale('+(1-pressure*.74+state.kick*.39)+')';
    mist.style.opacity=1-Math.min(.85,pressure*1.3);
    stage.style.setProperty('--shift',(dx*.26+state.sweep)*unit+'px');
    // Keep counters open. The letter nearest the drag absorbs most of the force.
    letters.forEach((letter,i)=>{
      const side=[-1,0,1,1.3][i];
      const hit=Math.max(0,side*dx/100);
      const shock=ripple[i].energy;
      const vertical=1+shock*.12-pressure*(i%2?.94:.64)+state.kick*(i%2?.14:.06)-hit*.1;
      const width=1-shock*.13+pressure*.19-hit*.24-state.kick*.038;
      const tx=dx*(i===1?.59:.27)+side*(pressure*19+state.kick*14);
      const ty=-shock*14+dy*(i%2?.34:.17)+side*pressure*51;
      letter.style.transform='translate('+(tx+(i===2?419:0))+'px,'+ty+'px) scale('+width+','+vertical+')';
    });
    const tension=load+state.squeeze;
    lines.forEach((line,i)=>{
      const amount=(3-i)*tension;
      const impulse=ripple[4+i].energy;
      const push=flex[i].amount;
      line.style.fontWeight=900-10*Math.round(10*Math.min(1,Math.max(0,pressure+push*.78)));
      const sx=1-amount*.024-impulse*.052-push*.065;
      const sy=1-amount*.063+state.kick*.03+impulse*.09+push*.095;
      line.style.transform='translate('+((push*22+impulse*15)*unit)+'px,'+((i-1)*tension*12*unit)+'px) scale('+sx+','+sy+')';
    });
    const anchor=(471+dx)+' '+(366+dy+state.lift);
    cable.setAttribute('d',originalCable.replace(/M(471 366|469 368|466 367)/g,'M'+anchor));
  }
  function frame(){
    const now=performance.now(),dt=Math.min(.034,(now-last)/1000);
    last=now;
    spring(x,dt);spring(y,dt);
    if(held){
      load=Math.min(1,(now-held.start)/940+Math.hypot(x.goal,y.goal)*.003);
      readout.textContent=load>=1?'RELEASE!':'HOLD // '+Math.round(load*100)+'%';
      meter.style.setProperty('--load',load);
      gauge.textContent=(8.4+load*3.6).toFixed(1)+' BAR // '+(load>=1?'CRITICAL':'BUILDING');
      if(now-lastMist>90 && bubbles.length<90){
        lastMist=now;
        bubbles.push({x:269+x.value+(Math.random()>.5?1:-1)*124,y:300+y.value+Math.random()*104,vx:0,vy:-90-load*125,r:1+Math.random()*4,life:1,decay:1.13});
      }
    }
    paint();
    if(bubbles.length||wave)drawBubbles(dt);
    if(!held && !x.speed && !y.speed && x.goal===x.value && y.goal===y.value && !bubbles.length && !wave && !gsap.isTweening(state))sleep();
  }
  function releaseBurst(power){
    if(reduce.matches)return;
    // Vent the center first, then carry the pulse into the three headline lines.
    gsap.killTweensOf(ripple);
    ripple.forEach((point,i)=>{
      gsap.to(point,{energy:power,duration:.115,delay:[.07,0,.045,.095,.13,.18,.23][i],
        ease:'power2.out',onUpdate:wake,onComplete(){
          gsap.to(point,{energy:0,duration:.58,ease:'elastic.out(1,.41)',onUpdate:wake,onComplete:paint});
        }});
    });
    state.kick=power;
    spray(power);
    gsap.to(state,{kick:0,duration:.85,ease:'elastic.out(1,.38)',overwrite:'auto',onUpdate:wake});
  }
  function resetGauge(){
    readout.textContent='HOLD + DRAG';
    meter.style.setProperty('--load',0);
    gauge.textContent='8.4 BAR // PRESSURIZED';
    stage.classList.remove('charging');
  }
  function finish(cancel=false){
    if(!held)return;
    const strong=performance.now()-held.start>220 || held.moved || held.id==='key';
    blockClick=strong||cancel;
    held=null;
    x.goal=y.goal=0;
    const power=load;
    load=0;resetGauge();
    if(strong&&!cancel){
      x.speed-=x.value*4;y.speed-=y.value*4+120*power;
      releaseBurst(.55+.55*power);
    }
    wake();
  }
  function start(id){
    if(held || reduce.matches)return;
    if(intro?.isActive())intro.progress(1,true);
    clearTimeout(hintTimer);stage.classList.remove('hint');
    held={id,start:performance.now(),moved:false};
    blockClick=false;
    stage.classList.add('charging');
    wake();
  }
  can.addEventListener('pointerdown',e=>{
    if(stage.classList.contains('in-file')||e.button!==0||!e.isPrimary||reduce.matches||held)return;
    start(e.pointerId);
    held.x=e.clientX;held.y=e.clientY;
    can.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
    if(reduce.matches||dialog.open||stage.classList.contains('in-file'))return;
    if(held){
      if(held.id!==e.pointerId)return;
      const a=e.clientX-held.x,b=e.clientY-held.y;
      held.moved ||= Math.hypot(a,b)>6;
      x.goal=108*Math.tanh(a/(115*unit));y.goal=87*Math.tanh(b/(108*unit));
    }else if(e.pointerType==='mouse'){
      const a=(e.clientX-centerX)/unit,b=(e.clientY-centerY)/unit;
      const proximity=clamp(0,1,1-Math.hypot(a,b)/450);
      x.goal=a*.14*proximity;y.goal=b*.11*proximity;
    }else return;
    if(x.goal||y.goal||x.value||y.value)wake();
  });
  stage.addEventListener('pointerleave',()=>{if(!held){x.goal=y.goal=0;wake()}});
  can.addEventListener('pointerup',e=>{if(held?.id===e.pointerId)finish()});
  can.addEventListener('lostpointercapture',e=>{if(held?.id===e.pointerId)finish(true)});
  can.addEventListener('click',e=>{
    if(blockClick && e.detail){e.stopPropagation();blockClick=false}
  });
  can.addEventListener('keydown',e=>{
    if(!stage.classList.contains('in-file')&&e.code==='Space'&&!reduce.matches){e.preventDefault();if(!e.repeat)start('key')}
    if(e.key==='Escape')finish(true);
  });
  can.addEventListener('keyup',e=>{if(e.code==='Space'&&held?.id==='key'){e.preventDefault();finish()}});
  can.addEventListener('blur',()=>finish(true));
  window.addEventListener('blur',()=>{finish(true);x.goal=y.goal=0;wake()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){finish(true);sleep()}else wake();
  });
  // A diagonal color front starts at the selected flavor.
  rail.addEventListener('flavor',({detail:{previous,index}})=>{
    if(reduce.matches||previous===index||stage.classList.contains('in-file'))return;
    if(intro?.isActive())intro.progress(1,true);
    cycle?.kill();
    const direction=Math.sign(index-previous);
    const slot=rail.children[index];
    const rect=slot.getBoundingClientRect();
    const screen=stage.getBoundingClientRect();
    const front=document.createElement('div');
    $('.front')?.remove();
    front.className='front';
    stage.style.setProperty('--previous',flavors[previous][1]);
    stage.prepend(front);
    const ox=rect.left+rect.width/2,oy=rect.top+rect.height/2-screen.top;
    const radius=Math.hypot(Math.max(ox,screen.width-ox),Math.max(oy,screen.height-oy))+100;
    const ring={r:0};
    const draw=()=>front.style.maskImage='radial-gradient(circle at '+ox+'px '+oy+'px,black '+ring.r+'px,transparent '+(ring.r+1)+'px)';
    draw();
    gsap.fromTo(slot,{y:-5},{y:0,duration:.48,ease:'elastic.out(1,.4)',overwrite:true});
    cycle=gsap.timeline({onUpdate:wake,onComplete:()=>{front.remove();paint()}});
    cycle.to(ring,{r:radius,duration:.62,ease:'power2.out',onUpdate:draw},0)
      .to(state,{squeeze:.29,roll:-direction*15,lift:19,sweep:-direction*54,duration:.15,ease:'power2.in'},0)
      .call(()=>releaseBurst(.84),null,.15)
      .to(state,{roll:direction*10,lift:-30,sweep:direction*29,squeeze:0,duration:.21,ease:'power3.out'},.15)
      .to(state,{roll:0,lift:0,sweep:0,duration:.68,ease:'elastic.out(1,.46)'},.36);
  });
  const panels=new MutationObserver(()=>{
    if(!dialog.open || reduce.matches)return;
    const page=dialog.dataset.page;
    if(page==='cart'||page==='menu'){
      gsap.fromTo(dialog,{xPercent:100,scaleX:1,scaleY:1,rotation:0},{xPercent:0,duration:.5,ease:'power4.out',overwrite:true,clearProps:'transform'});
      gsap.fromTo(dialog.querySelectorAll('#body .line'),{x:44,opacity:0},{x:0,opacity:1,duration:.45,stagger:.035,delay:.1,ease:'power3.out',clearProps:'transform,opacity'});
      return;
    }
    if(page==='meet')gsap.fromTo(dialog.querySelector('.shot'),{y:70,rotation:-14,scale:.86},{y:0,rotation:0,scale:1,duration:.8,ease:'elastic.out(1,.62)',clearProps:'transform'});
    gsap.fromTo(dialog.querySelectorAll('.tiles img'),{y:46,rotation:-9},{y:0,rotation:0,duration:.7,stagger:.05,ease:'elastic.out(1,.6)',clearProps:'transform'});
    gsap.fromTo(dialog,{xPercent:0,scaleX:1.04,scaleY:.83,rotation:-1.6},{scaleX:1,scaleY:1,rotation:0,duration:.45,ease:'elastic.out(1,.55)',overwrite:true});
  });
  panels.observe(dialog,{attributes:true,attributeFilter:['open']});
  lines.forEach((line,i)=>{
    const lean=amount=>{
      if(reduce.matches)return;
      gsap.to(flex[i],{amount,overwrite:true,duration:amount ? .2 : .65,
        ease:amount?'power2.out':'elastic.out(1,.45)',onUpdate:wake,onComplete:paint});
    };
    const hit=document.createElement('b');hit.setAttribute('aria-hidden','true');line.parentNode.append(hit);
    hit.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')lean(1)});
    hit.addEventListener('pointerleave',()=>lean(0));
  });
  function reset(){
    finish(true);
    if(intro?.isActive())intro.progress(1,true);cycle?.kill();$('.front')?.remove();
    gsap.killTweensOf([state,...ripple,...flex]);
    ripple.forEach(p=>p.energy=0);
    flex.forEach(p=>p.amount=0);
    Object.keys(state).forEach(key=>state[key]=0);
    for(const axis of [x,y])axis.goal=axis.value=axis.speed=0;
    wave=0;bubbles.length=0;drawBubbles(0);paint();sleep();
  }
  reduce.addEventListener('change',reset);
  stage.addEventListener('dock',reset);
  const sealed=document.documentElement.classList.contains('sealed');
  function hintSoon(){
    hintTimer=setTimeout(()=>{
      if(held||dialog.open)return;
      stage.classList.add('hint');
      setTimeout(()=>stage.classList.remove('hint'),2300);
    },1300);
  }
  // The opening shot drives the same wound-up layout from the moment the can cracks.
  window.pressure={
    wind(){Object.assign(state,{squeeze:.92,roll:-9,lift:18,sweep:0});paint()},
    burst(){
      releaseBurst(1.09);
      intro=gsap.timeline({onUpdate:wake,onComplete:paint});
      intro.to(state,{squeeze:0,roll:9,lift:-26,duration:.30,ease:'power3.out'})
        .to(state,{roll:0,lift:0,duration:.84,ease:'elastic.out(1,.42)'});
      hintSoon();
    },
    rest(){Object.assign(state,{squeeze:0,roll:0,lift:0,sweep:0});paint();hintSoon()}
  };
  if(!reduce.matches&&!sealed){
    // Wind the entire layout up, then vent in one coordinated snap.
    Object.assign(state,{squeeze:.72,roll:-26,lift:44,sweep:-68});
    paint();
    intro=gsap.timeline({onUpdate:wake,onComplete:paint});
    intro.to(state,{squeeze:.87,lift:54,sweep:-94,duration:.29,ease:'power2.inOut'})
      .call(()=>releaseBurst(1.09))
      .to(state,{squeeze:0,roll:12,lift:-38,sweep:43,duration:.28,ease:'power3.out'})
      .to(state,{roll:0,lift:0,sweep:0,duration:.84,ease:'elastic.out(1,.39)'});
    hintSoon();
  }
})();
