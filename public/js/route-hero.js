/* Silk-like cursor trail: softened pointer motion and a Catmull-Rom curve from Warsaw. */
(() => {
 'use strict';
 const regions=[
  {country:'Germany',x:620,y:180},{country:'France',x:520,y:340},{country:'Austria',x:700,y:390},
  {country:'Lithuania',x:840,y:130},{country:'Czechia',x:900,y:350},{country:'Italy',x:690,y:480},
  {country:'Sweden',x:750,y:72},{country:'Netherlands',x:450,y:175},{country:'Spain',x:350,y:390},
  {country:'Latvia',x:955,y:145},{country:'Denmark',x:675,y:120},{country:'Belgium',x:490,y:235},
  {country:'Hungary',x:790,y:380},{country:'Türkiye',x:940,y:475},{country:'Poland',x:700,y:265},
  {country:'Switzerland',x:610,y:360},{country:'Slovakia',x:770,y:340},{country:'Romania',x:850,y:420},
  {country:'Norway',x:630,y:55},{country:'Portugal',x:255,y:390},{country:'United Kingdom',x:385,y:190},
  {country:'Estonia',x:900,y:85},{country:'Croatia',x:740,y:420},{country:'Greece',x:850,y:510}
 ];
 const origin={x:690,y:270,lat:52.2297,lon:21.0122};
 const rad=n=>n*Math.PI/180;
 const haversine=(a,b)=>{const R=6371,dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon),q=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;return Math.round(2*R*Math.asin(Math.sqrt(q)))};
 function smoothPath(points){
  if(points.length<2)return '';
  let d=`M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for(let i=0;i<points.length-1;i++){
   const p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(points.length-1,i+2)];
   const c1x=p1.x+(p2.x-p0.x)/6,c1y=p1.y+(p2.y-p0.y)/6;
   const c2x=p2.x-(p3.x-p1.x)/6,c2y=p2.y-(p3.y-p1.y)/6;
   d+=` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
 }
 function bind(){
  const hero=document.querySelector('.hero'),svg=document.getElementById('tl-hero-routes');
  if(!hero||!svg||hero.dataset.tlRoutesBound)return;
  const route=svg.querySelector('#tl-active-route'),glow=svg.querySelector('#tl-active-glow');
  if(!route||!glow)return;
  hero.dataset.tlRoutesBound='1';
  addCapitals();
  addCountryRays();
  const tip=document.createElement('div');tip.className='tl-route-tooltip';tip.setAttribute('aria-live','polite');tip.hidden=true;hero.appendChild(tip);
  let trail=[{x:origin.x,y:origin.y}],target=null,current=null,raf=0,active=false,lastSample=0;
  function toMap(e){
   const r=hero.getBoundingClientRect(),scale=Math.max(r.width/1000,r.height/560);
   const ox=(r.width-1000*scale)/2,oy=(r.height-560*scale)/2;
   return {x:Math.max(0,Math.min(1000,(e.clientX-r.left-ox)/scale)),y:Math.max(0,Math.min(560,(e.clientY-r.top-oy)/scale)),clientX:e.clientX,clientY:e.clientY,rect:r};
  }
  function mapPoint(x,y){return {lat:72-y/560*42,lon:-20+x/1000*62};}
  function segmentKm(a,b){
   const A=mapPoint(a.x,a.y),B=mapPoint(b.x,b.y),dLat=rad(B.lat-A.lat),dLon=rad(B.lon-A.lon);
   const q=Math.sin(dLat/2)**2+Math.cos(rad(A.lat))*Math.cos(rad(B.lat))*Math.sin(dLon/2)**2;
   return 6371*2*Math.asin(Math.sqrt(q));
  }
  function showInfo(p){
   let trailKm=0;
   for(let i=1;i<trail.length;i++)trailKm+=segmentKm(trail[i-1],trail[i]);
   tip.textContent=trailKm.toFixed(1)+' km';
   tip.hidden=false;
   tip.style.left=Math.max(18,Math.min(p.rect.width-110,p.clientX-p.rect.left+16))+'px';
   tip.style.top=Math.max(18,Math.min(p.rect.height-42,p.clientY-p.rect.top+16))+'px';
  }
  function addCountryRays(){
   if(svg.querySelector('.tl-country-rays'))return;
   const ns='http://www.w3.org/2000/svg',g=document.createElementNS(ns,'g');
   g.setAttribute('class','tl-country-rays');
   // Quiet, abstract international directions radiating from Warsaw.
   const rays=[
    'M 690 270 C 650 220 610 155 565 82',
    'M 690 270 C 625 250 535 220 430 170',
    'M 690 270 C 610 285 510 310 390 350',
    'M 690 270 C 640 330 585 405 520 500',
    'M 690 270 C 700 205 710 125 735 38',
    'M 690 270 C 755 220 830 165 930 105',
    'M 690 270 C 770 270 875 270 990 265',
    'M 690 270 C 755 320 845 375 955 445',
    'M 690 270 C 700 355 720 445 760 545',
    'M 690 270 C 620 195 555 125 475 48',
    'M 690 270 C 570 255 450 250 315 245',
    'M 690 270 C 640 365 590 450 555 555'
   ];
   rays.forEach(d=>{
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d',d);
    path.setAttribute('class','tl-country-ray');
    g.appendChild(path);
   });
   svg.insertBefore(g,route);
  }
  function addCapitals(){
   if(svg.querySelector('.tl-capitals'))return;
   const ns='http://www.w3.org/2000/svg',g=document.createElementNS(ns,'g');
   g.setAttribute('class','tl-capitals');
   const cities=[['BERLIN',625,218],['PRAGUE',700,306],['VIENNA',715,350],['PARIS',515,300],['AMSTERDAM',555,230]];
   cities.forEach(([name,x,y])=>{
    const dot=document.createElementNS(ns,'circle');dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r','2.7');dot.setAttribute('class','tl-capital-dot');g.appendChild(dot);
    const label=document.createElementNS(ns,'text');label.setAttribute('x',x+7);label.setAttribute('y',y-6);label.setAttribute('class','tl-capital-label');label.textContent=name;g.appendChild(label);
   });
   svg.insertBefore(g,route);
  }
  function draw(){
   raf=0;if(!active||!target||!current)return;
   // A little inertia makes the line glide after the pointer instead of snapping.
   current.x+=(target.x-current.x)*.052;
   current.y+=(target.y-current.y)*.052;
   if(Math.hypot(current.x-(trail[trail.length-1]?.x??origin.x),current.y-(trail[trail.length-1]?.y??origin.y))>1.05){
    trail.push({x:current.x,y:current.y});
    if(trail.length>220)trail.splice(1,trail.length-220);
    const d=smoothPath(trail);route.setAttribute('d',d);glow.setAttribute('d',d);
   }
   showInfo({...current,clientX:target.clientX,clientY:target.clientY,rect:target.rect});
   if(Math.hypot(target.x-current.x,target.y-current.y)>.12)raf=requestAnimationFrame(draw);
  }
  function move(e){
   if(e.target&&e.target.closest&&e.target.closest('#chat')){reset();return;}
   const events=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():[e];
   for(const event of events){target=toMap(event);if(!current)current={x:target.x,y:target.y};}
   active=true;if(!raf)raf=requestAnimationFrame(draw);
  }
  function reset(){
   active=false;target=null;current=null;trail=[{x:origin.x,y:origin.y}];tip.hidden=true;
   route.setAttribute('d','');glow.setAttribute('d','');
   if(raf)cancelAnimationFrame(raf);raf=0;
  }
  const chat=hero.querySelector('#chat');
  if(chat){
   chat.addEventListener('pointerenter',()=>{hero.classList.add('tl-chat-active');reset();},{passive:true});
   chat.addEventListener('pointerleave',()=>hero.classList.remove('tl-chat-active'),{passive:true});
   chat.addEventListener('focusin',()=>{hero.classList.add('tl-chat-active');reset();});
   chat.addEventListener('focusout',e=>{if(!chat.contains(e.relatedTarget))hero.classList.remove('tl-chat-active');});
  }
  hero.addEventListener('pointermove',move,{passive:true});
  hero.addEventListener('pointerleave',reset,{passive:true});
  if(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches){
   hero.addEventListener('touchstart',e=>{const t=e.touches&&e.touches[0];if(t)move(t)},{passive:true});
   hero.addEventListener('touchmove',e=>{const t=e.touches&&e.touches[0];if(t)move(t)},{passive:true});
   hero.addEventListener('touchend',reset,{passive:true});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);else bind();
 new MutationObserver(bind).observe(document.documentElement,{childList:true,subtree:true});
})();