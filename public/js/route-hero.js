/* Cursor-traced route: the gold line follows the real pointer path from Warsaw. */
(() => {
 'use strict';
 const regions=[
  {country:'Germany',x:620,y:180},{country:'France',x:520,y:340},
  {country:'Austria',x:700,y:390},{country:'Lithuania',x:840,y:130},
  {country:'Czechia',x:900,y:350},{country:'Italy',x:690,y:480},
  {country:'Sweden',x:750,y:72},{country:'Netherlands',x:450,y:175},
  {country:'Spain',x:350,y:390},{country:'Latvia',x:955,y:145},
  {country:'Denmark',x:675,y:120},{country:'Belgium',x:490,y:235},
  {country:'Hungary',x:790,y:380},{country:'Türkiye',x:940,y:475},
  {country:'Poland',x:700,y:265},{country:'Switzerland',x:610,y:360},
  {country:'Slovakia',x:770,y:340},{country:'Romania',x:850,y:420},
  {country:'Norway',x:630,y:55},{country:'Portugal',x:255,y:390},
  {country:'United Kingdom',x:385,y:190},{country:'Estonia',x:900,y:85},
  {country:'Croatia',x:740,y:420},{country:'Greece',x:850,y:510}
 ];
 const origin={x:690,y:270,lat:52.2297,lon:21.0122};
 const rad=n=>n*Math.PI/180;
 const haversine=(a,b)=>{const R=6371,dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon),q=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;return Math.round(2*R*Math.asin(Math.sqrt(q)))};
 function pathFromTrail(points){
  if(points.length<2)return `M${origin.x} ${origin.y}`;
  let d=`M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for(let i=1;i<points.length-1;i++){
   const midX=(points[i].x+points[i+1].x)/2,midY=(points[i].y+points[i+1].y)/2;
   d+=` Q${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last=points[points.length-1];
  if(points.length>1){const prev=points[points.length-2];d+=` Q${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;}
  return d;
 }
 function bind(){
  const hero=document.querySelector('.hero'),svg=document.getElementById('tl-hero-routes');
  if(!hero||!svg||hero.dataset.tlRoutesBound)return;
  const route=svg.querySelector('#tl-active-route'),glow=svg.querySelector('#tl-active-glow');
  if(!route||!glow)return;
  hero.dataset.tlRoutesBound='1';
  const tip=document.createElement('div');tip.className='tl-route-tooltip';tip.setAttribute('aria-live','polite');tip.hidden=true;hero.appendChild(tip);
  let trail=[{x:origin.x,y:origin.y}],lastX=origin.x,lastY=origin.y;
  function paint(e){
   const r=hero.getBoundingClientRect(),scale=Math.max(r.width/1000,r.height/560);
   const ox=(r.width-1000*scale)/2,oy=(r.height-560*scale)/2;
   const x=Math.max(0,Math.min(1000,(e.clientX-r.left-ox)/scale));
   const y=Math.max(0,Math.min(560,(e.clientY-r.top-oy)/scale));
   if(Math.hypot(x-lastX,y-lastY)>1.2){
    trail.push({x,y});lastX=x;lastY=y;
    const d=pathFromTrail(trail);route.setAttribute('d',d);glow.setAttribute('d',d);
   }
   const nearest=regions.reduce((a,b)=>Math.hypot(b.x-x,b.y-y)<Math.hypot(a.x-x,a.y-y)?b:a,regions[0]);
   const lat=72-y/560*42,lon=-20+x/1000*62;
   tip.innerHTML='<strong>'+nearest.country+'</strong><span>'+haversine(origin,{lat,lon}).toLocaleString('en-GB')+' km from Warsaw</span>';
   tip.hidden=false;
   tip.style.left=Math.max(18,Math.min(r.width-220,e.clientX-r.left+18))+'px';
   tip.style.top=Math.max(18,Math.min(r.height-72,e.clientY-r.top+18))+'px';
  }
  function move(e){
   const events=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():[e];
   events.forEach(paint);
  }
  hero.addEventListener('pointermove',move,{passive:true});
  hero.addEventListener('pointerleave',()=>{tip.hidden=true;trail=[{x:origin.x,y:origin.y}];lastX=origin.x;lastY=origin.y;route.setAttribute('d','');glow.setAttribute('d','');},{passive:true});
  if(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches){
   hero.addEventListener('touchstart',e=>{const t=e.touches&&e.touches[0];if(t)paint(t)},{passive:true});
   hero.addEventListener('touchmove',e=>{const t=e.touches&&e.touches[0];if(t)paint(t)},{passive:true});
   hero.addEventListener('touchend',()=>{tip.hidden=true;},{passive:true});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);else bind();
 new MutationObserver(bind).observe(document.documentElement,{childList:true,subtree:true});
})();