/* Static international direction lines from Warsaw. No cursor trail, counters or markers. */
(() => {
 'use strict';
 function bind(){
  const svg=document.getElementById('tl-hero-routes');
  if(!svg||svg.querySelector('.tl-country-rays'))return;
  const ns='http://www.w3.org/2000/svg',g=document.createElementNS(ns,'g');
  g.setAttribute('class','tl-country-rays');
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
   const p=document.createElementNS(ns,'path');
   p.setAttribute('d',d);p.setAttribute('class','tl-country-ray');g.appendChild(p);
  });
  svg.appendChild(g);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);
 else bind();
 new MutationObserver(bind).observe(document.documentElement,{childList:true,subtree:true});
})();