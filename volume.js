// Draw on pose changes only. GSAP, the pressure sequence and ScrollTrigger
// already supply every time sample; the renderer never runs its own clock.
const volume=(()=>{
  const can=$('.product'), canvas=$('.vessel'), toggle=$('.dimension');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const rad=Math.PI/180, clamp=gsap.utils.clamp;
  const coarse=matchMedia('(pointer:coarse)').matches;
  const modest=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;
  const constrained=navigator.connection?.saveData||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2;
  const fixed=new URLSearchParams(location.search).get('view');
  let rig,loading=false,on=false,automatic=true,version=0,px=0,stamp='',last=0,slow=0;
  let lens=null,opened=0,announce;
  const ready=new Promise(resolve=>announce=resolve);
  let p=0,q=0,turn=0,bend=0,dx=0,dy=0,speed=0,angle=0,load=0,kick=0,roll=0;
  let chamberTurn=0,charge=0,recoil=0,elapsed=-1,jitter=0;
  const swap={angle:0};
  const hues=flavors.map(([,hex])=>hex.slice(1).match(/../g).map(pair=>parseInt(pair,16)/255));
  function display(show){
    on=show;
    toggle.textContent=show?'3D':'2D';
    toggle.setAttribute('aria-label',show?'3D / 2D product':'2D / 3D product');
    toggle.setAttribute('aria-pressed',String(show));
    can.classList.toggle('spatial',show);
    slow=last=0;
  }
  function failed(){
    display(false);toggle.disabled=true;announce(false);
    toggle.title='2D · WebGL unavailable';
  }
  function size(){
    if(!rig||lens)return;
    const target=clamp(360,modest?650:coarse?760:1010,Math.round(can.offsetWidth*1.56*Math.min(2,devicePixelRatio*1.42)));
    if(px!==target){px=target;rig.resize(px);stamp='';render()}
  }
  function render(){
    if(!on||document.hidden)return;
    const ajar=opened*(1-clamp(0,1,(turn-.28)/.22));
    const minimal=reduced.matches;
    const hand=p===0&&!minimal;
    const night=q?chamberTurn:0;
    const spin=turn*2*Math.PI;
    const burst=q&&elapsed>=0&&!minimal?Math.exp(-elapsed*3.35):0;
    const settle=q?recoil:0;
    const twist=q?charge:0;
    const wind=q?Math.sin(night*Math.PI):0;
    // At each reading stop the label faces the viewer. The second arc inspects the lid.
    const yaw=spin+.038+.105*(turn-night)-wind*1.28+swap.angle+
      (hand?dx*.014+speed*.00038+roll*.014+kick*.21:0)+twist*.18-settle*.51;
    const pitch=.192+.035*turn+wind*.49-.092*night+
      (hand?-dy*.006+load*.25+roll*.004:0)+.18*bend*Math.cos(spin)+twist*.12+burst*.62;
    const tilt=-(27+(hand?angle:0)-17*turn-27*bend-10*night-13*wind+settle*14+(q?jitter:0)*.55)*rad;
    const blast=burst*(1-Math.exp(-elapsed*52))*1.4;
    if(lens){
      try{rig.pose(lens({yaw,pitch,roll:-27*rad,tilt,night,pressure:twist,blast,open:ajar,color:hues[active]}))}catch{failed()}
      return;
    }
    const key=[yaw,pitch,tilt,twist,blast,night,ajar].map(v=>Math.round(v*1400)).join('/');
    if(key===stamp)return;
    stamp=key;
    const now=performance.now();
    // Reduce resolution first if the device struggles with sustained motion.
    if(automatic && last && now-last>62 && now-last<280)slow++;
    else slow=Math.max(0,slow-1);
    last=now;
    if(slow>=16){
      if(px>470){px=448;rig.resize(px);slow=0}
      else{display(false);toggle.title='2D for performance · select to retry 3D';return}
    }
    try{
      rig.pose({yaw,pitch,roll:-27*rad,tilt,night,pressure:twist,blast,open:ajar,color:hues[active]});
    }catch{failed()}
  }
  // Standalone builds already have these scripts. In 2D skip both files.
  function loadScript(src){
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=src;script.onload=resolve;script.onerror=reject;document.head.append(script);
    });
  }
  async function enable(){
    if(loading||toggle.disabled)return;
    loading=true;
    try{
      if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))throw Error();
      if(!rig){
        if(typeof FizzModel==='undefined')await Promise.all([loadScript('vendor/vessel.js'),loadScript('vendor/prints.js')]);
        rig=await FizzModel.makeCan(canvas,printMaps,active,modest?1024:coarse?1280:2048,true);
        rig.renderer.debug.onShaderError=failed;
      }
      let requested;
      do{requested=active;await rig.change(requested)}while(requested!==active);
      size();stamp='';display(true);render();announce(true);
    }catch{failed()}
    finally{loading=false}
  }
  reduced.addEventListener('change',()=>{gsap.killTweensOf(swap);swap.angle=0;stamp='';render()});
  toggle.onclick=()=>{
    automatic=false;
    if(on)display(false);else enable();
  };
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();display(false);toggle.disabled=true});
  canvas.addEventListener('webglcontextrestored',()=>{toggle.disabled=false;toggle.title='Switch 2D / 3D'});
  new ResizeObserver(size).observe(can);
  document.addEventListener('visibilitychange',()=>{stamp='';render()});
  rail.addEventListener('flavor',async({detail:{index,previous}})=>{
    if(!on||index===previous)return;
    const token=++version;opened=0;
    try{
      await rig.change(index);
      if(token!==version||!on)return;
      stamp='';
      if(!reduced.matches){
        gsap.fromTo(swap,{angle:(index>previous?-1:1)*.84},{angle:0,duration:.72,ease:'back.out(1.45)',overwrite:true,onUpdate:render});
      }
      render();
    }catch{failed()}
  });
  if(fixed==='3d'||(!constrained&&fixed!=='2d'))enable();else announce(false);
  return {
    get on(){return on},get rig(){return rig},ready,modest,render,
    set lens(fn){lens=fn;stamp='';slow=last=0},set opened(v){opened=v},refit(){px=0;size()},
    hero(...values){[dx,dy,speed,angle,load,kick,roll]=values;if(!p)render()},
    scroll(...values){[p,q,turn,bend]=values;if(!q)render()},
    chamber(...values){[chamberTurn,charge,recoil,elapsed,jitter]=values;render()}
  };
})();
