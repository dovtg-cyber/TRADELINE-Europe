/* Interactive Warsaw-centred route field. Does not replace or alter CRM logic. */
(() => {
 'use strict';
 const countries={
  Warsaw:'POLAND',Berlin:'GERMANY',Hamburg:'GERMANY',Prague:'CZECH REPUBLIC',Vienna:'AUSTRIA',
  Paris:'FRANCE',Amsterdam:'NETHERLANDS',Rotterdam:'NETHERLANDS',Brussels:'BELGIUM',
  Milan:'ITALY',Rome:'ITALY',Budapest:'HUNGARY',Vilnius:'LITHUANIA',Riga:'LATVIA',
  Stockholm:'SWEDEN',Copenhagen:'DENMARK',Istanbul:'TÜRKIYE',Madrid:'SPAIN',Frankfurt:'GERMANY'
 };
 const cities=['Berlin','Hamburg','Prague','Vienna','Paris','Amsterdam','Rotterdam','Brussels','Milan','Rome','Budapest','Vilnius','Riga','Stockholm','Copenhagen','Istanbul','Madrid','Frankfurt'];
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function p(name){if(typeof window.P==='function')return window.P(name);return null}
 function path(a,b){const dx=b[0]-a[0],dy=b[1]-a[1],lift=Math.min(65,Math.max(22,Math.abs(dx)*.12));return `M${a[0].toFixed(1)},${a[1].toFixed(1)} Q${((a[0]+b[0])/2).toFixed(1)},${(Math.min(a[1],b[1])-lift).toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)}`}
 window.heroArt=function(){
  const hub=p('Warsaw');if(!hub)return '';
  const routes=['Berlin','Paris','Prague','Vienna','Amsterdam','Milan','Vilnius'];
  const grid=Array.from({length:7},(_,i)=>`<path class="tl-gridline" d="M${i*116},0 V400"/>`).join('')+Array.from({length:5},(_,i)=>`<path class="tl-gridline" d="M0,${i*100} H700"/>`).join('');
  const base=routes.map(c=>{const q=p(c);return q?`<path class="tl-route-glow" d="${path(hub,q)}"/><path class="tl-route-base" d="${path(hub,q)}"/><circle class="tl-city-dot" cx="${q[0]}" cy="${q[1]}" r="3.3"/>`:''}).join('');
  const labels=routes.map(c=>{const q=p(c);return q?`<text class="tl-city-label" x="${q[0]+7}" y="${q[1]-6}">${esc(c)}</text>`:''}).join('');
  return `<svg class="hart tl-live-map" viewBox="0 0 700 400" role="img" aria-label="Interactive trade routes from Warsaw across Europe">
   <rect class="tl-map-backdrop" x="1" y="1" width="698" height="398" rx="22"/>${grid}${base}${labels}
   <path id="tl-active-route" class="tl-active-route" d="${path(hub,p('Berlin'))}" opacity=".95"/>
   <circle class="tl-map-pulse" cx="${hub[0]}" cy="${hub[1]}" r="10"/><circle class="tl-hub-halo" cx="${hub[0]}" cy="${hub[1]}" r="12"/><circle class="tl-hub-dot" cx="${hub[0]}" cy="${hub[1]}" r="5"/>
   <text class="tl-live-label" x="${hub[0]+13}" y="${hub[1]-9}">WARSAW</text>
   <text id="tl-live-city" class="tl-live-label" x="28" y="34">BERLIN · GERMANY</text>
   <text id="tl-live-hint" class="tl-live-sub" x="28" y="51">MOVE CURSOR TO EXPLORE ROUTES</text>
   <circle id="tl-cursor-dot" class="tl-moving-dot" cx="${p('Berlin')[0]}" cy="${p('Berlin')[1]}" r="3.5"/>
   <text x="672" y="378" text-anchor="end" class="tl-live-sub">EUROPEAN NETWORK · TRADE ROUTES</text>
  </svg>`;
 };
 function bind(){
  const svg=document.querySelector('svg.tl-live-map');if(!svg||svg.dataset.tlBound)return;svg.dataset.tlBound='1';
  const hub=p('Warsaw'),line=svg.querySelector('#tl-active-route'),cityText=svg.querySelector('#tl-live-city'),hint=svg.querySelector('#tl-live-hint'),dot=svg.querySelector('#tl-cursor-dot');
  const list=cities.map(name=>({name,point:p(name)})).filter(x=>x.point);
  const move=e=>{
   const rect=svg.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*700,y=(e.clientY-rect.top)/rect.height*400;
   let nearest=null,best=Infinity;
   for(const c of list){const d=Math.hypot((c.point[0]-x)*rect.width/700,(c.point[1]-y)*rect.height/400);if(d<best){best=d;nearest=c}}
   if(!nearest)return;
   line.setAttribute('d',path(hub,nearest.point));dot.setAttribute('cx',nearest.point[0]);dot.setAttribute('cy',nearest.point[1]);
   cityText.textContent=nearest.name.toUpperCase()+' · '+(countries[nearest.name]||'EUROPE');
   hint.textContent='WARSAW  →  '+nearest.name.toUpperCase()+'  ·  '+(countries[nearest.name]||'EUROPE');
  };
  svg.addEventListener('pointermove',move,{passive:true});
  svg.addEventListener('pointerdown',move,{passive:true});
  svg.addEventListener('pointerleave',()=>{hint.textContent='MOVE CURSOR TO EXPLORE ROUTES';},{passive:true});
 }
 const observer=new MutationObserver(bind);observer.observe(document.documentElement,{childList:true,subtree:true});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);else bind();
})();
