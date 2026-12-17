const $ = selector => document.querySelector(selector);
const flavors = [
 ['ACID LIME','#daf525','Sharp lime, a bright citrus peel finish and a hard fizz.'],
 ['BITTER CITRUS','#ffad49','Bitter orange and grapefruit zest with a dry finish.'],
 ['CARBON BLACK','#bdbbb4','Dark cola, roasted spice and a hint of vanilla.'],
 ['SOUR TONIC','#ff96bc','Sour cherry and a crisp tonic finish.']
];
let active = 0;
const packs=new Map();
const quantities = [0,0,0,0];
const number = n => String(n).padStart(2,'0');
const dialog = $('dialog');
const rail = $('.rail');
rail.innerHTML = flavors.map(([name,color],i)=>`<button data-select="${i}" style="--swatch:${i===2?'#191919':color}"><span>[${number(i+1)}]<br>${name}</span><i></i></button>`).join('');
function selectFlavor(index){
 const previous = active;
 active = index;
 const [name,color] = flavors[index];
 document.body.style.setProperty('--accent',color);
 rail.dispatchEvent(new CustomEvent('flavor', {detail:{previous,index}}));
 $('.product img').alt = 'POP! Fizz '+name;
 $('.product-name').textContent='POP! Fizz '+name+' — view details';
 $('.sys').textContent = 'SYS-'+number(index+1)+' // 330ML // PSI 120';
 [...rail.children].forEach((button,i)=>button.setAttribute('aria-pressed',i===active));
}
selectFlavor(0);
function orderButton(){return '<button class="buy" data-change="'+active+'" data-delta="1">ADD TO CART <span>+</span></button>'}
const cartKey='pop.fizz.cart.v1';
let saved=false,undoItem=null;
const validCounts=a=>Array.isArray(a)&&a.length===4&&a.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000);
function restoreCart(raw){
 const data=JSON.parse(raw||'{"quantities":[0,0,0,0],"packs":[]}');
 if(!validCounts(data?.quantities)||!Array.isArray(data.packs))return;
 packs.clear();
 for(const pack of data.packs){
   if(!validCounts(pack?.counts)||pack.counts.reduce((a,b)=>a+b,0)!==12||
      !Number.isSafeInteger(pack.qty)||pack.qty<=0||pack.qty>1000000)continue;
   packs.set(pack.counts.join('-'),pack);
 }
 quantities.splice(0,4,...data.quantities);
 syncCart(false);
}
function syncCart(write=true){
 const count=quantities.reduce((a,b)=>a+b,0)+[...packs.values()].reduce((a,p)=>a+p.qty*12,0);
 for(const id of ['#count','#bag','#sum'])$(id).textContent=number(count);
 if(write){
   try{
     localStorage.setItem(cartKey,JSON.stringify({quantities,packs:[...packs.values()]}));
     saved=true;
   }catch{saved=false}
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
     gsap.fromTo('[data-open="cart"]',{scale:.93},{scale:1,duration:.36,ease:'back.out(2)',overwrite:true});
 }
}
try{restoreCart(localStorage.getItem(cartKey));saved=true}catch{}
window.addEventListener('storage',e=>{
 if(e.key!==cartKey&&e.key!==null)return;
 try{restoreCart(e.newValue);undoItem=null;if(dialog.open&&dialog.dataset.page==='cart')showPanel('cart')}catch{}
});
function mixStrip(counts){
 return counts.map((n,i)=>n?'<i style="--units:'+n+';--soda:'+['#cbeb10','#ff8720','#24202b','#ff86b3'][i]+'"></i>':'').join('');
}
function cartContents(){
 const pair=(attr,label)=>`<button aria-label="Remove one ${label}" ${attr} data-delta="-1">−</button><button aria-label="Add one ${label}" ${attr} data-delta="1">+</button>`;
 const lines=quantities.map((n,i)=>n?`<div class="line item"><img alt="" data-sku="${i}"><span>${flavors[i][0]} × ${n}<small>SINGLE / 330 ML</small></span>${pair('data-change="'+i+'"',flavors[i][0])}</div>`:'').join('');
 const cases=[...packs].map(([key,{counts,qty}],index)=>{
   const mix=counts.map((n,i)=>n?number(n)+' '+flavors[i][0]:'').filter(Boolean).join(' · ');
   return `<div class="line item"><span>12-PACK × ${qty}<span class="mixstrip">${mixStrip(counts)}</span><small>${mix}</small></span>${pair('data-case="'+key+'"','pack '+(index+1))}</div>`;
 }).join('');
 const undo=undoItem?'<button class="restore" data-undo>Item removed · Undo ↶</button>':'';
 return '<div class="subtotal" role="status">TOTAL CANS <b>'+$('#count').textContent+'</b></div>'+
   (cases+lines||'<p>Your cart is empty.</p>')+undo+
   '<button class="buy" data-go="pack">BUILD A PACK →</button><button class="line" data-open="shop">SHOP SINGLE CANS →</button><p class="fine">'+(saved?'Saved in this browser':'Session only')+' · Demo cart, no payments or orders.</p>';
}
dialog.addEventListener('close',()=>undoItem=null);
function showPanel(view){
 const [name,,notes] = flavors[active];
 const pages = {
  menu:['MENU','<button class="line" data-go="inside">What’s Inside? →</button><button class="line" data-go="archive">Flavor Archive →</button><button class="line" data-go="burst">Built to Burst →</button><button class="line" data-go="pack">Build a pack →</button>'+['Flavors','About','Shop'].map(item=>`<button class="line" data-open="${item.toLowerCase()}">${item} →</button>`).join('')],
  meet:[name,`<p>${notes}</p><small>330 ML / EXTRA CARBONATED</small>${orderButton()}`],
  about:['POP! FIZZ','<p>Four flavors built around the instant you crack a cold can. A fictional soda collection exploring carbonation through type, color and pressure.</p><button class="buy" data-open="archive">VIEW ARCHIVE →</button>'],
  archive:['BATCH 01',flavors.map(([label,,note],i)=>`<p>[${number(i+1)}] ${label}<br>${note}</p>`).join('')],
  bubble:['INSIDE THE FIZZ','<p>Pressure keeps carbon dioxide dissolved in the drink. Open the can and the pressure drops. Gas escapes in bubbles, forming first at tiny imperfections on the surface.</p><button class="buy" data-open="flavors">EXPLORE FLAVORS →</button>'],
  cart:['CART',view==='cart'?cartContents():'']
 };
 for(const key of ['shop','flavors']) pages[key]=[key.toUpperCase(),flavors.map(([label],i)=>`<button class="line" data-pick="${i}" data-shop="${key==='shop'}">[${number(i+1)}] ${label}<span></span>${i===active?'●':'→'}</button>`).join('')];
 const updating=dialog.open&&dialog.dataset.page==='cart'&&view==='cart';
 dialog.dataset.page=view;
 $('#heading').textContent=pages[view][0];
 $('#body').innerHTML=pages[view][1];
 dialog.querySelectorAll('[data-sku]').forEach(img=>img.src=$('.lineup').children[img.dataset.sku].querySelector('img').src);
 if(!dialog.open)dialog.showModal();
 if(!updating)dialog.scrollTop=0;
 $('.close').focus({preventScroll:true});
}
document.addEventListener('click',event=>{
 const button=event.target.closest('button');
 if(!button)return;
 const {open,select,pick,shop,change,delta}=button.dataset;
 if(button.matches('.close')) dialog.close();
 if(open)showPanel(open);
 if(select!==undefined)selectFlavor(+select);
 if(pick!==undefined){
  selectFlavor(+pick);
  if(shop==='true')showPanel('meet');else dialog.close();
 }
 if(button.hasAttribute('data-undo')&&undoItem){
   const {key,pack,index}=undoItem;
   if(pack){
     if(packs.has(key))packs.get(key).qty++;
     else packs.set(key,{...pack,qty:1});
   }else quantities[index]++;
   undoItem=null;syncCart();showPanel('cart');
 }
 if(button.dataset.case){
  const key=button.dataset.case, pack=packs.get(key);
  if(!pack)return;
  pack.qty+=Number(delta);
  if(!pack.qty){undoItem={key,pack};packs.delete(key)}
  syncCart();showPanel('cart');
  (dialog.querySelector(`[data-case="${key}"][data-delta="${delta}"]`)||dialog.querySelector("[data-undo]"))?.focus({preventScroll:true});
 }
 if(change!==undefined){
  quantities[change]=Math.max(0,quantities[change]+Number(delta));
  if(!quantities[change])undoItem={index:+change};
  syncCart();
  showPanel('cart');
  (dialog.querySelector(`[data-change="${change}"][data-delta="${delta}"]`)||dialog.querySelector("[data-undo]"))?.focus({preventScroll:true});
 }
});
// Static mist on its own transparent layer. The same seed preserves the composition.
const ctx=$('.mist').getContext('2d');
ctx.scale(2,2);
let seed=17;
const random=()=> (seed=seed*16807%2147483647)/2147483647;
for(let i=0;i<10000;i++){
 const a=random()*Math.PI*2;
 const r=1+(random()+random()+random()-1.5)*.24+.12*Math.sin(a*10);
 const x=269+Math.cos(a)*119*r+Math.sin(a)*-93*r;
 const y=275+Math.sin(a)*162*r;
 ctx.fillStyle='rgba(255,255,255,'+random()*.46+')';
 ctx.beginPath();ctx.arc(x,y,random()**3*1.35+.2,0,Math.PI*2);ctx.fill();
}
for(let i=0;i<155;i++){
 const a=random()*Math.PI*2,r=155+random()*85;
 const x=269+Math.cos(a)*r,y=275+Math.sin(a)*r;
 ctx.beginPath();ctx.arc(x,y,random()**5*5+.6,0,Math.PI*2);
 ctx.strokeStyle='rgba(255,255,255,.62)';ctx.lineWidth=.85;ctx.stroke();
}

// Optical width of the longest line, independent of the animated letter transforms.
function fitType(){
 const title=$('h1'), unit=parseFloat(getComputedStyle(document.documentElement).fontSize);
 const compact=matchMedia('(max-width:900px),(max-aspect-ratio:10/11)').matches;
 const target=compact ? title.parentElement.clientWidth*.96 : 480*unit;
 title.style.setProperty('--fit',target/title.querySelectorAll('span')[2].offsetWidth);
}
document.fonts.ready.then(fitType);
new ResizeObserver(fitType).observe($('.copy'));
window.addEventListener('resize',fitType);

// Fetch editorial plates as they approach the viewport.
const platesObserver=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
   entry.target.classList.add('media-ready');
   platesObserver.unobserve(entry.target);
 }
},{rootMargin:'850px 0px'});
for(const el of [$('#inside'),$('#burst')])platesObserver.observe(el);
