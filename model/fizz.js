import {CanvasTexture,InstancedBufferGeometry,InstancedBufferAttribute,BufferAttribute,Mesh,ShaderMaterial} from 'three';

// Height of the stamped lid: score line, stiffening bead, thumb recess and lettering.
// The canvas covers x,z in [-.64,.64]; mid grey is the flat panel.
export function stamping(){
 const size=1024,c=document.createElement('canvas');c.width=c.height=size;
 const g=c.getContext('2d'),s=size/1.28;
 g.fillStyle='#808080';g.fillRect(0,0,size,size);
 g.translate(size/2,size/2);g.scale(s,s);
 function line(path,width,tone,steps=6){
   for(let i=steps;i>0;i--){g.lineWidth=width*i/steps;g.strokeStyle='rgba('+tone+','+tone+','+tone+','+(1.6/steps)+')';g.stroke(path)}
 }
 const p=()=>new Path2D();
 // Thumb recess in front of the tab, sunk with a soft wall.
 for(let i=0;i<9;i++){const k=1-i*.026,d=p();d.ellipse(0,.392,.262*k,.196*k,0,0,7);g.fillStyle='rgba(30,30,30,.2)';g.fill(d)}
 // Closed bead that stiffens the panel around the tab and the opening.
 const bead=p();
 bead.moveTo(-.345,-.30);bead.bezierCurveTo(-.33,-.70,.33,-.70,.345,-.30);
 bead.bezierCurveTo(.35,-.08,.315,.12,.318,.33);bead.bezierCurveTo(.31,.70,-.31,.70,-.318,.33);
 bead.bezierCurveTo(-.315,.12,-.35,-.08,-.345,-.30);
 line(bead,.034,205);
 const score=p();score.ellipse(0,-.339,.301,.266,0,0,7);line(score,.020,44);
 // Lettering stamped around the rim, reading clockwise.
 function arc(text,mid,r,h){
   g.save();g.font='900 100px Shoulders, sans-serif';g.textAlign='center';g.textBaseline='middle';
   const k=h/72,track=5;let total=0;const w=[...text].map(ch=>{const n=(g.measureText(ch).width+track)*k;total+=n;return n});
   let a=mid-total/2/r;
   [...text].forEach((ch,i)=>{
     g.save();g.rotate(a+w[i]/2/r+Math.PI/2);g.translate(0,-r);g.scale(k,k);
     g.shadowColor='#e2e2e2';g.shadowBlur=9;g.fillStyle='#e2e2e2';g.fillText(ch,0,0);g.restore();a+=w[i]/r;
   });
   g.restore();
 }
 arc('BUILT TO BURST',Math.PI,.492,.060);arc('UNDER PRESSURE',0,.492,.060);
 const map=new CanvasTexture(c);map.anisotropy=4;map.flipY=false;
 return map;
}

// Liquid seen through the opening: lime soda under a shadowed wall, with rising bubbles.
export function soda(tint){
 return new ShaderMaterial({
  uniforms:{time:{value:0},open:{value:0},tint},
  vertexShader:'varying vec2 q;varying vec3 V;void main(){q=position.xy;vec4 v=modelViewMatrix*vec4(position,1.);V=v.xyz;gl_Position=projectionMatrix*v;}',
  fragmentShader:`varying vec2 q;varying vec3 V;uniform float time,open;uniform vec3 tint;
  float h(vec2 p){return fract(sin(dot(p,vec2(41.47,289.13)))*4217.1);}
  void main(){
   vec2 p=q/vec2(.299,.262);float r=length(p);
   // The liquid sits deeper than the metal, so the wall slides over it.
   float wall=smoothstep(.97,.62,length(p+vec2(.0,-.30)));
   vec3 c=mix(vec3(.035,.04,.03),tint*vec3(.62,.66,.5),wall*open);
   float foam=0.;
   for(int i=0;i<3;i++){
     float f=float(i);vec2 g=(q+vec2(f*.13,-.05))*(17.+f*11.)+vec2(sin(time*2.+f)*.12,-time*(1.1+f*.5));
     vec2 id=floor(g),d=fract(g)-.5-(vec2(h(id+f),h(id+7.+f))-.5)*.4;
     float s=h(id+3.*f),a=length(d),b=.12+.30*s;
     float ring=smoothstep(b,b-.05,a)-smoothstep(b-.08,b-.15,a);
     foam+=step(.38,s)*(ring*.55+.9*smoothstep(.09,.0,length(d-vec2(-.3,.34)*b)));
   }
   c+=foam*wall*open*vec3(.62,.66,.52);
   c*=.35+.65*smoothstep(1.02,.86,r);
   gl_FragColor=vec4(c,1.);}`});
}

