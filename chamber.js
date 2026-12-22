// The same product moves through both scroll timelines. One coordinate system
// maps the corners of the product file onto the chamber's instrument rings.
const chamber=(()=>{
  const root=$('.chamber'), stage=$('.stage'), product=$('.product'), sheet=$('.sheet');
  const canvas=$('.tracks'), ctx=canvas.getContext('2d'), valve=$('.vent'), sound=$('.sound');
  const words=[...root.querySelectorAll('h2 b')], hint=$('#gesture'), readout=$('.reading span');
  const mobile=matchMedia('(max-width:900px),(max-aspect-ratio:10/11)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const mix=(a,b,t)=>a+(b-a)*t, limit=n=>Math.min(1,Math.max(0,n));
  function phase(p,a,b){const t=limit((p-a)/(b-a));return t*t*(3-2*t)}
  let landscape,w,h,r,cx,cy,origin,ratio,unit,amount=0,accent,base,fit=[],compact;
  let mode='ready',load=0,start=0,pointer=null,raf=0,enabled=true,ac,master,hiss,hum;
  const tau=Math.PI*2;
  function label(){
    accent=flavors[active][1];
    $('.sample').textContent='[ '+number(active+1)+' / '+flavors[active][0]+' ] ↻';
    $('.sample').setAttribute('aria-label',$('.sample').textContent+' Change flavor');
  }
  label();
  rail.addEventListener('flavor',()=>{label();if(amount)draw()});
  $('.sample').onclick=()=>selectFlavor((active+1)%flavors.length);
  function measure(rect){
    const bounds=root.getBoundingClientRect();
    landscape=matchMedia('(max-height:520px) and (orientation:landscape)').matches;compact=mobile.matches&&!landscape;w=bounds.width;h=bounds.height;
    cx=w*.5;cy=landscape?h*.47:h*(compact?(h<=650&&w<=900 ? .47 : .46):.49);
    unit=landscape?Math.min(.92*w,h*1.05):compact?(h<=650&&w<=900?Math.min(.95*w,h*.49):Math.min(w,h*.56)):Math.min(w,h*1.77);
    r=unit*(compact ? .36 : .159);
    origin={x:rect.left+rect.width/2-bounds.left,y:rect.top+rect.height/2-bounds.top,a:rect.width/2,b:rect.height/2};
    ratio=Math.min(1.6,devicePixelRatio,1900/w);
    canvas.width=w*ratio;canvas.height=h*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    fit=words.map((b,i)=>unit*(compact?[.47,.35,.39,.45][i]:[.362,.194,.329,.357][i])/inkWidth(b));
  }
  const rays=Array.from({length:129},(_,i)=>{
    const a=tau*i/128, x=Math.cos(a),y=Math.sin(a);
    return {x,y,k:1/Math.max(Math.abs(x),Math.abs(y))};
  });
  const drops=Array.from({length:240},(_,i)=>{
    const a=i*2.39996;return [Math.cos(a),Math.sin(a),Math.random(),Math.random()];
  });
  function ink(color,alpha,width=1){
    ctx.globalAlpha=limit(alpha);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function aperture(q){return q<=0?0:Math.hypot(w,h)*1.02*phase(q,.02,.62)**1.35}
  function draw(t=0){
    const q=amount, p=phase(q,.04,.89), darkness=phase(q,.10,.42);
    const rupture=mode==='venting'&&!reduced.matches;
    const pulse=rupture?Math.exp(-5*t)*Math.sin(t*23):0;
    const x=mix(origin.x,cx,p),y=mix(origin.y,cy,p);
    const motionLoad=reduced.matches?0:load;
    const rotor=p*1.06+motionLoad*.66+pulse*.45;
    ctx.clearRect(0,0,w,h);
    ctx.save();ctx.translate(x,y);
    // The chamber opens as an iris from the can, so cream and black never mix to grey.
    const iris=aperture(q);
    if(iris<Math.hypot(w,h)){
      ctx.beginPath();ctx.arc(0,0,iris+r*.09*(1-p),0,tau);ctx.fillStyle=accent;ctx.fill();
      ctx.beginPath();ctx.arc(0,0,iris,0,tau);ctx.fillStyle='#090a09';ctx.fill();ctx.clip();
    }else{ctx.fillStyle='#090a09';ctx.fillRect(-w,-h,2*w,2*h)}
    const glow=ctx.createRadialGradient(0,0,0,0,0,r*(1.55+load*.4+pulse*.22));
    glow.addColorStop(0,accent+'ac');glow.addColorStop(.52,accent+'38');glow.addColorStop(1,accent+'00');
    ctx.fillStyle=glow;ctx.globalAlpha=darkness*(.63+load*.35);ctx.fillRect(-2*r,-2*r,r*4,r*4);
    ctx.save();ctx.rotate(rotor);
    const line='#efeedc';
    // Nine evenly sampled rectangles unbend into independent concentric dials.
    for(let i=0;i<9;i++){
      const s=1/(1+i*.154), radius=r*([3.28,2.77,2.36,2.02,1.68,1.42,1.22,1.05,.81][i]-motionLoad*.14+pulse*.14);
      ctx.beginPath();
      for(const v of rays){
        ctx.lineTo(v.x*mix(origin.a*s*v.k,radius,p),v.y*mix(origin.b*s*v.k,radius,p));
      }
      ctx.closePath();ink(line,.31-p*.16,.85);
    }
    ctx.beginPath();
    for(let i=0;i<128;i+=4){
      const v=rays[i];
      ctx.moveTo(v.x*mix(origin.a*v.k,3.28*r,p),v.y*mix(origin.b*v.k,3.28*r,p));
      ctx.lineTo(v.x*mix(origin.a*v.k*.27,r,p),v.y*mix(origin.b*v.k*.27,r,p));
    }
    ink(line,.24*(1-p)+.035);
    ctx.restore();
    // Fine graduations, rotating segments and a live pressure needle.
    for(let j=0;j<3;j++){
      ctx.save();
      const radius=r*([1.13,1.97,2.7][j]+pulse*.15-motionLoad*.075);
      ctx.rotate((rotor+motionLoad*.9)*(j===1?-1:1));
      ctx.beginPath();
      for(let i=0;i<180;i++){
        const a=tau*i/180;
        const len=r*(i%15===0?.077:i%5===0?.045:.018);
        ctx.moveTo(Math.cos(a)*radius,Math.sin(a)*radius);
        ctx.lineTo(Math.cos(a)*(radius+len),Math.sin(a)*(radius+len));
      }
      ink('#f6f3eb',darkness*(.24-j*.045),1);
      ctx.beginPath();ctx.arc(0,0,radius,-2.8+j,-2.26+j+load*1.52);
      ink(j===0?accent:'#faf6e9',darkness*(j===0?.75:.18),r*.014);
      ctx.restore();
    }
    if(load>0){
      ctx.beginPath();ctx.arc(0,0,r*.98,-Math.PI/2,tau*load-Math.PI/2);
      ink(accent,.95,2);
    }
    if(rupture){
      for(let i=0;i<3;i++){
        const u=limit((t-i*.075)*1.38);
        if(u===0||u===1)continue;
        ctx.beginPath();ctx.arc(0,0,r*(.42+3.1*(1-(1-u)**3)),0,tau);
        ink(i===1?'#fff':accent,(1-u)**2*.9,1+6*(1-u)**5);
      }
    }
    const progress=rupture?1-Math.exp(-3.85*t):0;
    if(rupture||motionLoad>0){
      const n=compact?109:225;
      for(let i=0;i<n;i++){
        const [a,b,z,k]=drops[i];
        const radius=r*(rupture ? .32+progress*(.44+z*2.88):(.48+z*.96)*(1-.44*load));
        const dx=a*radius,dy=b*radius+(rupture?r*t*t*.54:-r*load*k*.22);
        ctx.beginPath();
        if(i%4===0)ctx.arc(dx,dy,k*3+.4,0,tau);
        else{ctx.moveTo(dx,dy);ctx.lineTo(dx+a*(1+18*k*(1-progress)),dy+b*(1+18*k*(1-progress)))}
        ink(i%3===0?accent:'#fff',rupture?(.94-k*.28)*(1-phase(t,.27,1.36)):load*.6,.5+k*1.45);
      }
    }
    ctx.restore();
    const intensity=reduced.matches?0:load;
    const kick=rupture?Math.sin(27*t)*Math.exp(-5*t):0;
    const pressure=intensity**3;
    const jitter=pressure*2.4*Math.sin(t*109);
    product.style.translate=(base.dx+x-origin.x+jitter)+'px '+(base.dy+y-origin.y-r*kick*.32+jitter*.46)+'px';
    product.style.rotate=(-17-10*p-13*Math.sin(p*Math.PI)+kick*14+jitter*.55)+'deg';
    volume.chamber(p,intensity,kick,rupture?t:-1,jitter);
    product.style.scale=mix(base.scale,r*(compact?1.44:1.32)/product.offsetWidth,p)*(1+Math.sin(p*Math.PI)*.14-.055*intensity+kick*.1);
    words.forEach((word,i)=>{
      const direction=i<2?-1:1;
      const arrive=phase(q,.54+(i%2)*.07,.91+(i%2)*.06);
      const blast=rupture?Math.sin(17*t-i*.08)*Math.exp(-4.7*t):0;
      const shift=direction*((1-arrive)*r*.9+blast*r*(compact ? .035 : .21)-intensity*r*.075);
      word.style.fontWeight=880-10*Math.round(intensity*14);
      word.style.transform='translateX('+shift+'px) scale('+fit[i]*(1-.14*intensity+blast*.04)+','+(.32+.68*arrive+intensity*.15-blast*.2)+')';
    });
    readout.textContent=(8.4+load*3.6).toFixed(1)+' BAR';
    $('.reading').style.setProperty('--needle',(-146+load*196)+'deg');
    valve.style.setProperty('--empty',(100-load*100)+'%');
  }
  function render(q,state){
    if(!q&&!amount)return;

    amount=q;base=state;
    if(q<.91 && mode!=='ready')reset();
    root.style.visibility=q?'visible':'hidden';
    stage.classList.toggle('dark',q>0&&aperture(q)>h*.52);
    root.inert=q<.84;
    if(!q){sheet.style.opacity='';return}
    sheet.style.opacity=aperture(q)<Math.hypot(w,h)?1:0;
    const opacity=phase(q,.61,.92);
    root.querySelectorAll('h2,.valve,.instrument,.telemetry').forEach(el=>el.style.opacity=opacity);
    if(!raf)draw();
  }
  // Synthesized valve, metal click, gas jet and low chamber resonance.
  function audio(){
    if(!enabled)return false;
    try{
      if(!ac){
        ac=new AudioContext();
        master=ac.createGain();master.gain.value=.42;master.connect(ac.destination);
        hiss=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
        const data=hiss.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      return true;
    }catch{return false}
  }
  function tone(startHz,endHz,length,level,delay=0,noise=false){
    if(!ac||!enabled)return;
    const source=noise?ac.createBufferSource():ac.createOscillator();
    const env=ac.createGain(),now=ac.currentTime+delay;
    let pitch=source.frequency;
    if(noise){
      source.buffer=hiss;
      const eq=ac.createBiquadFilter();eq.type='bandpass';eq.Q.value=.8;
      pitch=eq.frequency;source.connect(eq);eq.connect(env);
    }else source.connect(env);
    pitch.setValueAtTime(startHz,now);pitch.exponentialRampToValueAtTime(endHz,now+length);
    env.gain.setValueAtTime(.0001,now);env.gain.exponentialRampToValueAtTime(level,now+.009);
    env.gain.exponentialRampToValueAtTime(.0001,now+length);
    env.connect(master);source.start(now);source.stop(now+length+.02);
    return source;
  }
  function silence(){
    if(hum){try{hum.stop()}catch{}hum=null}
  }
  function reset(){
    cancelAnimationFrame(raf);raf=0;mode='ready';pointer=null;load=0;silence();
    valve.textContent='RELEASE THE FIZZ';
    hint.textContent='HOLD & RELEASE · TAP FOR AUTO';
    if(amount&&base)draw();
  }
  function explode(){
    silence();mode='venting';start=performance.now();load=0;pointer=null;
    tone(1960,670,.12,.17);tone(290,44,.68,.62,.018);
    tone(6100,1350,1.72,.54,.035,true);tone(135,66,1.04,.22,.07);
    for(let i=0;i<16;i++)tone(470+Math.random()*1350,2200,.064,.043,.1+Math.random()*.84);
    valve.textContent='FIZZ RELEASED';
    hint.textContent='PRESSURE VENTED // 00';
    $('.sr').textContent='Fizz released.';
  }
  function frame(now){
    raf=0;
    let t=Math.max(0,(now-start)/1000);
    if(mode==='ready')return;
    if(mode==='charging'||mode==='auto'){
      load=limit(t/1.2);
      valve.textContent=load===1?'RELEASE!':'CHARGING '+Math.round(load*100)+'%';
      if(load===1&&(mode==='auto'||t>3.5)){explode();t=0}
    }else if(t>1.46){
      reset();valve.textContent='RELEASE AGAIN';return;
    }
    draw(t);
    raf=requestAnimationFrame(frame);
  }
  function begin(id){
    if(mode!=='ready'||root.inert)return;
    pointer=id;mode='charging';start=performance.now();
    $('.sr').textContent='Building pressure';
    hint.textContent='LET GO TO VENT';
    if(audio())hum=tone(70,390,2.1,.26);
    raf=requestAnimationFrame(frame);
  }
  function end(id){
    if(pointer!==id||mode!=='charging')return;
    if(performance.now()-start<250){mode='auto';pointer=null;hint.textContent='AUTO RELEASE'}
    else explode();
  }
  valve.onpointerdown=e=>{
    if(e.button||!e.isPrimary||mode!=='ready')return;
    valve.setPointerCapture(e.pointerId);begin(e.pointerId);
  };
  valve.onpointerup=e=>end(e.pointerId);
  valve.onlostpointercapture=e=>{if(pointer===e.pointerId)reset()};
  valve.onkeydown=e=>{
    if(['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)begin('key')}
  };
  valve.onkeyup=e=>{if(['Space','Enter'].includes(e.code)){e.preventDefault();end('key')}};
  valve.onclick=e=>{if(!e.detail&&mode==='ready'){begin('assist');end('assist')}};
  valve.onblur=()=>{if(mode==='charging')reset()};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode!=='ready')reset()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){reset();ac?.suspend().catch(()=>{})}
  });
  function setSound(value){
    enabled=value;
    if(master)master.gain.setTargetAtTime(enabled ? .42:0,ac.currentTime,.015);
    sound.textContent=enabled?'◖)) SOUND ON':'◖× SOUND OFF';
    sound.setAttribute('aria-pressed',enabled);
    sound.setAttribute('aria-label',enabled?'Sound on':'Sound off');
  }
  sound.onclick=()=>setSound(!enabled);
  // Shared with the opening shot, which stays silent until its own switch is used.
  const voice={set:setSound,arm:audio,tone,open(){
    if(!audio())return;
    tone(3400,700,.05,.7,0,true);tone(1500,240,.05,.22);tone(230,48,.30,.55,.012);
    tone(7200,1700,1.5,.5,.03,true);tone(3000,900,.55,.22,.05,true);
    for(let i=0;i<22;i++)tone(620+Math.random()*1500,2500,.05,.036,.28+Math.random()*1.7);
  }};
  return {measure,render,voice};
})();
