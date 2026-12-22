// Everything a shop owner needs to fill in. Empty values stay off the page:
// no price, ingredient or contact appears until it is real.
const catalog={
 currency:'EUR',locale:'en-IE',
 price:{single:null,pack:null},          // e.g. 2.5 and 26
 checkoutUrl:null,                        // e.g. 'https://shop.example.com/checkout'
 contact:null,                            // e.g. 'hello@example.com'
 social:[],                               // e.g. [['Instagram','https://instagram.com/…']]
 facts:[                                  // one entry per flavor
  {ingredients:null,nutrition:null},      // nutrition: [['Energy','85 kJ'],['Sugars','0 g']] per 100 ml
  {ingredients:null,nutrition:null},
  {ingredients:null,nutrition:null},
  {ingredients:null,nutrition:null}
 ]
};
const money=n=>new Intl.NumberFormat(catalog.locale,{style:'currency',currency:catalog.currency}).format(n);
const tasteNotes=[
 ['#8bbe01','#090a05','Fresh lime','Citrus peel','Hard fizz'],
 ['#c83702','#fff7e6','Blood orange','Grapefruit zest','Dry finish'],
 ['#270901','#fff3df','Dark cola','Roasted spice','Vanilla finish'],
 ['#f45082','#150510','Sour cherry','Tart bite','Tonic finish']
];
// Product photography, rendered from the same can as the 3D scenes.
const shots=[
 ['assets/shot-front0.webp','assets/shot-lid0.webp','assets/shot-back0.webp'],
 ['assets/shot-front1.webp','assets/shot-lid1.webp','assets/shot-back1.webp'],
 ['assets/shot-front2.webp','assets/shot-lid2.webp','assets/shot-back2.webp'],
 ['assets/shot-front3.webp','assets/shot-lid3.webp','assets/shot-back3.webp']
];
const fruit=['assets/taste0.webp','assets/taste1.webp','assets/taste2.webp','assets/taste3.webp'];
const campaign=[matchMedia('(max-width:820px) and (orientation:portrait)').matches?'assets/film2m.webp':'assets/film2.webp','assets/film0.webp','assets/film1.webp'];
