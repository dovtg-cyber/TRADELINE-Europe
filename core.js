const $=s=>document.querySelector(s),V=i=>{const e=document.getElementById(i);return e?e.value.trim():''};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rid=()=>Math.random().toString(36).slice(2,8);
const dt=t=>new Date(t).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'});
const dd=s=>new Date(s+'T00:00');
const eur=(n,c)=>(c==='USD'?'$':'€')+Number(n).toLocaleString('en-GB');
const C=(...a)=>a.map(x=>{const[k,l,t]=x.split(':');return{k,l,t:t||'text'}});
const COLS={
 proc:C('p:Process','stage:Stage:sel=Intake/In progress/Waiting for counterparty/Customs/Completed','party:Counterparty','owner:Responsible','next:Next action','due:Deadline:date','st:Status:sel=On track/At risk/Blocked/Done'),
 ship:C('ship:Shipment','from:From','to:To','carrier:Carrier','pick:Pickup:date','eta:Delivery / ETA:date','st:Status:sel=Planned/Booked/Picked up/In transit/Customs/Delivered/Delayed','track:Tracking','note:Notes'),
 contacts:C('name:Name','type:Type:sel=Supplier/Seller/Warehouse/Carrier/Buyer/Other','co:Company','country:Country','city:City','person:Contact person','email:Email','phone:Phone','note:Notes')};
