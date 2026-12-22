import {WebGLRenderer,Scene,OrthographicCamera,Group,Vector2,LatheGeometry,Mesh,ShaderMaterial,Shape,Path,ExtrudeGeometry,TextureLoader,RepeatWrapping,TubeGeometry,CatmullRomCurve3,Vector3} from 'three';
import {stamping,soda,spray} from './fizz.js';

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
uniform float lens,metal,shade,room,vent,tilt,packed;
uniform vec3 tint;
uniform mat3 normalMatrix;
uniform sampler2D relief;
uniform float stamped,near,lift;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.47,289.13)))*4217.1);}
float band(float x,float mid,float width){float a=(x-mid)/width;return exp(-a*a);}
void main(){
 vec3 n=normalize(N);
 float contact=0.;
 if(stamped>.5&&metal>.5&&metal<1.5&&P.y>1.722&&P.y<1.7265&&length(P.xz)<.63){
   // Slope of the stamped panel, read from its height map.
   vec2 a=P.xz/1.28+.5,e=vec2(.0027,0.);
   vec2 g=vec2(texture2D(relief,a+e.xy).r-texture2D(relief,a-e.xy).r,texture2D(relief,a+e.yx).r-texture2D(relief,a-e.yx).r);
   n=normalize(normalMatrix*normalize(vec3(-g.x*1.45,1.,-g.y*1.45)));
   // Soft contact shadow under the tab. It opens and fades as the tab rises.
   vec2 s=P.xz-vec2(.018+.10*lift,.10+.10*lift);
   vec2 b=abs(s-vec2(0.,.10))-vec2(.13,.27);
   float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.10;
   contact=smoothstep(.055+.2*lift,-.05-.1*lift,d)*(.52-.34*min(lift,1.));
 }
 n.xy=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*n.xy;
 vec3 ray=reflect(normalize(vec3(V.xy*lens,-1.)),n);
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
   c*=1.-contact;
   // Up close the metal picks up the coloured room around it.
   c*=1.+near*.10;
   float pool=near*(.62*band(ray.x,.42,.24)+.50*band(ray.y,-.52,.26)+.35*band(ray.x,-.45,.13));
   pool*=1.-.9*smoothstep(.55,.8,n.y*.45+n.z*.75);
   c=mix(c,c*tint*1.22+tint*.05,clamp(pool,0.,.62));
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

export async function makeCan(canvas,urls,flavor=0,maxWidth=2048,detail=false){
 const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setClearColor(0,0);
 const scene=new Scene(), model=new Group(),tab=new Group();
 const camera=new OrthographicCamera(-2.44,2.44,2.44,-2.44,.1,30);
 camera.position.z=10;
 scene.add(model); model.add(tab);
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
 const common={packed:{value:0},lens:{value:0},near:{value:0},lift:{value:0},stamped:{value:0},relief:{value:null},tilt:{value:0},label:{value:await texture(flavor)},room:{value:0},vent:{value:0},tint:{value:[.85,.99,.14]}};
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
 const drink=detail?soda(common.tint):surface(2,.085);
 oval(0,-.339,.299,.262,detail?1.7235:1.724,drink,detail?.0035:.006);
 const hatch=new Group();
 hatch.position.set(0,detail?1.729:1.736,-.09);
 model.add(hatch);
 const panel=oval(0,-.249,.282,.249,0,steel);
 hatch.add(panel);
 if(detail)formed();
 else{
 oval(0,.381,.258,.212,1.724,groove);
 oval(0,.381,.248,.199,1.731,steel);
 const ring=new Shape();
 ring.moveTo(-.205,-.31);ring.bezierCurveTo(-.241,-.58,.241,-.58,.205,-.31);
 ring.lineTo(.159,.102);ring.bezierCurveTo(.152,.22,-.152,.22,-.159,.102);ring.closePath();
 for(const [a,b,y] of [[.135,.121,-.306],[.083,.065,.01]]){
   const hole=new Path();hole.absellipse(0,y,a,b,0,Math.PI*2,true);ring.holes.push(hole);
 }
 const pull=extrude(ring,bright,.024,.013);tab.position.y=1.75;tab.add(pull);
 }
 // Close-up tab: rolled wire edge, thin web, and the tongue held by the rivet.
 function formed(){
   common.stamped.value=1;common.relief.value=stamping();
   const loop=(points,r,y=0,squash=1)=>{
     const curve=new CatmullRomCurve3(points.map(([x,z])=>new Vector3(x,y,z)),true,'centripetal');
     const mesh=new Mesh(new TubeGeometry(curve,120,r,10,true),bright);mesh.scale.y=squash;tab.add(mesh);return curve;
   };
   const rim=[[-.196,.30],[-.150,.455],[0,.512],[.150,.455],[.196,.30],[.176,.10],[.158,-.09],[.110,-.166],[0,-.186],[-.110,-.166],[-.158,-.09],[-.176,.10]];
   const ellipse=(a,b,z,n=16)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*6.28318)*a,z+Math.sin(i/n*6.28318)*b]);
   loop(rim,.033,.022,.92);loop(ellipse(.128,.112,.318),.019,.020);loop(ellipse(.084,.066,0),.010,.017);
   const outline=new CatmullRomCurve3(rim.map(([x,z])=>new Vector3(x,-z,0)),true,'centripetal').getPoints(90);
   const web=new Shape(outline.map(v=>new Vector2(v.x,v.y)));
   for(const [a,b,y] of [[.128,.112,-.318],[.084,.066,0]]){const hole=new Path();hole.absellipse(0,y,a,b,0,Math.PI*2,true);web.holes.push(hole)}
   const plate=extrude(web,steel,.012,.004);plate.position.y=.006;tab.add(plate);
   // The tongue stays riveted flat while the tab swings.
   const tongue=new Shape();tongue.moveTo(-.052,.05);tongue.lineTo(-.046,-.085);tongue.lineTo(.046,-.085);tongue.lineTo(.052,.05);tongue.bezierCurveTo(.03,.075,-.03,.075,-.052,.05);
   const flat=extrude(tongue,steel,.006,.003);flat.position.y=1.752;model.add(flat);
   tab.position.y=1.75;
   // Pressed bead that keeps the opening panel rigid.
   const crease=new CatmullRomCurve3(Array.from({length:20},(_,i)=>new Vector3(Math.cos(i/20*6.28318)*.196,0,-.252+Math.sin(i/20*6.28318)*.165)),true);
   const press=new Mesh(new TubeGeometry(crease,80,.011,8,true),steel);press.scale.y=.5;press.position.y=.011;hatch.add(press);
 }
 lathe([[.053,1.755],[.056,1.789],[.044,1.80],[0,1.80]],steel,32);
 let current=flavor;
 // The opening shot uses the same can and lights. Only the projection changes:
 // k=0 is the hero's orthographic view, k>0 bends it into a close wide lens.
 function lens(v){
   if(!v){model.position.set(0,0,0);if(camera.userData.bent){camera.updateProjectionMatrix();camera.userData.bent=false}common.lens.value=0;return}
   const {w,h,x,y,unit,k,focus,hold}=v,b=1-k*camera.position.z;
   const ox=2*x/w-1,oy=1-2*y/h;
   model.position.set(...focus).applyEuler(model.rotation).multiplyScalar(-hold);
   camera.projectionMatrix.set(
     2*unit/w,0,-k*ox,ox*b,
     0,2*unit/h,-k*oy,oy*b,
     0,0,-.15,-.15*camera.position.z,
     0,0,-k,b);
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
   camera.userData.bent=true;common.lens.value=k;
 }
 function resize(px,py=px){renderer.setSize(px,py,false)}
 function pose({tilt=0,yaw=0,pitch=.19,roll=0,pressure=0,blast=0,night=0,color=[.85,.99,.14],pull=0,open=0,time=0,burst=-1,view}={}){
   common.lift.value=Math.min(1,pull+pressure*.2+blast);
   if(view){common.near.value=view.near||0;}else common.near.value=0;
   if(detail){drink.uniforms.open.value=Math.min(1,open*1.6+blast*3);drink.uniforms.time.value=time}
   if(jet)jet.material.uniforms.t.value=burst;
   common.tilt.value=tilt;common.room.value=night;common.vent.value=blast;common.tint.value=color;
   model.rotation.set(pitch,yaw,roll,'ZXY');
   tab.rotation.x=-.04-pressure*.20-blast*1.03-pull;
   hatch.rotation.x=-Math.min(1.34,blast*4.8+open*1.34);
   lens(view);
   renderer.render(scene,camera);
 }
 async function change(i){
   current=i;
   const map=await texture(i);
   if(current===i)common.label.value=map;
 }
 if(detail)scene.traverse(o=>o.frustumCulled=false);
 // Condensation and spray exist only while the can is being opened.
 let jet=null;
 function charge(amount){jet=spray(common.tint,amount);model.add(jet)}
 function settle(){if(!jet)return;model.remove(jet);jet.geometry.dispose();jet.material.dispose();jet=null}
 return {charge,settle,pose,change,resize,renderer,model,texture,print};
}

export {makeCarton} from './carton.js';
