const $ = selector => document.querySelector(selector);
const flavors = [
 ['ACID LIME','#daf525','Sharp lime, a bright citrus peel finish and a hard fizz.'],
 ['BITTER CITRUS','#ffad49','Bitter orange and grapefruit zest with a dry finish.'],
 ['CARBON BLACK','#b4b2ff','Dark cola, roasted spice and a hint of vanilla.'],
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
 document.querySelectorAll('.count').forEach(el=>el.textContent=number(count));
 document.querySelectorAll('[data-open="cart"]').forEach(el=>el.classList.toggle('loaded',count>0));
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
function totals(){
 const {single,pack}=catalog.price,singles=quantities.reduce((a,b)=>a+b,0),cases=[...packs.values()].reduce((a,p)=>a+p.qty,0);
 // A partial price list would give a wrong total, so show one only when it is complete.
 return (singles&&single==null)||(cases&&pack==null)||!(singles+cases)?null:singles*(single||0)+cases*(pack||0);
}
function cartContents(){
 const pair=(attr,label)=>`<div class="qty"><button aria-label="Remove one ${label}" ${attr} data-delta="-1">−</button><button aria-label="Add one ${label}" ${attr} data-delta="1">+</button></div>`;
 const cost=(n,unit)=>unit==null?'':`<b class="cost">${money(n*unit)}</b>`;
 const lines=quantities.map((n,i)=>n?`<div class="line item"><img alt="" style="--sw:${flavors[i][1]}" src="${shots[i][0]}"><span>${flavors[i][0]} × ${n}<small>SINGLE / 330 ML</small>${cost(n,catalog.price.single)}</span>${pair('data-change="'+i+'"',flavors[i][0])}</div>`:'').join('');
 const cases=[...packs].map(([key,{counts,qty}],index)=>{
   const mix=counts.map((n,i)=>n?n+' '+flavors[i][0]:'').filter(Boolean).join(' · ');
   const stack=counts.map((n,i)=>n?`<img alt="" src="${shots[i][0]}">`:'').join('');
   return `<div class="line item"><i class="stack">${stack}</i><span>12-PACK × ${qty}<span class="mixstrip">${mixStrip(counts)}</span><small>${mix}</small>${cost(qty,catalog.price.pack)}</span>${pair('data-case="'+key+'"','pack '+(index+1))}</div>`;
 }).join('');
 const undo=undoItem?'<button class="restore" data-undo>Item removed · Undo ↶</button>':'';
 const full=cases+lines,sum=totals();
 const empty='<p class="void">Nothing in here yet. Start with a can, or fill a box of twelve.</p><div class="tiles small">'+flavors.map(([name,color],i)=>`<button data-change="${i}" data-delta="1" style="--sw:${color}" aria-label="Add ${name}"><img alt="" src="${shots[i][0]}"><b>${name}</b><span>ADD +</span></button>`).join('')+'</div>';
 return '<div class="lines">'+(full||empty)+undo+'</div>'+
   '<div class="till"><div class="subtotal" role="status">'+(sum==null?'TOTAL CANS':'SUBTOTAL')+' <b>'+(sum==null?$('.count').textContent:money(sum))+'</b></div>'+
   (full?'<button class="buy go" data-checkout>CHECKOUT <span>→</span></button>':'')+
   '<button class="buy" data-go="pack">BUILD A PACK <span>→</span></button><button class="line" data-open="shop">SHOP SINGLE CANS <span></span>→</button><p class="fine" role="status">'+(saved?'Saved in this browser':'Session only')+(catalog.checkoutUrl?'':' · Demo cart, no payments or orders.')+'</p></div>';
}
let wanted=1;
function productPage(){
 const [name,color,text]=flavors[active],[front,lid,back]=shots[active],{ingredients,nutrition}=catalog.facts[active];
 const single=catalog.price.single;
 const rows=[['Format','330 ml can'],['Fizz','Extra carbonated'],['Serve','Ice cold']];
 return `<div class="stand" style="--sw:${color}"><b class="ghost" aria-hidden="true">${number(active+1)}</b><img class="shot" src="${front}" alt="POP! Fizz ${name}, front of the can">
  <div class="views" role="group" aria-label="Views">${[[front,'Front'],[lid,'Lid'],[back,'Back label']].map(([src,label],i)=>`<button data-view="${i}" aria-label="${label}" aria-pressed="${!i}"><img alt="" src="${src}"></button>`).join('')}</div></div>
 <div class="info"><p class="lead">${text}</p>
  <ul class="palate">${tasteNotes[active].slice(2).map(n=>`<li>${n}</li>`).join('')}</ul>
  <div class="swap" role="group" aria-label="Flavor">${flavors.map(([n,c],i)=>`<button data-swap="${i}" style="--sw:${i===2?'#1c1b24':c}" aria-label="${n}" aria-pressed="${i===active}"></button>`).join('')}<span>${name}</span></div>
  ${single==null?'':`<b class="tagprice">${money(single)}</b>`}
  <div class="order"><div class="count-step"><button data-pick-qty="-1" aria-label="Fewer cans">−</button><output aria-live="polite">${wanted}</output><button data-pick-qty="1" aria-label="More cans">+</button></div>
  <button class="buy" data-change="${active}" data-delta="${wanted}">ADD TO CART <span>+</span></button></div>
  <button class="line alt" data-go="pack">Mix it into a 12-pack <span></span>→</button>
  <img class="juice" alt="" src="${fruit[active]}">
  <dl>${rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}${ingredients?`<div class="wide"><dt>Ingredients</dt><dd>${ingredients}</dd></div>`:''}${nutrition?nutrition.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''):''}</dl></div>`;
}
dialog.addEventListener('close',()=>undoItem=null);
function showPanel(view){
 const [name] = flavors[active];
 const tiles=shop=>'<div class="tiles">'+flavors.map(([label,color,note],i)=>`<button data-pick="${i}" data-shop="${shop}" style="--sw:${color}" ${i===active&&!shop?'aria-current="true"':''}><img alt="" src="${shots[i][0]}"><b>${label}</b><small>${note}</small><span>${shop?'VIEW CAN →':i===active?'SELECTED ●':'SELECT →'}</span></button>`).join('')+'</div>';
 if(view!=='meet'||dialog.dataset.page!=='meet'||!dialog.open)wanted=1;
 const pages = {
  menu:['MENU',[['data-open="flavors"','Flavors'],['data-go="inside"','What’s inside'],['data-go="archive"','Archive'],['data-go="burst"','Street series'],['data-go="pack"','Build a pack'],['data-open="about"','About']].map(([attr,label],i)=>`<button class="line" ${attr}><small>${number(i+1)}</small>${label}<span></span>→</button>`).join('')+'<button class="buy" data-open="cart">CART <span>'+$('.count').textContent+'</span></button>'],
  meet:[name,view==='meet'?productPage():''],
  about:['BUILT AROUND ONE SECOND','<div class="spread"><img alt="" src="'+shots[active][1]+'" style="--sw:'+flavors[active][1]+'"><div><p class="lead">The one when the tab gives, the pressure drops and everything rushes out.</p><p>Four flavors, one oversized wordmark and as much fizz as we can draw. POP! Fizz is a fictional soda brand and an independent design project: nothing here is brewed, canned or sold.</p><button class="buy" data-go="pack">BUILD A PACK <span>→</span></button><button class="line" data-open="bubble">How the fizz works <span></span>→</button></div></div>'],
  archive:['BATCH 01',tiles(true)],
  bubble:['INSIDE THE FIZZ','<div class="spread"><img alt="" src="'+fruit[active]+'"><div><p class="lead">Pressure keeps carbon dioxide dissolved in the drink.</p><p>Open the can and the pressure drops. Gas escapes in bubbles, forming first at tiny imperfections on the surface.</p><button class="buy" data-open="flavors">EXPLORE FLAVORS <span>→</span></button></div></div>'],
  cart:['CART',view==='cart'?cartContents():''],
  shop:['SINGLE CANS',view==='shop'?tiles(true):''],
  flavors:['PICK A FLAVOR',view==='flavors'?tiles(false):'']
 };
 const updating=dialog.open&&dialog.dataset.page===view;
 dialog.dataset.page=view;
 $('#heading').textContent=pages[view][0];
 $('#body').innerHTML=pages[view][1];
 if(!dialog.open)dialog.showModal();
 if(!updating)dialog.scrollTop=0;
 if(!updating||!dialog.contains(document.activeElement))$('.close').focus({preventScroll:true});
}
document.addEventListener('click',event=>{
 const button=event.target.closest('button');
 if(!button)return;
 const {open,select,pick,shop,change,delta}=button.dataset;
 if(button.matches('.close')) dialog.close();
 if(open)showPanel(open);
 if(select!==undefined)selectFlavor(+select);
 const {view,swap,pickQty}=button.dataset;
 if(view!==undefined){
   const shot=dialog.querySelector('.shot');shot.src=shots[active][view];shot.classList.toggle('macro',view==='1');
   shot.alt='POP! Fizz '+flavors[active][0]+', '+button.getAttribute('aria-label').toLowerCase();
   button.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===button));
 }
 if(swap!==undefined){selectFlavor(+swap);showPanel('meet');dialog.querySelector('[data-swap="'+swap+'"]').focus({preventScroll:true})}
 if(pickQty){wanted=Math.min(24,Math.max(1,wanted+Number(pickQty)));dialog.querySelector('.order output').textContent=wanted;dialog.querySelector('.order .buy').dataset.delta=wanted}
 if(button.hasAttribute('data-checkout')){
   if(catalog.checkoutUrl)location.href=catalog.checkoutUrl;
   else dialog.querySelector('.fine').textContent='This is where the real checkout connects. The demo takes no payments or orders.';
 }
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
// Tight tracking also pulls in the space after the last glyph. Add it back so
// fitted headlines end on the margin instead of past it.
function inkWidth(el){return el.offsetWidth-Math.min(0,parseFloat(getComputedStyle(el).letterSpacing)||0)}
function fitType(){
 const title=$('h1'), unit=parseFloat(getComputedStyle(document.documentElement).fontSize);
 const compact=matchMedia('(max-width:900px),(max-aspect-ratio:10/11)').matches;
 const target=compact ? title.parentElement.clientWidth*.96 : 480*unit;
 title.style.setProperty('--fit',target/inkWidth(title.querySelectorAll('span')[2]));
}
document.fonts.ready.then(fitType);
new ResizeObserver(fitType).observe($('.copy'));
window.addEventListener('resize',fitType);

// Fetch editorial plates as they approach the viewport.
const platesObserver=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
   entry.target.classList.add('media-ready');dispatchEvent(new Event('plate'));
   platesObserver.unobserve(entry.target);
 }
},{rootMargin:'850px 0px'});
for(const el of [$('#inside'),$('#burst')])platesObserver.observe(el);
