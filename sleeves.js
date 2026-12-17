// Original photo for the aluminium, four independent print separations for the body.
(() => {
  const skins=[
    ['#daf525','#12130b','#fff8e6','CITRUS / 01','<path fill="var(--paper)" d="M265 219H330L376 415L333 414L381 664L336 639L395 880H259ZM585 251L544 465L590 460L541 712L579 685L534 875H700V242Z"/>'],
    ['#ff641c','#20100c','#fff0c8','GRAPEFRUIT / 02','<g fill="var(--paper)">'+Array.from({length:14},(_,i)=>'<path d="M464 558L129 -123L330 -165Z" transform="rotate('+i*360/14+' 464 558)"/>').join('')+'</g><ellipse cx="451" cy="550" rx="136" ry="293" fill="var(--base)"/>'],
    ['#141419','#e7e6dd','#a9aeff','DARK COLA / 03','<g stroke="var(--paper)" stroke-width="3" fill="none">'+Array.from({length:19},(_,i)=>'<ellipse cx="495" cy="552" rx="'+(125+i*7)+'" ry="'+(261+i*9)+'" transform="rotate('+(i*3)+' 495 552)"/>').join('')+'</g><path fill="var(--base)" d="M342 290H579V806H342Z"/>'],
    ['#ff91bd','#280b39','#e4ff52','CHERRY / 04','<g fill="none" stroke="var(--paper)" stroke-width="21">'+Array.from({length:10},(_,i)=>'<path d="M220 '+(247+i*69)+'q39 -47 78 0t78 0t78 0t78 0t78 0t78 0"/>').join('')+'</g><rect x="337" y="288" width="238" height="524" rx="96" fill="var(--base)"/>']
  ];
  const layer=$('.sleeve');
  let seed=843;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const dew=Array.from({length:82},()=>{
    const x=285+rand()*380, y=273+rand()*557, r=.9+rand()**4*5.7;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${r.toFixed(1)})"><circle r="1" fill="url(#drop)"/><circle cx="-.3" cy="-.5" r=".2" fill="#fff" opacity=".8"/></g>`;
  }).join('');
  const barcode=Array.from({length:32},(_,i)=>'<rect x="274" y="'+(590+5*i)+'" width="33" height="'+(1+(i*7%5)%4)+'"/>').join('');
  layer.innerHTML=`
    <defs>
      <linearGradient id="foil">
        <stop stop-color="#000" stop-opacity=".42"/><stop offset=".065" stop-color="#fff" stop-opacity=".14"/>
        <stop offset=".14" stop-color="#fff" stop-opacity=".02"/><stop offset=".275" stop-color="#fff" stop-opacity=".32"/>
        <stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".57" stop-color="#050400" stop-opacity=".09"/>
        <stop offset=".74" stop-color="#000" stop-opacity=".19"/><stop offset=".87" stop-color="#fff" stop-opacity=".18"/>
        <stop offset=".95" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".45"/>
      </linearGradient>
      <radialGradient id="drop" cx=".62" cy=".8" r=".86"><stop stop-color="white" stop-opacity=".55"/><stop offset=".65" stop-color="white" stop-opacity=".04"/><stop offset="1" stop-color="black" stop-opacity=".46"/></radialGradient>
      <path id="neck" d="M307 171Q469 218 638 171C641 190 673 224 678 248L271 248Q278 222 307 171Z"/>
      <path id="wrap" d="M271 240C293 283 651 283 678 240L679 809C679 885 275 887 273 810Z"/>
      <clipPath id="cut"><use href="#wrap"/></clipPath>
      <path id="band" d="M284 223Q470 268 667 223"/>
    </defs>
    <g transform="translate(160 202) rotate(27) scale(.5) translate(-470 -508)">
      <use href="#neck" fill="#131314"/><use href="#neck" fill="url(#foil)"/>
      <text fill="var(--light)" font-family="Plex" font-size="17" letter-spacing="2"><textPath href="#band" startOffset="50%" text-anchor="middle">BUILT TO BURST  ✦  POP! FIZZ</textPath></text>
      <g clip-path="url(#cut)" fill="var(--ink-label)">
        <use href="#wrap" fill="var(--base)"/>
        <g class="pattern"></g>
        <rect x="269" y="570" width="46" height="195" fill="#f3eedc"/><g fill="#191917">${barcode}</g>
        <text transform="translate(302 552) rotate(-90)" textLength="213" lengthAdjust="spacingAndGlyphs" font-family="Plex" font-size="14">UNDER PRESSURE // 8.4 BAR</text>
        <g transform="translate(345 794) rotate(-90) scale(.568 .454)">${$('.stamp').innerHTML}</g>
        <g transform="translate(589 797) rotate(-90)">
          <rect y="-9" width="492" height="65" rx="4" fill="var(--ink-label)"/>
          <text x="15" y="39" textLength="461" lengthAdjust="spacingAndGlyphs" font-family="Anybody" font-size="48" font-weight="850" fill="var(--light)" class="sku"></text>
        </g>
        <text x="470" y="835" font-family="Plex" font-size="18" letter-spacing="1" text-anchor="middle" fill="var(--ink-label)" stroke="var(--base)" stroke-width="5" paint-order="stroke">CARBONATED SODA / 330 ML</text>
        <use href="#wrap" fill="url(#foil)"/>${dew}
      </g>
    </g>`;
  function print(){
    const [ground,ink,paper,,pattern]=skins[active];
    layer.style.setProperty('--base',ground);
    layer.style.setProperty('--paper',paper);
    layer.style.setProperty('--ink-label',ink);
    layer.style.setProperty('--light',ground);
    layer.querySelector('.pattern').innerHTML=pattern;
    layer.querySelector('.sku').textContent=number(active+1)+' / '+flavors[active][0];
    layer.querySelector('textPath').setAttribute('fill',active===2?paper:ground);
  }
  print();rail.addEventListener('flavor',print);
})();
