// Persistent shop bar for the chapters after the pinned scenes, plus optional contact details.
(()=>{
 const dock=$('.dock'),track=$('.track'),items=[...dock.querySelectorAll('nav [data-go]')];
 const sections=items.map(b=>document.getElementById(b.dataset.go));
 let shown=false;
 function update(){
   const show=track.getBoundingClientRect().bottom<dock.offsetHeight+2;
   if(show!==shown){shown=show;dock.inert=!show;dock.classList.toggle('on',show)}
   if(!show)return;
   let here=-1;sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.45)here=i});
   if(document.getElementById('pack').getBoundingClientRect().top<innerHeight*.45)here=-1;
   items.forEach((b,i)=>i===here?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
 }
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();
 const links=[...(catalog.contact?[[catalog.contact,'mailto:'+catalog.contact]]:[]),...catalog.social];
 if(links.length){
   const box=$('.links');box.hidden=false;
   for(const [label,href] of links){const a=document.createElement('a');a.href=href;a.textContent=label;a.rel='noopener';box.append(a)}
 }
})();
