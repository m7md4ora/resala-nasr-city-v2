/* قوافل طبية رسالة – فرع مدينة نصر | motion & interactions */
(function(){
"use strict";
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* header shadow */
var hdr=document.querySelector('header.site');
if(hdr){var onS=function(){hdr.classList.toggle('scrolled',window.scrollY>8)};window.addEventListener('scroll',onS,{passive:true});onS();}

/* mobile menu */
var mm=document.querySelector('.m-menu');
function mmOpen(o){if(!mm)return;mm.classList.toggle('open',o);mm.setAttribute('aria-hidden',o?'false':'true');document.body.style.overflow=o?'hidden':'';document.body.classList.toggle('menu-open',o);var bb=document.querySelector('.burger');if(bb){bb.setAttribute('aria-expanded',o?'true':'false');if(!o&&document.activeElement&&mm.contains(document.activeElement))bb.focus();}if(o){var f=mm.querySelector('.x');if(f)f.focus();}}
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-menu]');if(b){mmOpen(b.getAttribute('data-menu')==='open');}
  if(mm&&mm.classList.contains('open')&&(e.target.classList.contains('scrim')||e.target.closest('.panel a')))mmOpen(false);
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){mmOpen(false);lbClose();}});

/* floating volunteer button: shows after the hero, hides near the footer or when the menu is open */
var fab=document.querySelector('.fab'),ftr=document.querySelector('footer.site');
if(fab){
  var nearFooter=false,ftrIn=false,zones=0;
  var upd=function(){fab.classList.toggle('show',window.scrollY>520&&!nearFooter&&!document.body.classList.contains('menu-open'));};
  if('IntersectionObserver' in window&&ftr){new IntersectionObserver(function(en){ftrIn=en[0].isIntersecting;nearFooter=(ftrIn||zones>0);upd();},{rootMargin:'0px 0px 60px 0px'}).observe(ftr);}
  if('IntersectionObserver' in window){var zio=new IntersectionObserver(function(en){en.forEach(function(x){zones+=x.isIntersecting?1:-1;});nearFooter=(ftrIn||zones>0);upd();});
    document.querySelectorAll('.cta,.join,form,.amts,.dn-box').forEach(function(z){zio.observe(z);});}
  var avoid=function(){
    if(!fab.classList.contains('show')){fab.classList.remove('away');return;}
    var r=fab.getBoundingClientRect(),hit=false,pts=[];
    for(var px=r.left+2;px<=r.right-2;px+=14){for(var py=r.top+2;py<=r.bottom-2;py+=12){pts.push([px,py]);}}
    pts.push([r.right-2,r.bottom-2],[r.left+2,r.bottom-2],[r.right-2,r.top+2]);
    for(var i=0;i<pts.length&&!hit;i++){
      var els=document.elementsFromPoint(pts[i][0],pts[i][1]);
      for(var j=0;j<els.length;j++){var el=els[j];
        if(el===fab||fab.contains(el))continue;
        if(el.closest&&el.closest('a,button,input,select,textarea,label,form,[data-menu],.cta,.join,.f-row,footer')){hit=true;break;}
      }
    }
    fab.classList.toggle('away',hit);
  };
  var t=null;
  window.addEventListener('scroll',function(){fab.classList.add('moving');if(t)clearTimeout(t);t=setTimeout(function(){fab.classList.remove('moving');avoid();},160);},{passive:true});
  window.addEventListener('resize',function(){if(t)clearTimeout(t);t=setTimeout(avoid,120);});
  window.addEventListener('scroll',upd,{passive:true});upd();setTimeout(avoid,200);
  new MutationObserver(upd).observe(document.body,{attributes:true,attributeFilter:['class']});
}

/* floating action pair: hide while scrolling down or when the footer (with the same links) is visible */
var fabx=document.querySelector('.fabx');
if(fabx){
  var fxLast=window.scrollY,fxFoot=false,fxTick=false;
  var fxVis=false;
  fabx.classList.add('hide');
  var fxUpd=function(){
    var y=window.scrollY,down=y>fxLast+4,up=y<fxLast-4;fxLast=y;
    if(down&&y>140)fxVis=false;else if(up&&y>140)fxVis=true;else if(y<=140)fxVis=false;
    fabx.classList.toggle('hide',!fxVis||fxFoot||document.body.classList.contains('menu-open'));
  };
  window.addEventListener('scroll',function(){if(!fxTick){fxTick=true;requestAnimationFrame(function(){fxTick=false;fxUpd();});}},{passive:true});
  if('IntersectionObserver' in window&&ftr){new IntersectionObserver(function(en){fxFoot=en[0].isIntersecting;fxUpd();},{rootMargin:'0px 0px 80px 0px'}).observe(ftr);}
  new MutationObserver(fxUpd).observe(document.body,{attributes:true,attributeFilter:['class']});
  fxUpd();
}

/* reveal on scroll */
var rv=document.querySelectorAll('.rv');
if('IntersectionObserver' in window&&!reduced){
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}});},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  rv.forEach(function(el){io.observe(el)});
}else{rv.forEach(function(el){el.classList.add('in')});}

/* Round 3.1: html.js marker for CSS entrance animations (content stays visible if JS fails) */
document.documentElement.classList.add('js');
/* pause CSS animations while the tab is hidden */
document.addEventListener('visibilitychange',function(){document.documentElement.classList.toggle('paused',document.hidden);});
/* footer reveal */
var fsite=document.querySelector('footer.site');
if(fsite){
  if('IntersectionObserver' in window&&!reduced){
    var iof=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('f-in');iof.unobserve(x.target);}});},{threshold:.05});
    iof.observe(fsite);
  }else{fsite.classList.add('f-in');}
}

