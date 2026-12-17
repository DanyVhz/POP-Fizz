import {WebGLRenderer,Scene,OrthographicCamera,Group,Vector2,LatheGeometry,Mesh,ShaderMaterial,Shape,Path,ExtrudeGeometry,TextureLoader,RepeatWrapping} from 'three';

// Model units: radius = 1. Studio strips are evaluated in camera space.
const vertexShader=`
varying vec3 N,P,V;
varying vec2 st;
void main(){
  N=normalMatrix*normal;P=position;st=uv;
  vec4 v=modelViewMatrix*vec4(position,1.);V=v.xyz;
  gl_Position=projectionMatrix*v;
}`;
const fragmentShader=`
varying vec3 N,P,V;
varying vec2 st;
uniform sampler2D label;
uniform float metal,shade,room,vent,tilt,packed;
uniform vec3 tint;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.47,289.13)))*4217.1);}
float band(float x,float mid,float width){float a=(x-mid)/width;return exp(-a*a);}
void main(){
 vec3 n=normalize(N);
 n.xy=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*n.xy;
 vec3 ray=reflect(vec3(0.,0.,-1.),n);
 float x=ray.x+.14*ray.y+.05*V.y;
 float grain=hash(floor(gl_FragCoord.xy))-.5;
 float edge=pow(1.-abs(n.z),2.6);
 float lit=dot(n,normalize(vec3(-.25,.64,.73)));
 float longBox=band(x,-.78,.22)+.38*band(x,-.84,.05);
 float rim=band(x,.87,.115)+.6*band(x,.62,.045);
 vec3 c;
 if(metal>.5){
   float radius=length(P.xz);
   float brush=hash(vec2(floor(radius*430.),5.))-.5;
   float f=ray.y+.18*ray.x+.06*V.x+.038*V.y;
   float env=.45+.21*lit+.25*longBox+.33*rim+.32*band(f,.08,.19)
     -.28*band(f,-.34,.14)-.25*band(f,.38,.085)+.31*band(f,.71,.09)
     +.21*band(f,-.74,.07)+.15*ray.x+.052*brush+.031*grain;
   if(metal<1.5 && P.y>1.69 && radius<.74){
     env-=.19*band(radius,.694,.064);
     env-=.24*band(P.x,0.,.26)*band(P.z,.17,.42);
     env+=.12*cos(atan(P.z,P.x)*3.+.6);
   }
   // Cool overhead softbox and a warmer bounce from the floor.
   env+=.19*band(f,.58,.055)-.09*band(f,-.68,.125);
   c=vec3(.972,.985,1.)*env*shade+edge*.13;
   c+=vec3(.075,.041,.013)*max(0.,-ray.y);
   c+=vec3(.035,.05,.078)*max(0.,ray.y);
 }else{
   vec2 tc=vec2(st.x,(P.y+1.85)/3.66);
   vec3 base=texture2D(label,tc).rgb;
   float paint=.86+.19*lit-.24*edge-.14*band(ray.x,.35,.30);
   float spec=.185*longBox+.134*rim+.065*band(x,-.58,.42)+.05*band(x,.19,.09);
   spec*=.45+.55*max(0.,ray.z+.42);
   float stripe=band(x,-.70,.049)*(.65+.35*n.y);
   float falloff=smoothstep(-1.85,1.58,P.y);
   paint*=.885+.145*falloff;
   c=base*paint+spec*(1.-base*.65)+edge*.125;
   c+=vec3(.105,.114,.13)*stripe+.052*rim*falloff;
   c*=1.-packed*.52*(1.-smoothstep(.35,1.52,P.y));
   c-=.19*band(P.y,1.68,.041)+.12*band(P.y,-1.69,.048);
   c+=.16*band(P.y,1.54,.065)*(.5+.5*ray.x)+.022*grain;
   // Small beads move with the ink rather than the viewport.
   vec2 cell=tc*vec2(48.,28.);
   vec2 id=floor(cell);
   float seed=hash(id);
   vec2 d=(fract(cell)-.5+(vec2(hash(id+2.),hash(id+4.))-.5)*.51);
   float a=length(d),r=.037+.15*pow(seed,9.);
   if(seed>.63 && a<r && abs(P.y)<1.48){
     c+=.41*band(length(d/r-vec2(-.28,.45)),0.,.31)+.17*band(a/r,.82,.16)-.20*d.y/r;
   }
 }
 c*=1.-room*.115;
 c+=tint*(edge*.23*room+.065*vent+room*.075*rim);
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;

export async function makeCan(canvas,urls,flavor=0,maxWidth=2048){
 const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setClearColor(0,0);
 const scene=new Scene(), model=new Group(),tab=new Group();
 const camera=new OrthographicCamera(-2.44,2.44,2.44,-2.44,.1,30);
 camera.position.z=10;
 scene.add(model);model.add(tab);
 const loader=new TextureLoader();
 const cache=[];
 function texture(i){
   return cache[i] ||= loader.loadAsync(urls[i]).then(tex=>{
     // Small projections do not need a full-size label on the GPU.
     if(tex.image.width>maxWidth){
       const sheet=document.createElement('canvas');
       sheet.width=maxWidth;sheet.height=Math.round(maxWidth*tex.image.height/tex.image.width);
       const ctx=sheet.getContext('2d');ctx.imageSmoothingQuality='high';
       ctx.drawImage(tex.image,0,0,sheet.width,sheet.height);
       tex.image=sheet;
     }
     tex.wrapS=RepeatWrapping;
     tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
     return tex;
   });
 }
 const common={packed:{value:0},tilt:{value:0},label:{value:await texture(flavor)},room:{value:0},vent:{value:0},tint:{value:[.85,.99,.14]}};
 function surface(metal,shade=1){
   return new ShaderMaterial({vertexShader,fragmentShader,uniforms:{...common,metal:{value:metal},shade:{value:shade}}});
 }
 const print=surface(0),steel=surface(1),groove=surface(2,.42),bright=surface(2,1.23);
 function lathe(profile,material,segments=96){
   const geo=new LatheGeometry(profile.map(([r,y])=>new Vector2(r,y)),segments,-Math.PI,Math.PI*2);
   const mesh=new Mesh(geo,material);model.add(mesh);return mesh;
 }
 lathe([[.77,-1.796],[.82,-1.785],[.94,-1.717],[.984,-1.662],[1,-1.59],[1,1.39],[.995,1.455],[.974,1.507],[.874,1.631],[.846,1.688],[.844,1.737]],print);
 lathe([[0,-1.678],[.43,-1.69],[.63,-1.754],[.68,-1.85],[.71,-1.882],[.765,-1.882],[.795,-1.864],[.803,-1.815],[.827,-1.783],[.862,-1.76]],steel);
 lathe([[.824,1.708],[.867,1.714],[.886,1.729],[.89,1.765],[.886,1.802],[.869,1.817],[.839,1.817],[.825,1.789],[.814,1.73],[.785,1.702],[.754,1.675],[.724,1.668],[.708,1.71],[.691,1.732],[.667,1.737],[.646,1.728],[.622,1.724],[0,1.724]],steel);
 lathe([[.064,1.72],[.066,1.757],[.059,1.77],[.035,1.774],[0,1.774]],bright,40);
 function oval(x,z,a,b,y,mat,depth=.006){
   const shape=new Shape();shape.absellipse(0,0,a,b,0,Math.PI*2);
   const mesh=extrude(shape,mat,depth,.004);mesh.position.set(x,y,z);model.add(mesh);return mesh;
 }
 function extrude(shape,mat,depth,bevelSize){
   const geo=new ExtrudeGeometry(shape,{depth,bevelSize,bevelThickness:bevelSize,bevelSegments:3,curveSegments:18});
   const mesh=new Mesh(geo,mat);mesh.rotation.x=-Math.PI/2;return mesh;
 }
 // The scored panel hinges at the rivet end. The inset remains dark while venting.
 oval(0,-.339,.299,.262,1.724,surface(2,.085));
 const hatch=new Group();
 hatch.position.set(0,1.736,-.09);
 model.add(hatch);
 const panel=oval(0,-.249,.282,.249,0,steel);
 hatch.add(panel);
 oval(0,.381,.258,.212,1.724,groove);
 oval(0,.381,.248,.199,1.731,steel);
 const ring=new Shape();
 ring.moveTo(-.205,-.31);ring.bezierCurveTo(-.241,-.58,.241,-.58,.205,-.31);
 ring.lineTo(.159,.102);ring.bezierCurveTo(.152,.22,-.152,.22,-.159,.102);ring.closePath();
 for(const [a,b,y] of [[.135,.121,-.306],[.083,.065,.01]]){
   const hole=new Path();hole.absellipse(0,y,a,b,0,Math.PI*2,true);ring.holes.push(hole);
 }
 const pull=extrude(ring,bright,.024,.013);tab.position.y=1.75;tab.add(pull);
 lathe([[.053,1.755],[.056,1.789],[.044,1.80],[0,1.80]],steel,32);
 let current=flavor;
 function resize(px){renderer.setSize(px,px,false)}
 function pose({tilt=0,yaw=0,pitch=.19,roll=0,pressure=0,blast=0,night=0,color=[.85,.99,.14]}={}){
   common.tilt.value=tilt;common.room.value=night;common.vent.value=blast;common.tint.value=color;
   model.rotation.set(pitch,yaw,roll,'ZXY');
   tab.rotation.x=-.04-pressure*.20-blast*1.03;
   hatch.rotation.x=-Math.min(1.34,blast*4.8);
   renderer.render(scene,camera);
 }
 async function change(i){
   current=i;
   const map=await texture(i);
   if(current===i)common.label.value=map;
 }
 return {pose,change,resize,renderer,model,texture,print};
}

export {makeCarton} from './carton.js';
