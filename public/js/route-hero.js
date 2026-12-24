/* Freeform cursor-led route: no waypoint markers or preset city snapping. */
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
 function seeded(x,y){let s=(Math.floor(x)*73856093^Math.floor(y)*19349663)>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
 function freeformPath(end){
  const rand=seeded(end.x,end.y),dx=end.x-origin.x,dy=end.y-origin.y,len=Math.hypot(dx,dy)||1;
  const px=-dy/len,py=dx/len,segments=7;let d=`M${origin.x} ${origin.y}`;
  for(let i=1;i<=segments;i++){
   const t=i/segments,prev=(i-1)/segments,mid=(prev+t)/2;
   const amp=(i===segments?0:Math.min(58,len*.16)*(0.35+rand()*.95));
   const along=origin.x+dx*mid,across=origin.y+dy*mid,wiggle=(rand()-.5)*2*amp;
   const cx=along+px*wiggle,cy=across+py*wiggle;
   const ex=origin.x+dx*t,ey=origin.y+dy*t;
   d+=` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  }
  return d;
 }
 function bind(){
  const hero=document.querySelector('.hero'),svg=document.getElementById('tl-hero-routes');
  if(!hero||!svg||hero.dataset.tlRoutesBound)return;
  const route=svg.querySelector('#tl-active-route'),glow=svg.querySelector('#tl-active-glow');
  if(!route||!glow)return;
  hero.dataset.tlRoutesBound='1';
  const tip=document.createElement('div');tip.className='tl-route-tooltip';tip.setAttribute('aria-live','polite');tip.hidden=true;hero.appendChild(tip);
  let lastX=-1,lastY=-1,frame=0,pending=null;
  function move(e){
   const r=hero.getBoundingClientRect(),scale=Math.max(r.width/1000,r.height/560);
   const ox=(r.width-1000*scale)/2,oy=(r.height-560*scale)/2;
   const x=Math.max(0,Math.min(1000,(e.clientX-r.left-ox)/scale));
   const y=Math.max(0,Math.min(560,(e.clientY-r.top-oy)/scale));
   if(Math.hypot(x-lastX,y-lastY)>2){
    lastX=x;lastY=y;
    const d=freeformPath({x,y});route.setAttribute('d',d);glow.setAttribute('d',d);
   }
   const nearest=regions.reduce((a,b)=>Math.hypot(b.x-x,b.y-y)<Math.hypot(a.x-x,a.y-y)?b:a,regions[0]);
   const lat=72-y/560*42,lon=-20+x/1000*62;
   const km=haversine(origin,{lat,lon});
   tip.innerHTML='<strong>'+nearest.country+'</strong><span>'+km.toLocaleString('en-GB')+' km from Warsaw</span>';
   tip.hidden=false;
   const left=Math.max(18,Math.min(r.width-220,e.clientX-r.left+18));
   const top=Math.max(18,Math.min(r.height-72,e.clientY-r.top+18));
   tip.style.left=left+'px';tip.style.top=top+'px';
  }
  hero.addEventListener('pointermove',move,{passive:true});
  hero.addEventListener('pointerleave',()=>{tip.hidden=true;lastX=-1;lastY=-1;},{passive:true});
  if(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches){
   hero.addEventListener('touchstart',e=>{const t=e.touches&&e.touches[0];if(t)move(t)},{passive:true});
   hero.addEventListener('touchend',()=>{tip.hidden=true;},{passive:true});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);else bind();
 new MutationObserver(bind).observe(document.documentElement,{childList:true,subtree:true});
})();