const SG=['Trade Administration','Documentation Support','Logistics Organisation','Data & Advice','Legal Intelligence'];
const DH='Carriers charge €10–47 per shipment for customs-document add-ons (DHL Express 2026 tariff).',BK='Freight brokers charge flat fees of $100–500 per load.';
const SVC=[
{id:'s2',g:0,kind:'docs',t:'Trade Documentation Management',d:'Control of the full document set across your deals.',long:'Control of the complete document set across your deals: contracts, invoices, packing lists and certificates, with versions, statuses and deadlines kept in order.',incl:['Document register with version control','Tracking of missing documents and due dates','Documents delivered to your account and by email'],bench:DH},
{id:'s3',g:0,kind:'docs',sub:true,t:'Operational Coordination',d:'Your outsourced operations department: processes, documents and reports coordinated for you.',long:'TRADELINE works as your operations department, run from Poland. We coordinate your suppliers, buyers and carriers, keep every process on track and deliver documents, tables and reports into your account.',incl:['Process coordination across suppliers, buyers and carriers','Process, shipment and contact databases maintained for you','Documents and reports delivered as they are completed','Updates and deadlines in your account and by email'],bench:'Consultants in this field list about €250 per day (Malt, Paris); freelancers charge $20–50 per hour.'},
{id:'s4',g:0,kind:'docs',t:'Monthly & On-Demand Reporting',d:'Scheduled and ad-hoc reports on your trade operations.',long:'Monthly reports on your trade operations, plus reports on request for a specific question or period.',incl:['Monthly operations report','On-demand reports','Reports delivered as files to your account'],bench:'Public trade-consultancy rates run £120–180 per hour (Business West).'},
{id:'s5',g:1,kind:'docs',fx:29,u:'document',qty:true,qlabel:'Number of documents',t:'Standard Document',d:'One standard trade document, prepared and checked.',long:'A single standard trade document (for example an invoice, packing list or CMR), prepared from your data and checked for completeness. Order as many as you need.',incl:['Preparation from your data','Completeness check','Delivered as a file to your account and by email'],bench:DH},
{id:'s5b',g:1,kind:'docs',t:'Custom Documents & Packages',d:'Specific documents or a full package, in any quantity.',long:'For documents that are not standard: drafted or developed to your case, or a complete package of documents in the quantity you need. Priced individually.',incl:['Development of specific documents','Full document packages','Any quantity, agreed in advance','Delivered as files to your account and by email'],bench:'Public trade-consultancy rates run £120–180 per hour (Business West).'},
{id:'s6',g:2,kind:'logi',fx:35,u:'route',t:'Route Planning',d:'Routes and transport modes planned for each shipment.',long:'Route and transport-mode planning for a shipment: origin, destination, mode, distance and expected transit time. The route appears on your personal map.',incl:['Route and mode options','Distance and transit-time estimate','Route on your personal map'],bench:BK},
{id:'s7',g:2,kind:'docs',fx:39,u:'shipment',t:'Transport Documentation',d:'CMR, bills of lading, packing lists and transport papers.',long:'Preparation of the transport documents for a shipment, such as CMR, bill of lading, AWB and packing list.',incl:['Preparation of the transport documents','Delivered as files to your account and by email'],bench:DH},
{id:'s8',g:2,kind:'docs',fx:79,u:'request',t:'Carrier Selection',d:'Comparison of at least three carrier quotes.',long:'Comparison of carrier offers for a lane, so you choose on price, transit time and reliability.',incl:['Quotes requested from at least three carriers','Comparison of price, transit time and rating','Recommendation delivered as a document'],bench:BK},
{id:'s9',g:2,kind:'logi',fx:45,u:'shipment',t:'Dispatching',d:'Booking, pickup and delivery dispatch.',long:'Booking and dispatch of a shipment: carrier booking, pickup and delivery dates, and status tracking on your personal map.',incl:['Carrier booking','Pickup and delivery scheduling','Status and route on your personal map'],bench:'Dispatch services charge 5–10% of load revenue, or $250–350 per week.'},
{id:'s10',g:2,kind:'logi',fx:99,u:'shipment',t:'Transport Coordination',d:'End-to-end follow-up of every shipment.',long:'End-to-end follow-up of a shipment from pickup to delivery, including delays and customs stops.',incl:['Tracking and ETA control','Delay and customs-stop updates','Delivery status and route on your personal map'],bench:BK},
{id:'s11',g:3,kind:'contacts',t:'Contact & Supplier Databases',d:'Databases of suppliers, sellers, warehouses, carriers and buyers.',long:'A database built for you: suppliers, sellers, warehouses, carriers, buyers or other partners. You receive it ready, by email notice, and can export it to Excel, PDF or Google Sheets.',incl:['Database built to your brief','Email notice when it is ready','Export to Excel, PDF, CSV or Google Sheets'],bench:'Apollo starts at $49 per seat per month, Lusha at roughly $22–52, and ZoomInfo at about $15,000 per year.'},
{id:'s12',g:3,kind:'consult',fx:120,u:'hour',qty:true,qlabel:'Hours',book:true,t:'Strategy Consultation',d:'Personal consultation. Choose a time, pay, and we confirm it.',long:'A personal consultation on your trade strategy. Choose the date and time you prefer and pay. We confirm the meeting or propose another time, and it appears in your account.',incl:['You choose the preferred date and time','We confirm it, or propose another time','The appointment is shown in your account'],bench:'Public trade-consultancy rates are £120–180 per hour (Business West); a Paris-based consultant lists €250 per day (Malt).'}];
SVC.push({id:'s13',g:4,kind:'docs',t:'Legal & Economic Research Report',d:'Sourced research of the legal, customs, tax and economic requirements of your operation.',long:'Research of the legal, customs, tax and economic requirements of a specific operation, prepared by TRADELINE specialists. You receive a document with the legal bases and official sources, requirements split into mandatory and recommended, and a clear list of what could not be established.',incl:['Applicable jurisdictions and legal bases, with official sources','Requirements split into mandatory and recommended','Law checked as of the date of your operation','A clear list of open points and missing data'],bench:'Public trade-consultancy rates run £120–180 per hour (Business West).'});
const svc=id=>SVC.find(x=>x.id===id),fx=s=>s&&s.fx;
const prc=s=>fx(s)?`${s.cur==='USD'?'$':'€'}${s.fx} / ${s.u}`:'Send a request';
const KIND={docs:'Documents',logi:'Logistics map',contacts:'Database',consult:'Consultation'};
const RST={new:'Request sent',quoted:'Quote ready',accepted:'Awaiting payment',claimed:'Payment under review',paid:'Active',declined:'Closed'};
const rcls=s=>({new:'pending',quoted:'pending',accepted:'pending',claimed:'claimed',paid:'active',declined:'rejected'})[s];
const SK=['Customs & compliance','Trade documents','Freight & logistics','Sourcing & suppliers','Finance & reporting','Multilingual communication'];
const CITY={Istanbul:[41,29],Ankara:[39.9,32.9],Izmir:[38.4,27.1],Mersin:[36.8,34.6],Berlin:[52.5,13.4],Hamburg:[53.5,10],Munich:[48.1,11.6],Frankfurt:[50.1,8.7],Paris:[48.9,2.4],Lyon:[45.8,4.8],Marseille:[43.3,5.4],Madrid:[40.4,-3.7],Barcelona:[41.4,2.2],Valencia:[39.5,-0.4],Lisbon:[38.7,-9.1],Rome:[41.9,12.5],Milan:[45.5,9.2],Genoa:[44.4,8.9],Naples:[40.9,14.3],Trieste:[45.6,13.8],Vienna:[48.2,16.4],Prague:[50.1,14.4],Warsaw:[52.2,21],Gdansk:[54.4,18.6],Poznan:[52.4,16.9],Krakow:[50.1,19.9],Wroclaw:[51.1,17],Lodz:[51.8,19.5],Budapest:[47.5,19.1],Bucharest:[44.4,26.1],Constanta:[44.2,28.6],Sofia:[42.7,23.3],Athens:[38,23.7],Piraeus:[37.9,23.6],Thessaloniki:[40.6,22.9],Belgrade:[44.8,20.5],Zagreb:[45.8,16],Rotterdam:[51.9,4.5],Amsterdam:[52.4,4.9],Antwerp:[51.2,4.4],Brussels:[50.8,4.4],Zurich:[47.4,8.5],Copenhagen:[55.7,12.6],Stockholm:[59.3,18.1],Oslo:[59.9,10.7],Helsinki:[60.2,24.9],Tallinn:[59.4,24.7],Riga:[56.9,24.1],Vilnius:[54.7,25.3],Kyiv:[50.5,30.5],London:[51.5,-.1],Dublin:[53.3,-6.3]};
const QR='assets/paypal-qr.jpg';
const PAY={bank:'PKO Bank Polski',holder:'DARYA HARBUZAVA',iban:'PL16102029060000120205861028',blik:'+48793683931'};
const payI=()=>Object.assign({},PAY,S.pay||{});
const fi=s=>String(s).replace(/\s/g,'').replace(/(.{4})/g,'$1 ').trim();
const hs=(r,t)=>{(r.hist=r.hist||[]).push({t,ts:Date.now()})};
let pm='paypal',fp=null,lastSig='',pendOrder=null;
let S,me=null,route='',atab='inbox',cid=null,eid=null,ceid=null,ctab='ov',pedit=null,conf=null,mode='in',after=null,reqPre=[],seen=new Set(),vemail=null,cq='';
const KEY='tl4';
const mem={};let storOK=true;
function stGet(k){try{const v=localStorage.getItem(k);if(v!==null)return v}catch(e){storOK=false}return k in mem?mem[k]:null}
function stSet(k,v){mem[k]=v;try{localStorage.setItem(k,v)}catch(e){storOK=false;return false}return true}
function ssGet(k){try{const v=sessionStorage.getItem(k);if(v!==null)return v}catch(e){}return ('s_'+k) in mem?mem['s_'+k]:null}
function ssSet(k,v){mem['s_'+k]=v;try{sessionStorage.setItem(k,v)}catch(e){}}
function ssDel(k){delete mem['s_'+k];try{sessionStorage.removeItem(k)}catch(e){}}
function load(){try{const v=stGet(KEY);if(v){const o=JSON.parse(v);if(o&&o.users)S=o}}catch(e){}return S||null}
function save(){if(!stSet(KEY,JSON.stringify(S))&&!save.w){save.w=1;toast('Your browser blocks storage: data is kept only until you close this page.')}}
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',3800)}
const seed=()=>({users:[],requests:[],eng:[],notes:[],outbox:[],log:[],
 posts:[{id:'p1',t:'Welcome to the TRADELINE journal',body:'This is the first article. Publish news and guides from the admin account, with images and links to other articles.',pub:true,ts:Date.now()}],req:'',mail:'dovtg@icloud.com',qr:null});
