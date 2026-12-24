/* Full-bleed hero route interaction. The hero section is the active canvas; no boxed map. */
(() => {
 'use strict';
 const destinations=[
  {name:'Berlin',country:'Germany',x:620,y:205},{name:'Paris',country:'France',x:520,y:340},
  {name:'Vienna',country:'Austria',x:700,y:390},{name:'Vilnius',country:'Lithuania',x:840,y:130},
  {name:'Prague',country:'Czech Republic',x:900,y:350},{name:'Milan',country:'Italy',x:600,y:470},
  {name:'Stockholm',country:'Sweden',x:750,y:72},{name:'Amsterdam',country:'Netherlands',x:450,y:175},
  {name:'Madrid',country:'Spain',x:350,y:370},{name:'Rome',country:'Italy',x:780,y:495},
  {name:'Riga',country:'Latvia',x:955,y:145},{name:'Copenhagen',country:'Denmark',x:675,y:120},
  {name:'Brussels',country:'Belgium',x:490,y:235},{name:'Budapest',country:'Hungary',x:790,y:380},
  {name:'Istanbul',country:'Türkiye',x:940,y:475},{name:'Hamburg',country:'Germany',x:620,y:155}
 ];
 const origin={x:690,y:270};
 const curve=(a,b)=>{const mx=(a.x+b.x)/2,my=(a.y+b.y)/2- Math.min(68,Math.max(24,Math.abs(b.x-a.x)*.11));return `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`};
 function bind(){
  const hero=document.querySelector('.hero'),svg=document.getElementById('tl-hero-routes');
  if(!hero||!svg||hero.dataset.tlRoutesBound)return;
  hero.dataset.tlRoutesBound='1';
  const route=svg.querySelector('#tl-active-route'),glow=svg.querySelector('#tl-active-glow'),dot=svg.querySelector('#tl-destination-dot');
  const title=svg.querySelector('#tl-live-city'),hint=svg.querySelector('#tl-live-hint');
  let current='Berlin';
  function move(e){
   const r=hero.getBoundingClientRect();
   const x=Math.max(0,Math.min(1000,(e.clientX-r.left)/r.width*1000));
   const y=Math.max(0,Math.min(560,(e.clientY-r.top)/r.height*560));
   let nearest=destinations[0],distance=Infinity;
   for(const city of destinations){const d=Math.hypot((city.x-x)*r.width/1000,(city.y-y)*r.height/560);if(d<distance){distance=d;nearest=city}}
   if(nearest.name===current)return;current=nearest.name;
   const d=curve(origin,nearest);
   route.setAttribute('d',d);glow.setAttribute('d',d);dot.setAttribute('cx',nearest.x);dot.setAttribute('cy',nearest.y);
   title.textContent=nearest.name.toUpperCase()+' · '+nearest.country.toUpperCase();
   hint.textContent='WARSAW  /  '+nearest.name.toUpperCase()+'  ·  EUROPEAN TRADE NETWORK';
  }
  hero.addEventListener('pointermove',move,{passive:true});
  hero.addEventListener('pointerleave',()=>{current='';title.textContent='EUROPEAN TRADE NETWORK';hint.textContent='MOVE THROUGH THE HERO TO EXPLORE ROUTES';},{passive:true});
  hero.addEventListener('pointerenter',e=>move(e),{passive:true});
  if(matchMedia('(pointer: coarse)').matches){
   hero.addEventListener('touchstart',e=>{const t=e.touches&&e.touches[0];if(t)move(t)},{passive:true});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);else bind();
 new MutationObserver(bind).observe(document.documentElement,{childList:true,subtree:true});
})();
