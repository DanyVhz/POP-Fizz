import {Scene, Group, Mesh, BoxGeometry, PlaneGeometry, OrthographicCamera, CanvasTexture, MeshBasicMaterial, SRGBColorSpace} from 'three';
import {makeCan} from './can.js';

// Reuse one can geometry, sharing the metal and switching only the print material.
export async function makeCarton(canvas,urls,logo){
 const {model,print,texture,renderer}=await makeCan(canvas,urls,0,768);
 const maps=await Promise.all(urls.map((_,i)=>texture(i)));
 const labels=maps.map(map=>{
   const mat=print.clone();
   mat.uniforms.packed.value=1;
   mat.uniforms.label.value=map;
   return mat;
 });
 const scene=new Scene(),box=new Group();
 const camera=new OrthographicCamera(-7.3,7.3,6.35,-6.35,.1,80);
 camera.position.z=30;
 scene.add(box);
 const carton=new Group();
 box.add(carton);carton.position.y=-2.24;
 function paper(kind){
   const c=document.createElement('canvas'),g=c.getContext('2d');
   c.width=1024;c.height=kind==='base'?768:304;
   const fill=g.createLinearGradient(0,0,840,c.height);
   const colors={side:['#95623c','#c68c52'],front:['#e8bb82','#cc9154'],lid:['#e1b481','#986336'],base:['#684122','#a7784e']}[kind];
   fill.addColorStop(0,colors[0]);fill.addColorStop(1,colors[1]);
   g.fillStyle=fill;g.fillRect(0,0,c.width,c.height);
   g.fillStyle='#1a130d';
   if(kind==='front'){
     g.save();g.translate(38,33);g.scale(.49,.49);
     for(const path of logo.querySelectorAll('path')){
       g.save();const t=path.transform.baseVal.consolidate();
       if(t)g.transform(t.matrix.a,t.matrix.b,t.matrix.c,t.matrix.d,t.matrix.e,t.matrix.f);
       g.fill(new Path2D(path.getAttribute('d')),'evenodd');g.restore();
     }
     g.restore();
     g.font='900 96px Shoulders';g.fillText('MIXED CASE',558,133,421);
     g.font='34px Plex';g.fillText('12 × 330 ML   ↑↑',566,194);
     for(let i=0;i<410;i+=13)g.fillRect(566+i,219,3+i%8,38);
   }else if(kind==='side'){
     g.font='900 250px Shoulders';g.fillText('UNDER PRESSURE',25,252,970);
   }else if(kind==='lid'){
     g.font='900 168px Shoulders';g.fillText('BUILT TO BURST.',130,208,764);
   }else{
     for(let i=0;i<12;i++){
       let x=128+i%4*256,y=128+Math.floor(i/4)*256;
       g.fillStyle='#2d160c66';g.beginPath();g.arc(x,y,111,0,7);g.fill();
       g.fillStyle='#d3ab74';g.font='56px Plex';g.fillText(String(i+1).padStart(2,'0'),x-33,y+18);
     }
   }
   const crease=g.createLinearGradient(0,0,0,c.height);
   crease.addColorStop(0,'#fff0c561');crease.addColorStop(.025,'#fff0c500');
   crease.addColorStop(.75,'#2c130500');crease.addColorStop(1,kind==='lid'?'#2c13058c':'#2c130530');
   g.fillStyle=crease;g.fillRect(0,0,c.width,c.height);
   const pixels=g.getImageData(0,0,c.width,c.height);
   for(let i=0;i<pixels.data.length;i+=4){
     const n=(Math.random()-.5)*27+2*Math.cos(i*.32);
     for(let j=0;j<3;j++)pixels.data[i+j]+=n;
   }
   g.putImageData(pixels,0,0);
   const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace;map.anisotropy=4;
   return new MeshBasicMaterial({map});
 }
 const edge=new MeshBasicMaterial({color:0xeac292}),inner=new MeshBasicMaterial({color:0x80502e});
 function board(w,h,d,x,y,z,face,material){
   const mats=[edge,edge,edge,edge,inner,inner];mats[face]=material;
   const m=new Mesh(new BoxGeometry(w,h,d),mats);
   m.position.set(x,y,z);carton.add(m);return m;
 }
 board(8.6,.12,6.5,0,-.06,0,2,paper('base'));
 const front=paper('front');
 board(8.6,2.38,.1,0,1.19,3.2,4,front);
 board(8.6,2.38,.1,0,1.19,-3.2,4,inner);
 const side=paper('side'),kraft=new MeshBasicMaterial({color:0xd19c63});
 for(const s of [-1,1]){
   const wall=board(.1,2.38,6.3,4.24*s,1.19,0,s===1?0:1,side);
   wall.material[s===1?1:0]=inner;
   board(1.05,.08,6.26,4.71*s,2.61,0,2,kraft).rotation.z=s*.48;
 }
 board(8.47,2.52,.11,0,3.36,-3.98,4,paper('lid')).rotation.x=-.67;
 // Contact shadows stay on the floor when a can lands.
 const occlusion=document.createElement('canvas');
 occlusion.width=occlusion.height=96;
 const ctx=occlusion.getContext('2d'),fade=ctx.createRadialGradient(48,48,22,48,48,48);
 fade.addColorStop(0,'#1c0c05e8');fade.addColorStop(1,'#1c0c0500');
 ctx.fillStyle=fade;ctx.fillRect(0,0,96,96);
 const shade=new Mesh(new PlaneGeometry(2.84,2.84),new MeshBasicMaterial({
   map:new CanvasTexture(occlusion),transparent:true,depthWrite:false
 }));
 shade.rotation.x=-Math.PI/2;
 const shadows=[];
 const body=model.children.findIndex(mesh=>mesh.material===print);
 const slots=Array.from({length:12},(_,i)=>{
   const m=model.clone();carton.add(m);
   m.position.set((i%4-1.5)*2.09,1.89,(Math.floor(i/4)-1)*2.09);
   const shadow=shade.clone();
   shadow.position.set(m.position.x,.012,m.position.z);
   shadows.push(shadow);carton.add(shadow);
   m.rotation.y=.34+.14*Math.sin(i*81);m.visible=false;
   return m;
 });
 function contents(list){
   slots.forEach((m,i)=>{
     shadows[i].visible=m.visible=i<list.length;
     if(m.visible)m.children[body].material=labels[list[i]];
   });
 }
 function draw(angle,tilt){
   box.rotation.set(tilt,angle,0,'XYZ');
   // Modulate the paper with the same left key as the cans turn under.
   const key=Math.cos(angle+.48);
   front.color.setScalar(.85+.15*key);
   side.color.setScalar(.82-.17*Math.sin(angle));
   kraft.color.setHex(0xd19c63).multiplyScalar(.91+.14*key);
   renderer.render(scene,camera);
 }
 function resize(width){renderer.setSize(width,Math.round(width*12.7/14.6),false)}
 return {slots,draw,resize,contents};
}
