/* Resala Nasr City: homepage featured-news slider + latest news (Google Sheet, read only).
   Edit the sheet, not this file. */
(function () {
  'use strict';
  var CFG = { sheetId: '1qe-QJUxRk4DeXa25UrZ-LMzjyo8DBNop7C5Sunhq0Fg', gid: '1570491129' };
  var slider = document.getElementById('fslider');
  var latest = document.getElementById('latest-news');
  if (!slider && !latest) return;
  if (!window.fetch) { if (slider) slider.hidden = true; return; }
  var MON = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  function csv(t){var rows=[],row=[],f='',q=false,i,c;for(i=0;i<t.length;i++){c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++;}else q=false;}else f+=c;}else if(c==='"')q=true;else if(c===','){row.push(f);f='';}else if(c==='\n'){row.push(f);rows.push(row);row=[];}else if(c!=='\r')f+=c;}if(f!==''||row.length){row.push(f);rows.push(row);}return rows;}
  function yes(v){v=(v||'').trim().toLowerCase();return v==='نعم'||v==='yes'||v==='y'||v==='true'||v==='1';}
  function driveId(s){s=(s||'').trim();if(!s)return '';var m=s.match(/\/d\/([A-Za-z0-9_-]{15,})/)||s.match(/[?&]id=([A-Za-z0-9_-]{15,})/);if(m)return m[1];return /^[A-Za-z0-9_-]{15,}$/.test(s)?s:'';}
  function ids(cell){return (cell||'').split(/[\s,;،]+/).map(driveId).filter(Boolean);}
  function img(id,w){return 'https://drive.google.com/thumbnail?id='+encodeURIComponent(id)+'&sz=w'+w;}
  function dateInfo(s){var m=(s||'').trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);if(!m)return{key:0,label:(s||'').trim()};return{key:+m[1]*10000+(+m[2])*100+(+m[3]),label:(+m[3])+' '+MON[+m[2]-1]+' '+m[1]};}
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
  function detailUrl(r){return 'news.html?id='+encodeURIComponent(r.code||r.k);}

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var url = 'https://docs.google.com/spreadsheets/d/'+CFG.sheetId+'/gviz/tq?tqx=out:csv&headers=1&gid='+CFG.gid;
  fetch(url+'&_='+Date.now()).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
    var rows = csv(t).slice(1).map(function(c){
      return {pub:c[0],date:c[1],cat:(c[2]||'').trim(),title:(c[3]||'').trim(),place:(c[4]||'').trim(),desc:(c[5]||'').trim(),photos:ids(c[6]),stat:ids(c[7])[0]||'',demo:yes(c[8]),code:(c[9]||'').trim()};
    }).filter(function(r){return yes(r.pub)&&r.title;});
    rows.forEach(function(r){var d=dateInfo(r.date);r.k=d.key;r.dlabel=d.label;});
    rows.sort(function(a,b){return b.k-a.k;});
    if (!rows.length) { if (slider) slider.hidden = true; return; }

    /* --- featured slider: up to 4 latest with photos --- */
    var feats = rows.filter(function(r){return r.photos.length;}).slice(0,4);
    if (slider && feats.length) {
      var cur = 0, timer = null;
      var track = slider.querySelector('.fsl-track');
      var dots = slider.querySelector('.fsl-dots');
      feats.forEach(function(r,i){
        var s = el('a','fsl-slide'+(i===0?' on':''));
        s.href = detailUrl(r);
        s.setAttribute('aria-label', r.title);
        var im = el('img','fsl-img'); im.src = img(r.photos[0],1400); im.alt = r.title; im.loading = i===0?'eager':'lazy'; im.decoding='async';
        s.appendChild(im);
        var ov = el('div','fsl-ov');
        if (r.cat) ov.appendChild(el('span','chip blue', r.cat));
        ov.appendChild(el('h2','fsl-t', r.title));
        if (r.desc) ov.appendChild(el('p','fsl-d', r.desc.length>140? r.desc.slice(0,140)+'…' : r.desc));
        var meta = el('p','fsl-m');
        meta.textContent = (r.place? r.place+' · ':'') + r.dlabel;
        ov.appendChild(meta);
        ov.appendChild(el('span','fsl-cta','اقرأ تفاصيل القافلة'));
        s.appendChild(ov);
        track.appendChild(s);
        var d = el('button','fsl-dot'+(i===0?' on':''));
        d.type='button'; d.setAttribute('aria-label','شريحة '+(i+1));
        d.addEventListener('click',function(){go(i);restart();});
        dots.appendChild(d);
      });
      function go(i){
        cur=(i+feats.length)%feats.length;
        var ss=track.children, ds=dots.children;
        for(var j=0;j<ss.length;j++){ss[j].classList.toggle('on',j===cur);ds[j].classList.toggle('on',j===cur);}
      }
      function restart(){ if(reduced) return; clearInterval(timer); timer=setInterval(function(){ if(!document.hidden) go(cur+1); },5000); }
      var pb=slider.querySelector('.fsl-prev'), nb=slider.querySelector('.fsl-next');
      if (feats.length>1) {
        pb.addEventListener('click',function(){go(cur-1);restart();});
        nb.addEventListener('click',function(){go(cur+1);restart();});
        if(!reduced){
          slider.addEventListener('mouseenter',function(){clearInterval(timer);});
          slider.addEventListener('mouseleave',restart);
        }
        restart();
      } else { pb.hidden=true; nb.hidden=true; dots.hidden=true; }
      slider.hidden = false;
    } else if (slider) { slider.hidden = true; }

    /* --- latest 3 news (excluding those in slider to avoid repetition) --- */
    if (latest) {
      var rest = rows.slice(feats.length).slice(0,3);
      var grid = latest.querySelector('.news-g');
      grid.textContent='';
      rest.forEach(function(r){
        var a = el('a','news-c rv in'); a.href = detailUrl(r);
        var th = el('div','thumb');
        if (r.photos.length){ var im=el('img','cv-photo'); im.src=img(r.photos[0],800); im.alt=r.title; im.loading='lazy'; im.decoding='async'; th.appendChild(im); th.classList.add('real'); }
        else { var p=el('div','ph v2'); th.appendChild(p); }
        if (r.demo) th.appendChild(el('span','demo-tag','محتوى تجريبي'));
        th.appendChild(el('span','date', r.dlabel));
        var b=el('div','body');
        if (r.cat) b.appendChild(el('span','chip blue', r.cat));
        b.appendChild(el('h3','', r.title));
        if (r.place) b.appendChild(el('p','meta', r.place));
        if (r.desc) b.appendChild(el('p','cv-desc', r.desc.length>110? r.desc.slice(0,110)+'…' : r.desc));
        b.appendChild(el('span','more','اقرأ التفاصيل'));
        a.appendChild(th); a.appendChild(b);
        grid.appendChild(a);
      });
      latest.hidden = rest.length===0;
    }
  }).catch(function(){ if (slider) slider.hidden = true; });
})();