// Everything that leaves the can. Paths are closed-form, so any moment can be redrawn.
// kind 0: condensation sitting on the lid · 1: spray · 2: gas · 3: foam at the mouth
export function spray(tint,amount=1){
 let seed=4211;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 const from=[],go=[],data=[];
 const add=(p,v,kind,size,delay,life)=>{from.push(...p);go.push(...v,rnd());data.push(kind,size,delay,life)};
 const puffs=Math.round(15*amount);
 for(let i=0;i<puffs;i++){const a=rnd()*6.28,s=rnd();add([Math.cos(a)*.1,1.76,-.34+Math.sin(a)*.08],[Math.cos(a)*(.5+s),2.2+s*2.6,Math.sin(a)*(.4+s*.6)-.3],2,.34+rnd()*.4,rnd()*.16,.62+rnd()*.5)}
 for(let i=0,n=Math.round(150*amount);i<n;){
   const a=rnd()*6.283,r=Math.sqrt(rnd())*.63,x=Math.cos(a)*r,z=Math.sin(a)*r;
   if((x/.33)**2+((z+.34)/.29)**2<1||(Math.abs(x)<.25&&z>-.2&&z<.56))continue;
   i++;add([x,1.735,z],[x*2.6+(rnd()-.5)*.6,1.3+rnd()*2.4,(z+.34)*2.1+(rnd()-.5)*.6],0,.006+.021*rnd()**2.6,.015+.13*Math.hypot(x,z+.34),.75+rnd()*.5);
 }
 for(let i=0;i<Math.round(64*amount);i++){const a=rnd()*6.283,r=Math.sqrt(rnd());add([Math.cos(a)*r*.25,1.70,-.34+Math.sin(a)*r*.21],[Math.cos(a)*r*.16,.10+.17*(1-r)+rnd()*.05,Math.sin(a)*r*.14],3,.028+.05*rnd(),.05+rnd()*.34,.75+rnd()*.75)}
 for(let i=0;i<Math.round(170*amount);i++){const a=rnd()*6.283,s=rnd(),w=.25+rnd()*1.9;add([Math.cos(a)*.14*s,1.75,-.34+Math.sin(a)*.12*s],[Math.cos(a)*w,3.0+rnd()*5.2,Math.sin(a)*w*.8-.25],1,.007+.030*rnd()**3,rnd()**1.7*.34,.7+rnd()*.7)}
 const geo=new InstancedBufferGeometry();
 geo.setAttribute('position',new BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));
 geo.setIndex([0,1,2,0,2,3]);
 geo.setAttribute('origin',new InstancedBufferAttribute(new Float32Array(from),3));
 geo.setAttribute('go',new InstancedBufferAttribute(new Float32Array(go),4));
 geo.setAttribute('info',new InstancedBufferAttribute(new Float32Array(data),4));
 geo.instanceCount=data.length/4;
 const mat=new ShaderMaterial({transparent:true,depthWrite:false,premultipliedAlpha:true,
  uniforms:{t:{value:-1},calm:{value:1},tint},
  vertexShader:`attribute vec3 origin;attribute vec4 go,info;uniform float t,calm;
  varying vec2 q;varying float kind,fade,seed;
  void main(){
   q=position.xy;kind=info.x;seed=go.w;
   float age=max(0.,t-info.z),u=clamp(age/info.w,0.,1.),size=info.y;
   vec3 p=origin;fade=1.;
   float drag=kind>1.5&&kind<2.5?3.4:1.5,s=(1.-exp(-drag*age))/drag;
   p+=go.xyz*s;
   if(kind<.5){fade=t<0.?calm:1.-smoothstep(.55,1.,u);}
   else if(kind<1.5){fade=step(info.z,t)*(1.-smoothstep(.6,1.,u));}
   else if(kind<2.5){size*=.35+2.7*(1.-exp(-3.*age));fade=step(info.z,t)*(1.-u)*(1.-u)*smoothstep(0.,.09,age)*.5;}
   else{size*=smoothstep(0.,.22,age)*(1.+.35*u);fade=step(info.z,t)*(1.-smoothstep(.82,1.,u));}
   vec4 v=modelViewMatrix*vec4(p,1.);
   if(kind<1.5)v.y-=(kind<.5?1.9:3.1)*age*age;
   // Fast drops smear along their path instead of strobing.
   vec2 e=q*size;
   if(kind>.5&&kind<1.5){vec3 d=mat3(modelViewMatrix)*go.xyz*exp(-drag*age);d.y-=6.2*age;vec2 dir=normalize(d.xy+1e-4);float l=1.+min(2.6,length(d.xy)*.34);e=dir*q.y*size*l+vec2(dir.y,-dir.x)*q.x*size;}
   v.xy+=e;v.z+=kind<.5?.006:.02;
   if(fade<=.002)v.xyz=vec3(9.e3);
   gl_Position=projectionMatrix*v;
  }`,
  fragmentShader:`varying vec2 q;varying float kind,fade,seed;uniform vec3 tint;
  void main(){
   float r=length(q);if(r>1.)discard;
   if(kind>1.5&&kind<2.5){float a=exp(-r*r*3.2)*(1.-r)*fade;gl_FragColor=vec4(mix(vec3(1.),tint,.10)*a,a);return;}
   float edge=smoothstep(1.,.86,r),z=sqrt(1.-r*r);
   float spec=smoothstep(.27,.10,length(q-vec2(-.34,.44)));
   float glow=smoothstep(.95,.2,length(q-vec2(.26,-.42)));
   if(kind>2.5){
    // Foam: thin film, open centre.
    float film=smoothstep(.55,.98,r);
    float a=edge*(.30+.62*film)*fade;vec3 c=mix(vec3(.97,1.,.90),tint,.22+.3*(1.-film));
    gl_FragColor=vec4(c*a+spec*edge*fade*.8,min(1.,a+spec*edge*fade*.8));return;}
   float a=edge*(kind<.5?.20+.36*pow(r,3.)+.28*glow:.34+.22*pow(r,3.)+.34*glow)*fade;
   vec3 c=mix(kind<.5?vec3(.13,.15,.10):tint*vec3(.50,.56,.4),mix(vec3(1.),tint,kind<.5?.2:.30),clamp(glow*1.25+.2*z,0.,1.));
   gl_FragColor=vec4(c*a+spec*edge*fade,min(1.,a+spec*edge*fade));
  }`});
 const mesh=new Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=5;
 return mesh;
}
