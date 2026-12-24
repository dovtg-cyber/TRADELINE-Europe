/* Clean, cursor-led route interaction for the full-bleed hero. */
(() => {
 'use strict';
 const destinations=[
  {name:'Berlin',country:'Germany',x:620,y:205,lat:52.52,lon:13.405},
  {name:'Paris',country:'France',x:520,y:340,lat:48.857,lon:2.352},
  {name:'Vienna',country:'Austria',x:700,y:390,lat:48.208,lon:16.373},
  {name:'Vilnius',country:'Lithuania',x:840,y:130,lat:54.687,lon:25.279},
  {name:'Prague',country:'Czechia',x:900,y:350,lat:50.075,lon:14.438},
  {name:'Milan',country:'Italy',x:600,y:470,lat:45.464,lon:9.19},
  {name:'Stockholm',country:'Sweden',x:750,y:72,lat:59.329,lon:18.069},
  {name:'Amsterdam',country:'Netherlands',x:450,y:175,lat:52.368,lon:4.904},
  {name:'Madrid',country:'Spain',x:350,y:370,lat:40.416,lon:-3.704},
  {name:'Rome',country:'Italy',x:780,y:495,lat:41.903,lon:12.496},
  {name:'Riga',country:'Latvia',x:955,y:145,lat:56.949,lon:24.105},
  {name:'Copenhagen',country:'Denmark',x:675,y:120,lat:55.676,lon:12.568},
  {name:'Brussels',country:'Belgium',x:490,y:235,lat:50.85,lon:4.352},
  {name:'Budapest',country:'Hungary',x:790,y:380,lat:47.498,lon:19.04},
  {name:'Istanbul',country:'Türkiye',x:940,y:475,lat:41.008,lon:28.978},
  {name:'Hamburg',country:'Germany',x:620,y:155,lat:53.551,lon:9.993}
 ];
 const origin={x:690,y:270,lat:52.2297,lon:21.0122};
 const distance=(a,b)=>{const rad=n=>n*Math.PI/180,R=6371,dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon),q=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;return Math.round(2*R*Math.asin(Math.sqrt(q)))};
 const curve=(a,b)=>{const mx=(a.x+b.x)/2,my=(a.y+b.y)/2-Math.min(68,Math.max(24,Math.abs(b.x-a.x)*.11));return `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`};
 function bind(){
  const hero=document.querySelector('.hero'),svg=document.getElementById('tl-hero-routes');
  if(!hero||!svg||hero.dataset.tlRoutesBound)return;
  hero.dataset.tlRoutesBound='1';
  const route=svg.querySelector('#tl-active-route'),glow=svg.querySelector('#tl-active-glow'),dot=svg.querySelector('#tl-destination-dot');
  if(!route||!glow||!dot)return;
  const tip=document.createElement('div');
  tip.className='tl-route-tooltip';tip.setAttribute('aria-live','polite');tip.hidden=true;
  hero.appendChild(tip);
  let current='';
  function move(e){
   const r=hero.getBoundingClientRect(),scale=Math.max(r.width/1000,r.height/560);
   const ox=(r.width-1000*scale)/2,oy=(r.height-560*scale)/2;
   const x=Math.max(0,Math.min(1000,(e.clientX-r.left-ox)/scale));
   const y=Math.max(0,Math.min(560,(e.clientY-r.top-oy)/scale));
   let nearest=null,best=Infinity;
   for(const city of destinations){const d=Math.hypot(city.x-x,city.y-y);if(d<best){best=d;nearest=city}}
   if(best>205){tip.hidden=true;return}
   if(nearest.name!==current){
    current=nearest.name;const d=curve(origin,nearest);
    route.setAttribute('d',d);glow.setAttribute('d',d);
    dot.setAttribute('cx',nearest.x);dot.setAttribute('cy',nearest.y);
   }
   tip.innerHTML='<strong>'+nearest.country+'</strong><span>'+nearest.name+' · '+distance(origin,nearest).toLocaleString('en-GB')+' km from Warsaw</span>';
   tip.hidden=false;
   const tx=e.clientX-r.left,ty=e.clientY-r.top;
   const left=Math.max(18,Math.min(r.width-230,tx+18));
   const top=Math.max(18,Math.min(r.height-78,ty+18));
   tip.style.left=left+'px';tip.style.top=top+'px';
  }
  hero.addEventListener('pointermove',move,{passive:true});
  hero.addEventListener('pointerleave',()=>{tip.hidden=true;current='';},{passive:true});
  if(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches){
   hero.addEventListener('touchstart',e=>{const t=e.touches&&e.touches[0];if(t)move(t)},{passive:true});
   hero.addEventListener('touchend',()=>{tip.hidden=true;},{passive:true});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);else bind();
 new MutationObserver(bind).observe(document.documentElement,{childList:true,subtree:true});
})();