/* count-up */
function cnum(el){
  var t=parseFloat(el.getAttribute('data-count')),dec=el.getAttribute('data-dec')|0,suf=el.getAttribute('data-suf')||'',dur=1400,st=null;
  function fmt(v){return v.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;}
  if(reduced){el.textContent=fmt(t);return;}
  function step(ts){if(!st)st=ts;var p=Math.min((ts-st)/dur,1),e=1-Math.pow(1-p,3);el.textContent=fmt(t*e);if(p<1)requestAnimationFrame(step);}
  requestAnimationFrame(step);
}
var cu=document.querySelectorAll('[data-count]');
if('IntersectionObserver' in window){
  var io2=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){cnum(x.target);io2.unobserve(x.target);}});},{threshold:.4});
  cu.forEach(function(el){io2.observe(el)});
}else{cu.forEach(cnum);}

/* bars animate */
var fills=document.querySelectorAll('.hbar .fill,.bar i[data-h]');
if('IntersectionObserver' in window){
  var io3=new IntersectionObserver(function(en){en.forEach(function(x){
    var el=x.target;
    if(el.hasAttribute('data-w'))el.style.width=el.getAttribute('data-w')+'%';
    if(el.hasAttribute('data-h'))el.style.height=el.getAttribute('data-h')+'%';
    io3.unobserve(el);});},{threshold:.3});
  fills.forEach(function(el){if(!reduced){io3.observe(el);}else{if(el.hasAttribute('data-w'))el.style.width=el.getAttribute('data-w')+'%';if(el.hasAttribute('data-h'))el.style.height=el.getAttribute('data-h')+'%';}});
}

/* filter chips (news/gallery) */
document.addEventListener('click',function(e){
  var c=e.target.closest('[data-filter]');if(!c)return;
  var bar=c.closest('[data-group]');if(!bar)return;
  var g=bar.getAttribute('data-group'),v=c.getAttribute('data-filter');
  document.querySelectorAll('[data-group="'+g+'"] [data-filter]').forEach(function(x){x.classList.toggle('on',x===c)});
  document.querySelectorAll('[data-cat-group="'+g+'"] [data-cat]').forEach(function(it){
    var show=(v==='all'||it.getAttribute('data-cat')===v);
    it.classList.toggle('hide',!show);
  });
});

/* lightbox */
var lb=document.querySelector('.lightbox');
var lbFrom=null;
function lbClose(){if(lb){lb.classList.remove('open');document.body.style.overflow='';if(lbFrom){lbFrom.focus();lbFrom=null;}}}
document.addEventListener('keydown',function(e){var g=e.target.closest&&e.target.closest('.gal-i');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();g.click();}});
document.addEventListener('click',function(e){
  var g=e.target.closest('.gal-i');if(!g||!lb)return;
  var cap=g.getAttribute('data-cap')||'';
  var ph=g.querySelector('.ph');
  var big=lb.querySelector('.lb-in .ph');
  big.className='ph '+ (ph?ph.className.replace('ph','').trim():'');
  big.innerHTML=ph?ph.innerHTML:'';
  var im=big.querySelector('img.gal-img');
  if(im&&im.getAttribute('data-full'))im.src=im.getAttribute('data-full');
  var dt=lb.querySelector('.lb-cap b');
  if(dt)dt.style.display=g.querySelector('.demo-tag')?'':'none';
  lb.querySelector('.lb-cap span').textContent=cap;
  lbFrom=g;lb.classList.add('open');document.body.style.overflow='hidden';var cb=lb.querySelector('.lb-x');if(cb)cb.focus();
});
if(lb){lb.addEventListener('click',function(e){if(e.target===lb||e.target.closest('.lb-x'))lbClose();});}

/* amount picker */
document.addEventListener('click',function(e){
  var a=e.target.closest('.amt');if(!a)return;
  document.querySelectorAll('.amt').forEach(function(x){x.classList.remove('on')});
  a.classList.add('on');
  var sel=document.querySelector('select[name="type"]');
  if(sel&&a.getAttribute('data-val'))sel.value=a.getAttribute('data-val');
});

/* demo forms */
document.addEventListener('submit',function(e){
  var f=e.target.closest('form[data-demo]');if(!f)return;
  e.preventDefault();
  var t=document.querySelector('.toast');
  if(t){t.textContent='نموذج تجريبي للعرض فقط — لم يتم إرسال أي بيانات';t.classList.add('show');setTimeout(function(){t.classList.remove('show')},3600);}
});
})();

/* theme toggle (visual identity restyle) */
(function(){
  var MOON='<svg class="ic-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var SUN='<svg class="ic-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6"/></svg>';
  function makeToggle(){
    var b=document.createElement('button');
    b.className='th-toggle';b.type='button';
    b.setAttribute('aria-label','تبديل الوضع');b.title='تبديل الوضع';
    b.innerHTML=MOON+SUN;
    b.addEventListener('click',function(){
      var d=document.documentElement.classList.toggle('dark');
      try{localStorage.setItem('theme',d?'dark':'light')}catch(e){}
    });
    return b;
  }
  var nav=document.querySelector('.nav');
  if(nav){
    var cta=nav.querySelector('.btn-vol');
    var t=makeToggle();
    if(cta&&cta.parentNode===nav){nav.insertBefore(t,cta)}else{nav.appendChild(t)}
  }
  var abar=document.querySelector('.adm-bar');
  if(abar){abar.appendChild(makeToggle());}
  var panel=document.querySelector('.m-menu .panel');
  if(panel){
    var t2=makeToggle();
    t2.style.marginTop='.6rem';
    panel.appendChild(t2);
  }
})();