const usr=id=>S.users.find(x=>x.id===id)||{email:'—',name:'—'};
const log=m=>{S.log.unshift({ts:Date.now(),m});S.log=S.log.slice(0,80)};
function mail(to,subj,body){S.outbox.unshift({to,subj,body,ts:Date.now()});S.outbox=S.outbox.slice(0,60)}
function notify(uid,t,body,e){S.notes.unshift({id:rid(),uid,t,body,ts:Date.now(),read:false,eid:e||null});S.notes=S.notes.slice(0,200);mail(usr(uid).email,t,body)}
function sha256js(str){const b=new TextEncoder().encode(str),l=b.length,n=((l+9+63)>>6)<<6,d=new Uint8Array(n);d.set(b);d[l]=128;const dv=new DataView(d.buffer);dv.setUint32(n-4,(l*8)>>>0);dv.setUint32(n-8,Math.floor(l*8/4294967296));
 const K=new Uint32Array(64),H=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]),w=new Uint32Array(64);
 let p=2,c=0;while(c<64){let pr=1;for(let i=2;i*i<=p;i++)if(p%i===0){pr=0;break}if(pr)K[c++]=Math.floor((Math.cbrt(p)%1)*4294967296);p++}
 const R=(x,k)=>(x>>>k)|(x<<(32-k));
 for(let o=0;o<n;o+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(o+i*4);
  for(let i=16;i<64;i++){const a=w[i-15],z=w[i-2];w[i]=(w[i-16]+(R(a,7)^R(a,18)^(a>>>3))+w[i-7]+(R(z,17)^R(z,19)^(z>>>10)))>>>0}
  let a=H[0],b2=H[1],c2=H[2],d2=H[3],e=H[4],f=H[5],g=H[6],hh=H[7];
  for(let i=0;i<64;i++){const t1=(hh+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[i]+w[i])>>>0,t2=((R(a,2)^R(a,13)^R(a,22))+((a&b2)^(a&c2)^(b2&c2)))>>>0;hh=g;g=f;f=e;e=(d2+t1)>>>0;d2=c2;c2=b2;b2=a;a=(t1+t2)>>>0}
  H[0]+=a;H[1]+=b2;H[2]+=c2;H[3]+=d2;H[4]+=e;H[5]+=f;H[6]+=g;H[7]+=hh}
 return [...H].map(x=>x.toString(16).padStart(8,'0')).join('')}
async function h(s){const t='tl|'+s;try{if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}}catch(e){}return sha256js(t)}
const idb={db:null,open(){return new Promise(r=>{const t=setTimeout(()=>r(0),1500);try{const q=indexedDB.open('tlf',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>{clearTimeout(t);this.db=q.result;r(1)};q.onerror=()=>{clearTimeout(t);r(0)}}catch(e){clearTimeout(t);r(0)}})},
 put(id,b){return new Promise(r=>{try{const t=this.db.transaction('f','readwrite');t.objectStore('f').put(b,id);t.oncomplete=()=>r(1);t.onerror=()=>r(0)}catch(e){r(0)}})},
 get(id){return new Promise(r=>{try{const q=this.db.transaction('f').objectStore('f').get(id);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}})}};
async function boot(){addEventListener('error',e=>toast('Error: '+(e.message||'unknown')));addEventListener('unhandledrejection',e=>toast('Error: '+((e.reason&&e.reason.message)||'unknown')));stSet('tl_t','1');await idb.open();if(!load()){S=seed();save()}
 $('#cities').innerHTML=Object.keys(CITY).map(c=>`<option value="${c}">`).join('');route=location.hash.slice(1);draw()}
const go=r=>{if(location.hash.slice(1)===r){route=r;draw()}else location.hash=r};
addEventListener('hashchange',()=>{route=location.hash.slice(1);scrollTo(0,0);draw()});
addEventListener('storage',()=>{load();poll();const a=document.activeElement;if(me&&me.role!=='admin'&&route==='app'&&(!a||a.tagName==='BODY'))draw()});
const pend=()=>S.requests.filter(r=>r.st==='claimed'||r.st==='new'||r.cn).length+S.eng.reduce((n,e)=>n+(e.events||[]).filter(v=>v.st==='requested').length,0);
function nav(){const adm=me&&me.role==='admin',n=adm?pend():me?S.notes.filter(x=>x.uid===me.id&&!x.read).length:0;
 return `<nav><b onclick="go('')">TRADELINE EUROPE</b><a onclick="go('services')">Services</a><a onclick="go('legal')">Legal Intelligence</a><a onclick="go('journal')">Journal</a>${me?`<a onclick="ceid=null;eid=null;cid=null;go('app')">${adm?'Admin':'Workspace'}${n?`<span class="bd">${n}</span>`:''}</a><a class="tl-profile-nav" onclick="go('account')"><span class="tl-avatar">${esc((me.name||me.email||'U').slice(0,1).toUpperCase())}</span><span>${esc(me.name||me.email)}</span></a><a onclick="out()">Sign out</a>`:`<a onclick="go('login')">Sign in</a>`}</nav>`}
const foot=()=>`<footer><b>TRADELINE EUROPE</b><br>Warszawa, Polska<br><a href="tel:+48793683931">+48 793 683 931</a> · <a href="https://wa.me/48793683931" target="_blank" rel="noopener">WhatsApp</a><br><a href="mailto:gdm120609@gmail.com">gdm120609@gmail.com</a> · <a href="mailto:dovtg@icloud.com">dovtg@icloud.com</a><br><span>Prices in EUR excl. VAT</span></footer>`
function banner(){let w=storOK?'':'<div class="demo" style="margin-top:12px"><b>Storage is blocked in this browser.</b> The site works, but your data lasts only until you close this page.</div>';
 if(!me||me.role!=='admin')return w;const n=pend();return w+(n?`<div class="demo" style="border:1px solid var(--ac);display:flex;gap:10px;align-items:center;justify-content:space-between;margin-top:12px"><span><b>${n}</b> item${n>1?'s need':' needs'} your action</span><button onclick="atab='inbox';eid=null;cid=null;go('app')">Open inbox</button></div>`:'')}
function poll(){const a=$('#nv'),b=$('#bn');if(a)a.innerHTML=nav();if(b)b.innerHTML=banner()}
const sigC=()=>me?JSON.stringify([S.eng.filter(e=>e.uid===me.id),S.notes.filter(n=>n.uid===me.id),S.requests.filter(r=>r.uid===me.id)]).length:0
function draw(){if(!S)return;load();if(me)me=S.users.find(x=>x.id===me.id)||null;const[p,...r]=route.split('-'),a=r.join('-');let x;
 try{x=({'':home,services:svcs,service:()=>sp(a),journal:jrn,post:()=>post(a),login:login,verify:verify,forgot:forgot,legal:legalPage,account:acct,request:reqForm,app:app}[p]||home)()}catch(e){x='<h1>Something went wrong</h1><p class="mu">'+esc(e.message)+'</p>';console.error(e)}
 $('#app').innerHTML=`<div id="nv">${nav()}</div><div id="bn">${banner()}</div><div class="${['login','verify','forgot','account','post','service','request'].includes(p)?'n':''}">${x}</div>${foot()}`;if(p==='request'&&$('#sx_docs'))fm();hydrate();lastSig=sigC();if(window.chatScroll)chatScroll()}
/* ---------- public ---------- */
function lrow(s){return `<a class="it" onclick="go('service-${s.id}')"><span class="pr${fx(s)?'':' mu'}">${prc(s)}</span><b>${esc(s.t)}</b><br><span class="mu sm">${esc(s.d)}</span></a>`}
function groups(){return SG.map((g,i)=>`<h2>${g}</h2>${SVC.filter(s=>s.g===i).map(lrow).join('')}`).join('')}
function svcs(){return `<div class="eb" style="margin-top:34px">Services</div><h1 style="margin-top:6px">Services</h1><p class="mu sm">Prices in EUR, excluding VAT. Where there is no fixed price, send a request: the price depends on people, skills and deadlines.</p>${groups()}`}
function sp(id){const s=svc(id);if(!s)return svcs();
 const ord=fx(s)?`<div class="card"><b>${s.cur==='USD'?'$':'€'}${s.fx} per ${s.u}</b><br><span class="sm mu">Fixed price, excluding VAT.</span>${s.book?`<div class="row" style="margin-top:12px"><div style="flex:1;min-width:150px"><label>Preferred date</label><input id="bk_d" type="date"></div><div style="flex:1;min-width:120px"><label>Preferred time</label><input id="bk_t" type="time"></div><div style="flex:1;min-width:100px"><label>${s.qlabel}</label><input id="qty" type="number" min="1" value="1"></div></div><label>Note (optional)</label><input id="bk_n">`:`<div class="row" style="margin-top:12px">${s.qty?`<div style="flex:1;min-width:120px"><label>${s.qlabel||'Quantity'}</label><input id="qty" type="number" min="1" value="1"></div>`:''}<div style="flex:1;min-width:150px"><label>Needed by (optional)</label><input id="nb" type="date"></div></div>`}</div><button class="big" onclick="buyFixed('${s.id}')">${s.book?'Book and pay':'Order and pay'}</button>${s.id==='s5'?`<p class="sm mu" style="margin-top:12px">Need a specific document or a whole package? <a class="lk2" onclick="reqStart(['s5b'])">Send a request</a>.</p>`:''}`
 :`<div class="card"><b>Send a request</b><br><span class="sm mu">The price depends on the volume and your deadlines. We reply with a quote.</span></div><button class="big" onclick="reqStart(['${s.id}'])">Send a request</button>`;
 return `<p><a class="lk" onclick="go('services')">← All services</a></p><div class="mu sm">${SG[s.g]}</div><h1 style="margin-top:4px">${esc(s.t)}</h1><p>${esc(s.long)}</p><h2>What is included</h2>${s.incl.map(x=>`<p style="margin:0 0 6px">· ${esc(x)}</p>`).join('')}${ord}<p class="sm mu" style="margin-top:18px">Market reference: ${esc(s.bench)}</p>`}
function heroArt(){return `<svg class="hart tl-live-map" id="tl-hero-routes" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs>
  <linearGradient id="tl-map-fade" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#081522" stop-opacity=".92"/><stop offset=".42" stop-color="#081522" stop-opacity=".44"/><stop offset="1" stop-color="#081522" stop-opacity=".08"/></linearGradient>
  <radialGradient id="tl-map-light"><stop stop-color="#c5a36b" stop-opacity=".16"/><stop offset="1" stop-color="#c5a36b" stop-opacity="0"/></radialGradient>
  <filter id="tl-soft-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5"/></filter>
  <pattern id="tl-map-dots" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#b9c9d6" opacity=".16"/></pattern>
 </defs>
 <rect width="1000" height="560" fill="url(#tl-map-dots)" opacity=".34"/>
 <ellipse cx="720" cy="280" rx="360" ry="300" fill="url(#tl-map-light)"/>
 <g fill="none" stroke="#91a8ba" stroke-width="1" opacity=".09">
  <path d="M470 48 C560 20 650 45 716 88 S875 145 944 110 M420 105 C520 75 610 100 668 146 S824 215 950 180 M380 168 C485 135 565 160 635 205 S795 276 930 245 M360 235 C450 208 535 228 595 270 S760 344 900 315 M370 310 C470 280 540 310 600 350 S740 415 860 400 M430 390 C520 365 590 385 650 430 S760 475 830 465"/>
  <path d="M560 0 C525 90 540 160 585 230 S645 370 600 560 M700 0 C665 95 690 175 735 245 S785 395 745 560 M840 0 C800 105 830 190 870 255 S900 405 875 560"/>
 </g>
 <g fill="none" stroke="#c5a36b" stroke-width="1.25" opacity=".3">
  <path d="M690 270 Q650 190 620 205"/><path d="M690 270 Q570 280 520 340"/><path d="M690 270 Q730 325 700 390"/><path d="M690 270 Q810 180 840 130"/><path d="M690 270 Q840 300 900 350"/><path d="M690 270 Q585 420 600 470"/><path d="M690 270 Q770 90 750 72"/>
 </g>
 <g fill="none" stroke="#c5a36b" stroke-width="1" stroke-dasharray="2 8" opacity=".17">
  <path d="M620 205 Q520 155 450 175"/><path d="M520 340 Q420 300 350 370"/><path d="M700 390 Q760 440 780 495"/><path d="M840 130 Q920 100 955 145"/>
 </g>
 <g class="tl-map-cities" fill="#d8c49b" font-family="Inter,Arial,sans-serif" font-size="10" letter-spacing="1.1">
  <circle cx="620" cy="205" r="2.8"/><text x="632" y="201">BERLIN</text>
  <circle cx="520" cy="340" r="2.8"/><text x="532" y="336">PARIS</text>
  <circle cx="700" cy="390" r="2.8"/><text x="712" y="386">VIENNA</text>
  <circle cx="840" cy="130" r="2.8"/><text x="852" y="126">VILNIUS</text>
  <circle cx="900" cy="350" r="2.8"/><text x="912" y="346">PRAGUE</text>
  <circle cx="600" cy="470" r="2.8"/><text x="612" y="466">MILAN</text>
  <circle cx="750" cy="72" r="2.8"/><text x="762" y="68">STOCKHOLM</text>
  <circle cx="450" cy="175" r="2.8"/><text x="462" y="171">AMSTERDAM</text>
  <circle cx="350" cy="370" r="2.8"/><text x="362" y="366">MADRID</text>
  <circle cx="780" cy="495" r="2.8"/><text x="792" y="491">ROME</text>
  <circle cx="955" cy="145" r="2.8"/><text x="943" y="132" text-anchor="end">RIGA</text>
 </g>
 <g>
  <circle cx="690" cy="270" r="34" fill="#c5a36b" opacity=".06" filter="url(#tl-soft-glow)"/>
  <circle cx="690" cy="270" r="16" fill="none" stroke="#d7bb83" stroke-width=".8" opacity=".45"/>
  <circle cx="690" cy="270" r="5" fill="#f1dfba"/>
  <circle cx="690" cy="270" r="2" fill="#fff8e9"/>
  <text x="706" y="263" fill="#f1dfba" font-family="Inter,Arial,sans-serif" font-size="12" font-weight="600" letter-spacing="2">WARSAW</text>
  <text x="706" y="278" fill="#9eafbd" font-family="Inter,Arial,sans-serif" font-size="8" letter-spacing="2">NETWORK ORIGIN</text>
 </g>
 <path id="tl-active-route" d="M690 270 Q650 190 620 205" fill="none" stroke="#f0d7a4" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 7" opacity=".95"/>
 <path id="tl-active-glow" d="M690 270 Q650 190 620 205" fill="none" stroke="#d5b478" stroke-width="8" opacity=".18" filter="url(#tl-soft-glow)"/>
 <circle id="tl-destination-dot" cx="620" cy="205" r="4" fill="#fff0cb"/>
 <g id="tl-route-caption" transform="translate(40 480)">
  <text id="tl-live-city" fill="#f1dfba" font-family="Inter,Arial,sans-serif" font-size="13" font-weight="600" letter-spacing="2">BERLIN · GERMANY</text>
  <text id="tl-live-hint" y="19" fill="#91a3b3" font-family="Inter,Arial,sans-serif" font-size="9" letter-spacing="2">EXPLORE THE EUROPEAN NETWORK</text>
 </g>
 <rect width="1000" height="560" fill="url(#tl-map-fade)" pointer-events="none"/>
 </svg>`;}
function home(){const ps=S.posts.filter(p=>p.pub).slice(0,3),adm=me&&me.role==='admin';
 const cta=me?`<button onclick="go('app')">Open ${adm?'admin':'workspace'}</button><button class="g" onclick="go('services')">Explore services</button>`:`<button onclick="mode='up';go('login')">Create account</button><button class="g" onclick="go('services')">Explore services</button>`;
 const W=[['Trade administration','Document control, operational coordination and reporting, run as your own operations department.'],['Documentation','Standard and custom trade documents, prepared, checked and delivered to your account.'],['Logistics','Routes, carriers, dispatch and coordination, with every shipment on your personal map.'],['Data and advice','Databases of suppliers, warehouses and carriers, and personal consultations.']];
 return `<div class="hero">${heroArt()}<div class="eb">TRADELINE EUROPE · WARSZAWA</div><h1>Trade operations, handled like a department of your own.</h1><p>Ask our AI assistant about importing, exporting, customs documents and logistics.</p>${chatHtml()}<div class="row" style="margin-top:18px">${cta}</div></div>
 <h2 class="sec">What we do</h2><p class="mu" style="max-width:680px">TRADELINE EUROPE is a trade-support company based in Warsaw. We take on the documents, coordination and logistics of international trade, so you can concentrate on the deals themselves.</p><div class="cols">${W.map(w=>`<div><b>${w[0]}</b><span class="mu">${w[1]}</span></div>`).join('')}</div>
 <p class="stmt">One account for everything. Documents, maps, databases and appointments arrive in one place, and you are told whenever something is ready.</p>
 <h2 class="sec">Legal Intelligence</h2><p class="stmt" style="margin-top:8px">Evidence first. No unsupported legal conclusions.</p><p class="mu" style="max-width:640px">An AI assistant for customs, trade and tax questions. It separates mandatory requirements from recommendations, names the official source to check, asks for the data it needs, and says when it cannot confirm something.</p><button onclick="go('legal')">Open the full chat</button>
 <h2 class="sec">Services</h2>${groups()}
 ${ps.length?`<h2 class="sec">From the journal</h2>${ps.map(p=>`<a class="it" onclick="go('post-${p.id}')"><b>${esc(p.t)}</b><br><span class="mu sm">${dt(p.ts)}</span></a>`).join('')}`:''}
 <h2 class="sec">Talk to us</h2><p class="mu" style="max-width:560px">Questions before you order? Write or call, and we reply personally.</p><p class="ctl">Warszawa, Polska<br><a href="tel:+48793683931">+48 793 683 931</a> · <a href="https://wa.me/48793683931" target="_blank" rel="noopener">WhatsApp</a><br><a href="mailto:gdm120609@gmail.com">gdm120609@gmail.com</a><br><a href="mailto:dovtg@icloud.com">dovtg@icloud.com</a></p><div class="row" style="margin-top:14px">${cta}</div>`}
function jrn(){const ps=S.posts.filter(p=>p.pub);return `<div class="eb" style="margin-top:34px">Journal</div><h1 style="margin-top:6px">Journal</h1>${ps.map(p=>`<a class="it" onclick="go('post-${p.id}')"><b>${esc(p.t)}</b><br><span class="mu sm">${dt(p.ts)}</span></a>`).join('')||'<p class="mu">No articles yet.</p>'}`}
function body(b){return esc(b).split(/\n{2,}/).map(p=>{p=p.trim();if(!p)return'';return '<p>'+p.replace(/\[img:(\w+)\]/g,'<img data-fid="$1" style="max-width:100%;border-radius:12px;margin:6px 0;display:block">').replace(/\[\[(.+?)\|(\w+)\]\]/g,(m,t,id)=>`<a class="lk2" onclick="go('post-${id}')">${t}</a>`).replace(/\n/g,'<br>')+'</p>'}).join('')}
function post(id){const adm=me&&me.role==='admin',p=S.posts.find(x=>x.id===id&&(x.pub||adm));if(!p)return jrn();
 return `<p><a class="lk" onclick="go('${p.pub||!adm?'journal':'app'}')">← ${p.pub||!adm?'Journal':'Back to admin'}</a></p>${p.pub?'':'<div class="demo">Draft preview. Only you can see this.</div>'}<h1>${esc(p.t)}</h1><p class="mu sm">${dt(p.ts)}</p>${body(p.body)}`}
async function hydrate(root){for(const i of (root||document).querySelectorAll('img[data-fid]')){if(i.dataset.ok)continue;const b=await idb.get(i.dataset.fid);if(b){const r=new FileReader();r.onload=()=>{i.src=r.result;i.dataset.ok=1};r.readAsDataURL(b)}}}
/* ---------- auth ---------- */
const gen=()=>String(Math.floor(100000+Math.random()*900000));
function login(){
 const reg=mode==='up';
 return `<h1>${reg?'Create your account':'Sign in'}</h1>
 ${reg?'<p class="mu">Create your account with your own password. Use at least 8 characters.</p>':''}
 <label>${reg?'Email':'Email or username'}</label><input id="em" type="${reg?'email':'text'}" autocomplete="${reg?'email':'username'}" placeholder="${reg?'you@example.com':'Email address or username'}" onkeydown="if(event.key==='Enter')auth()">
 ${reg?'<label>Choose a username</label><input id="nick" type="text" minlength="3" maxlength="30" autocomplete="username" placeholder="e.g. alex_trade" onkeydown="if(event.key===\'Enter\')auth()"><label>Create password</label><input id="pw" type="password" minlength="8" autocomplete="new-password" onkeydown="if(event.key===\'Enter\')auth()"><label>Repeat password</label><input id="pw2" type="password" minlength="8" autocomplete="new-password" onkeydown="if(event.key===\'Enter\')auth()">':'<label>Password</label><input id="pw" type="password" autocomplete="current-password" onkeydown="if(event.key===\'Enter\')auth()">'}
 <button onclick="auth()">${reg?'Create account':'Sign in'}</button>
 <button class="g" onclick="mode='${reg?'in':'up'}';draw()">${reg?'I already have an account':'Create account'}</button>
 <p id="er" class="sm" style="color:var(--bad)"></p>
 ${reg?'':'<p><a class="lk2" onclick="fp=null;go(\'forgot\')">Forgot your password?</a></p>'}`
}
async function auth(){const er=$('#er');if(er)er.textContent='The secure account service is not connected. Please refresh the page or try again later.'}
function signIn(u){me=u;ssSet('tlu',u.id);const a=after;after=null;ceid=null;if(a==='req')go('request');else if(a==='legal')go('legal');else if(a&&a.startsWith('fix:')){buyFixed(a.split(':')[1],0,true)}else go('app')}
function verify(){const u=S.users.find(x=>x.email===vemail);if(!u)return login();
 return `<h1>Confirm your email</h1><p class="mu">Enter the 6-digit code sent to <b>${esc(u.email)}</b>.</p><label>Code</label><input id="vc" inputmode="numeric" maxlength="6" onkeydown="if(event.key==='Enter')vok()"><button onclick="vok()">Confirm</button> <button class="g" onclick="vres()">Send a new code</button><p id="er" class="sm" style="color:var(--bad)"></p>
 <div class="demo"><b>Demo mode.</b> This prototype cannot send real email, so the code is shown here: <b>${u.code}</b><br>With a real server this box disappears and the code arrives by email.</div>`}
function vok(){load();const u=S.users.find(x=>x.email===vemail);if(u&&V('vc')===u.code){u.ok=true;u.code=null;save();signIn(u)}else $('#er').textContent='That code is not correct.'}
function vres(){load();const u=S.users.find(x=>x.email===vemail);u.code=gen();mail(u.email,'Your TRADELINE verification code','Your code: '+u.code);save();toast('A new code was sent');draw()}
function out(){$('#mod').innerHTML='';me=null;ssDel('tlu');ceid=null;go('')}
/* ---------- requests / orders ---------- */
function reqStart(a){reqPre=Array.isArray(a)?a:[];if(!me){after='req';go('login');return}go('request')}
function reqForm(){if(!me){after='req';return `<h1>Send a request</h1><p class="mu">Please sign in first.</p><button onclick="go('login')">Sign in</button>`}
 const d0=new Date(Date.now()+14*864e5).toISOString().slice(0,10),WH=['Suppliers','Sellers','Warehouses','Carriers','Buyers','Other'];
 return `<p><a class="lk" onclick="go('services')">← Services</a></p><h1>Send a request</h1><p class="mu">For services without a fixed price. We reply with a quote, and you can talk to us in the request thread. Fixed-price services are ordered directly on their own page.</p>
 <h2>1. Services</h2>${SG.map((g,i)=>{const L=SVC.filter(s=>s.g===i&&!fx(s));return L.length?`<p class="sm mu" style="margin:10px 0 4px">${g}</p>${L.map(s=>`<label style="display:block;font-size:15px;color:var(--fg);margin:4px 0"><input type="checkbox" class="rm" value="${s.id}" onchange="fm()" ${reqPre.includes(s.id)?'checked':''}>${esc(s.t)}</label>`).join('')}`:''}).join('')}
 <div id="sx_docs" style="display:none"><h2>Documents</h2><label>How many documents in total</label><input id="q_dn" type="number" min="0"><label>How many documents per month</label><input id="q_dm" type="number" min="0"></div>
 <div id="sx_con" style="display:none"><h2>Contact database</h2><label>How many contacts do you need</label><input id="q_cn" type="number" min="1"><label>Who do you need</label>${WH.map(k=>`<label style="display:block;font-size:14px;color:var(--fg);margin:3px 0"><input type="checkbox" class="rw" value="${k}">${k}</label>`).join('')}<label style="margin-top:8px;display:block">Countries, regions or products</label><input id="q_geo"></div>
 <div id="sx_sub" style="display:none"><h2>Ongoing service</h2><label>For how many months</label><input id="q_m" type="number" min="1" value="1"></div>
 <h2>2. Deadlines</h2><div class="row"><div style="flex:1;min-width:170px"><label>Desired start date</label><input id="q_s" type="date" value="${d0}"></div><div style="flex:1;min-width:170px"><label>Can the deadline be moved?</label><select id="q_f" onchange="fm()"><option>Yes, it is flexible</option><option>No, it is fixed</option></select></div></div>
 <div id="sx_by" style="display:none"><label>Date by which it must be completed</label><input id="q_by" type="date"></div>
 <h2>3. Anything else</h2><label>Details</label><textarea id="q_n"></textarea><button class="big" onclick="subR()">Send request</button><p id="er" class="sm" style="color:var(--bad)"></p>`}
function fm(){const m=[...document.querySelectorAll('.rm:checked')].map(x=>x.value),sh=(i,v)=>{const e=document.getElementById(i);if(e)e.style.display=v?'block':'none'},f=document.getElementById('q_f');
 sh('sx_docs',m.some(x=>['s2','s3','s4','s5b'].includes(x)));sh('sx_con',m.includes('s11'));sh('sx_sub',m.some(x=>['s2','s3','s4'].includes(x)));sh('sx_by',f&&f.value.startsWith('No'))}

function subR(){const mods=[...document.querySelectorAll('.rm:checked')].map(x=>x.value);if(!mods.length){$('#er').textContent='Select at least one service.';return}
 const fixed=V('q_f').startsWith('No'),by=fixed?V('q_by'):'';if(fixed&&!by){$('#er').textContent='Choose the date by which it must be completed.';return}
 load();const g=i=>{const e=document.getElementById(i),sx=e&&e.closest('[id^=sx_]');return e&&(!sx||sx.style.display!=='none')?e.value.trim():''};
 const r={id:'r'+rid(),uid:me.id,mods,dn:g('q_dn'),dm:g('q_dm'),cn:g('q_cn'),who:[...document.querySelectorAll('.rw:checked')].map(x=>x.value),geo:g('q_geo'),months:g('q_m'),start:V('q_s'),flex:V('q_f'),by,note:document.getElementById('q_n').value,st:'new',msgs:[],ref:'TL'+Math.floor(1000+Math.random()*9000),ts:Date.now()};
 S.requests.push(r);log(`${me.email} sent request ${r.ref}`);mail(S.mail,'New request '+r.ref,me.email+' sent a request.');save();reqPre=[];toast('Request sent');go('app')}
function buyFixed(id,q,usePend){const s=svc(id),o=usePend&&pendOrder?pendOrder:{qty:Math.max(1,+V('qty')||1),by:V('nb'),bd:V('bk_d'),bt:V('bk_t'),bn:V('bk_n')};
 if(s.book&&!o.bd){toast('Choose your preferred date');return}
 if(!me){pendOrder=o;after='fix:'+id;go('login');return}load();pendOrder=null;
 S.requests.push({id:'r'+rid(),uid:me.id,mods:[id],fixed:true,qty:o.qty,quote:s.fx*o.qty,cur:s.cur||'EUR',by:o.by||'',book:s.book?{d:o.bd,tm:o.bt,note:o.bn}:null,st:'accepted',msgs:[],ref:'TL'+Math.floor(1000+Math.random()*9000),ts:Date.now()});log(`${me.email} ordered ${s.t} ×${o.qty}`);save();ceid=null;go('app')}
function rsum(r){if(r.fixed)return esc(svc(r.mods[0]).t)+(r.qty>1?' × '+r.qty:'')+' · fixed price'+(r.by?' · needed by '+esc(r.by):'')+(r.book?' · preferred '+esc(r.book.d)+(r.book.tm?' '+esc(r.book.tm):'')+(r.book.note?` — “${esc(r.book.note)}”`:''):'');
 const p=[esc(r.mods.map(m=>svc(m).t).join(', '))];if(r.dn)p.push('Documents in total: '+esc(r.dn));if(r.dm)p.push('Documents per month: '+esc(r.dm));if(r.cn)p.push('Contacts needed: '+esc(r.cn));if(r.who&&r.who.length)p.push('Who: '+esc(r.who.join(', ')));if(r.geo)p.push('Regions / products: '+esc(r.geo));if(r.months)p.push(esc(r.months)+' month(s)');if(r.start)p.push('Start: '+esc(r.start));p.push(r.by?'Must be completed by: '+esc(r.by):'Deadline is flexible');
 return p.join(' · ')+(r.note?`<br>“${esc(r.note).replace(/\n/g,'<br>')}”`:'')}
function thread(r,who){return `<div>${(r.msgs||[]).map(m=>`<div class="msg ${m.from===who?'me':''}"><span class="sm" style="opacity:.7">${m.from==='admin'?'TRADELINE':'Client'} · ${dt(m.ts)}</span><br>${esc(m.t)}</div>`).join('')}</div><div class="row"><input id="m_${r.id}" placeholder="Write a message" style="flex:1;margin:0"><button class="g" onclick="sendM('${r.id}','${who}')">Send</button></div>`}
function sendM(id,who){const t=V('m_'+id);if(!t)return;load();const r=S.requests.find(x=>x.id===id);r.msgs.push({from:who,t,ts:Date.now()});
 if(who==='admin'){notify(r.uid,'New message about '+r.ref,t);r.cn=false;hs(r,'You replied — client notified')}else{r.cn=true;mail(S.mail,'Message about '+r.ref,t)}save();draw()}
function payBlock(r){const p=payI(),M=[['paypal','PayPal'],['bank','Bank transfer'],['blik','BLIK']];let d;
 if(pm==='paypal')d=`<div style="text-align:center;margin:10px 0"><img src="${S.qr||QR}" alt="PayPal QR code" style="width:210px;max-width:100%;border-radius:12px;border:1px solid var(--ln)"><div class="sm mu">Scan with the PayPal app and pay <b>${eur(r.quote,r.cur)}</b></div></div><p class="sm">Put this reference in the payment note: <b>${r.ref}</b></p>`;
 else if(pm==='bank')d=`<div class="card" style="background:var(--bg);border:1px solid var(--ln)"><p class="sm" style="margin:0">Bank: <b>${esc(p.bank)}</b><br>Account holder: <b>${esc(p.holder)}</b><br>IBAN: <b>${fi(p.iban)}</b><br>Amount: <b>${eur(r.quote,r.cur)}</b><br>Transfer title: <b>${r.ref}</b></p></div>`;
 else d=`<div class="card" style="background:var(--bg);border:1px solid var(--ln)"><p class="sm" style="margin:0">BLIK transfer to phone: <b>${esc(p.blik)}</b><br>Amount: <b>${eur(r.quote,r.cur)}</b><br>Title: <b>${r.ref}</b></p></div>`;
 return `<div class="tabs" style="margin:8px 0">${M.map(([k,l])=>`<button class="${pm===k?'on':''}" onclick="pm='${k}';draw()">${l}</button>`).join('')}</div>${d}${S.req?`<p class="sm mu">${esc(S.req)}</p>`:''}<button class="big" onclick="clm('${r.id}')">I have paid</button><p class="sm mu" style="margin-top:8px">The owner checks the payment and confirms it personally.</p>`}
function rcard(r){let x='';
 if(r.st==='quoted')x=`<p><b>Quote: ${eur(r.quote,r.cur)}</b>${r.qnote?`<br><span class="sm">${esc(r.qnote)}</span>`:''}</p><div class="row"><button onclick="acc('${r.id}')">Accept and pay</button><button class="r" onclick="dec('${r.id}')">Decline</button></div>`;
 if(r.st==='accepted')x=(r.rej?`<div class="demo" style="border-color:var(--bad)"><b>Payment not confirmed.</b> ${esc(r.rejNote||'')}<br>If you have questions, write to <a class="lk2" href="mailto:${esc(S.mail)}">${esc(S.mail)}</a>.</div>`:'')+`<p><b>To pay: ${eur(r.quote,r.cur)}</b></p>`+payBlock(r);
 if(r.st==='claimed')x='<p class="mu sm">We are checking the incoming payment. You will be notified when it is confirmed.</p>';
 if(r.st==='paid')x='<p class="sm" style="color:var(--ok)">Payment confirmed. Your service is in “Your services”.</p>';
 return `<div class="card"><b>${r.ref}</b> <span class="tag ${rcls(r.st)}">${RST[r.st]}</span><p class="sm mu" style="margin:6px 0">${rsum(r)}</p>${x}${r.fixed?'':`<h3>Conversation</h3>${thread(r,'client')}`}</div>`}
function rq(id,f){load();const r=S.requests.find(x=>x.id===id);f(r);save();draw()}
const acc=id=>rq(id,r=>{r.st='accepted';log('Quote accepted '+r.ref)}),dec=id=>rq(id,r=>{r.st='declined';log('Quote declined '+r.ref)}),clm=id=>rq(id,r=>{r.st='claimed';r.seen=false;r.rej=false;r.method={paypal:'PayPal',bank:'bank transfer (PKO)',blik:'BLIK'}[pm];log(`${usr(r.uid).email} reported payment ${r.ref}`);mail(S.mail,'Payment reported '+r.ref,usr(r.uid).email+' says they paid '+eur(r.quote,r.cur))});

function openSupportReset(){const email=V('fe');if(!/\S+@\S+\.\S+/.test(email)){toast('Enter your account email first');return}const subject=encodeURIComponent('TRADELINE account password reset');const body=encodeURIComponent('Hello TRADELINE support,\n\nI forgot my account password and would like help resetting it.\n\nAccount email: '+email+'\nUsername: [enter your username]\n\nThank you.');location.href='mailto:gdm120609@gmail.com?subject='+subject+'&body='+body}
function forgot(){return '<h1>Forgot your password?</h1><p class="mu">Send a ready-made request to TRADELINE support. We will help you reset your password after verifying account ownership.</p><label>Your account email</label><input id="fe" type="email" placeholder="you@example.com"><button onclick="openSupportReset()">Open email with prepared message</button><p class="sm mu" style="margin-top:12px">Your email app will open with the subject and message filled in. No password is sent by email.</p><button class="g" onclick="go(\'login\')">Back to sign in</button>'}
function acct(){if(!me)return `<h1>Please sign in</h1><button onclick="go('login')">Sign in</button>`;const u=me;
 return `<div class="tl-settings-head"><div class="tl-avatar tl-avatar-large">${esc((u.name||u.email).slice(0,1).toUpperCase())}</div><div><div class="eb">Personal workspace</div><h1 style="margin:2px 0">${esc(u.name||u.email)}</h1><p class="mu sm">${esc(u.email)}</p></div></div><h2>Profile & company</h2><label>Username</label><input id="ac_n" value="${esc(u.username||u.name||'')}" minlength="3" maxlength="30" pattern="[a-zA-Z0-9._-]{3,30}" placeholder="e.g. alex_trade"><label>Company name (leave blank if you are registering as an individual)</label><input id="ac_c" value="${esc(u.company||'')}" placeholder="Company name"><label>Website or another public source (required for a company)</label><input id="ac_w" value="${esc(u.website||'')}" placeholder="https://…"><label>About you, your company, goals or any useful context</label><textarea id="ac_ctx" placeholder="Tell us what you do and what you want to achieve…">${esc(u.context||'')}</textarea><button onclick="saveProf()">Save profile</button><h2>Security</h2><div class="tl-credential" style="max-width:520px"><span>Password</span><b aria-label="Saved password">••••••••••</b><button class="g" type="button" aria-label="Edit password" title="Change password" onclick="const f=document.getElementById('ac-password-editor');f.hidden=!f.hidden">✎</button></div><div id="ac-password-editor" hidden><p class="mu sm">Enter your current password and choose a new one.</p><label>Current password</label><input id="ac_o" type="password" autocomplete="current-password"><label>New password</label><input id="ac_pw1" type="password" autocomplete="new-password" minlength="8"><label>Repeat new password</label><input id="ac_pw2" type="password" autocomplete="new-password" minlength="8"><button class="g" onclick="savePassword()">Save new password</button></div>`}
function saveProf(){load();const u=S.users.find(x=>x.id===me.id);if(!V('ac_n')){toast('Name cannot be empty');return}u.name=V('ac_n');u.company=V('ac_c');u.phone=V('ac_p');save();toast('Profile saved');poll()}
function ec1(){const e=V('ac_e').toLowerCase();if(!/\S+@\S+\.\S+/.test(e)){toast('Enter a valid email');return}load();if(S.users.find(x=>x.email===e)){toast('This email is already used');return}const u=S.users.find(x=>x.id===me.id);u.pend={email:e,code:gen()};mail(e,'Confirm your new TRADELINE email','Your code: '+u.pend.code);save();draw()}
function ec2(){load();const u=S.users.find(x=>x.id===me.id);if(u.pend&&V('ac_k')===u.pend.code){u.email=u.pend.email;u.pend=null;save();toast('Email updated');draw()}else toast('That code is not correct')}
function u0(){load();S.users.find(x=>x.id===me.id).pend=null;save();draw()}
async function cpw(){load();const u=S.users.find(x=>x.id===me.id),o=document.getElementById('ac_o').value,a=document.getElementById('ac_w').value,b=document.getElementById('ac_r').value;
 if(await h(o)!==u.pw&&!(u.pw===null)){toast('The current password is not correct');return}if(a.length<6){toast('New password needs at least 6 characters');return}if(a!==b){toast('The passwords do not match');return}u.pw=await h(a);save();toast('Password changed');draw()}
