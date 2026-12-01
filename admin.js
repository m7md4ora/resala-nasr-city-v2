/* لوحة النشر — قوافل طبية رسالة مدينة نصر (V2 preview)
   النشر الفعلي بيتم عبر Apps Script Web App على حساب الجمعية (ENDPOINT أدناه).
   طالما ENDPOINT فاضي: اللوحة في وضع «قيد التفعيل» — كل شيء يعمل عدا الإرسال. */
(function(){
'use strict';
var ENDPOINT='https://script.google.com/macros/s/AKfycbxTuV9fY9mkXFmAM6gTj8IoPu9KHFCWhIkaM1mO-_u6VokSHYw4E2xgHTNQPvtrZB68/exec';
var PHOTO_MAX=2048, PHOTO_Q=0.9, MAX_PHOTOS=8;
var PASS_KEY='rnc-admin-pass';

var lock=document.getElementById('adm-lock'), app=document.getElementById('adm-app'),
    passIn=document.getElementById('adm-pass'), errBox=document.getElementById('adm-err'),
    formBox=document.getElementById('adm-form'), pendingNote=document.getElementById('adm-pending');
var state={type:null,photos:[],statPhoto:null,fields:{}};

var TYPES={
  news:{label:'خبر',target:'news'},
  event:{label:'إيفنت / فعالية',target:'news'},
  course:{label:'كورس / تدريب',target:'news'},
  convoy:{label:'قافلة قادمة',target:'convoy'}
};
var PROGRAMS=['غيث','غراس','جوار','عام'];

function esc(s){return (s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function pass(){try{return sessionStorage.getItem(PASS_KEY)||localStorage.getItem(PASS_KEY)||''}catch(e){return ''}}
function savePass(p){try{sessionStorage.setItem(PASS_KEY,p);localStorage.setItem(PASS_KEY,p)}catch(e){}}

/* ---------- unlock ---------- */
function unlock(){
  var p=passIn.value.trim();
  if(!p){errBox.textContent='اكتب كلمة السر الأول';return;}
  errBox.textContent='';
  if(!ENDPOINT){savePass(p);showApp();return;}
  passIn.disabled=true;
  fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action:'ping',password:p})})
    .then(function(r){return r.json();})
    .then(function(j){
      passIn.disabled=false;
      if(j&&j.ok){savePass(p);showApp();}
      else errBox.textContent='كلمة السر غلط';
    })
    .catch(function(){passIn.disabled=false;errBox.textContent='مشكلة اتصال — جرّب تاني';});
}
document.getElementById('adm-unlock').addEventListener('click',unlock);
passIn.addEventListener('keydown',function(e){if(e.key==='Enter')unlock();});

function showApp(){
  lock.hidden=true;app.hidden=false;
  if(!ENDPOINT)pendingNote.hidden=false;
  var t=document.querySelector('.adm-bar>div span');if(t)t.textContent='قوافل طبية رسالة · فرع مدينة نصر';
}
if(pass()){passIn.value=pass();showApp();}

/* ---------- forms ---------- */
var formDefs={
  news:function(){return progField()+commonFields({place:true})+photosField()+statField();},
  event:function(){return progField()+commonFields({place:true})+photosField();},
  course:function(){return progField()+commonFields({place:true})+photosField();},
  convoy:function(){
    return commonFields({place:true,time:true})+
      '<div class="adm-f"><label for="f-map">رابط الخريطة <i>(اختياري)</i></label><input id="f-map" dir="ltr" inputmode="url" placeholder="https://maps.google.com/…"></div>'+
      '<div class="adm-f"><label for="f-services">الخدمات <i>(افصل بينهم بـ | )</i></label><textarea id="f-services" rows="2" placeholder="كشف باطنة | قياس سكر | تحاليل"></textarea></div>'+
      '<div class="adm-f"><label for="f-program">البرنامج <i>(كل سطر بند، اختياري)</i></label><textarea id="f-program" rows="3" placeholder="10:00 ص - استقبال&#10;11:00 ص - بدء الكشف"></textarea><div class="hint">كل سطر هيتحط كبند في برنامج اليوم</div></div>'+
      '<div class="adm-f"><label for="f-team">الفريق <i>(كل سطر: اسم - دور، اختياري)</i></label><textarea id="f-team" rows="2"></textarea></div>'+
      '<div class="adm-f"><label for="f-reg">رابط التسجيل <i>(Google Form فقط، اختياري)</i></label><input id="f-reg" dir="ltr" inputmode="url" placeholder="https://forms.gle/…"><div class="hint">لو فاضي، زرار التسجيل بيظهر معطّل. مفيش دفع ولا تحويلات. صور القافلة بتتنشر بعدها كـ «خبر».</div></div>';
  }
};
function progField(){
  return '<div class="adm-f"><label>البرنامج</label><div class="adm-chips" id="f-prog">'+PROGRAMS.map(function(p,i){return '<button type="button" class="f-chip'+(i===0?' on':'')+'" data-v="'+p+'">'+p+'</button>';}).join('')+'</div></div>';
}
function commonFields(o){
  var h='<div class="adm-f"><label for="f-title">العنوان</label><input id="f-title" maxlength="90" placeholder="عنوان واضح ومختصر"></div>';
  h+='<div class="adm-f"><label for="f-date">التاريخ</label><input id="f-date" type="date"></div>';
  if(o&&o.time)h+='<div class="adm-f"><label for="f-time">الوقت</label><input id="f-time" placeholder="10:00 ص – 3:00 م"></div>';
  if(o&&o.place)h+='<div class="adm-f"><label for="f-place">المكان <i>(اختياري)</i></label><input id="f-place" maxlength="80"></div>';
  h+='<div class="adm-f"><label for="f-desc">الوصف</label><textarea id="f-desc" maxlength="300" placeholder="سطرين حلوين"></textarea></div>';
  return h;
}
function photosField(){
  return '<div class="adm-f"><label>الصور <i>(لحد '+MAX_PHOTOS+' — الأولى هي الغلاف)</i></label><div class="adm-photos" id="f-photos"><button type="button" class="ph-add" id="ph-add" aria-label="إضافة صور">+</button></div><input type="file" id="f-file" accept="image/*" multiple hidden><div class="hint">بتتظبط تلقائيًا للويب قبل الرفع</div></div>';
}
function statField(){
  return '<div class="adm-f"><label>تصميم الإحصائيات <i>(اختياري — واحد بس)</i></label><div class="adm-photos" id="f-stat"><button type="button" class="ph-add" id="stat-add" aria-label="إضافة تصميم الإحصائيات">+</button></div><input type="file" id="f-stat-file" accept="image/*" hidden><div class="hint">بيظهر جوه الخبر بنسبته الأصلية. الأرقام لازم من بوستات حقيقية.</div></div>';
}

document.getElementById('adm-types').addEventListener('click',function(e){
  var b=e.target.closest('.adm-type');if(!b)return;
  openForm(b.getAttribute('data-type'));
});

function openForm(type){
  state={type:type,photos:[],statPhoto:null};
  var T=TYPES[type];
  formBox.innerHTML='<h2>'+T.label+'<button class="bk" type="button" id="f-back">‹ رجوع</button></h2>'+formDefs[type]()+
    '<div class="adm-actions"><button class="btn btn-blue" type="button" id="f-review">معاينة قبل النشر</button></div>'+
    '<div class="adm-prog" id="adm-prog"><div class="bar"><i></i></div><span></span></div>';
  document.querySelector('.adm-sec-title').hidden=true;
  document.getElementById('adm-types').hidden=true;
  document.getElementById('adm-pending').hidden=true;
  formBox.hidden=false;
  formBox.scrollIntoView({behavior:'smooth',block:'start'});
  bindForm();
}
function bindForm(){
  document.getElementById('f-back').addEventListener('click',function(){formBox.hidden=true;formBox.innerHTML='';document.querySelector('.adm-sec-title').hidden=false;document.getElementById('adm-types').hidden=false;document.getElementById('adm-pending').hidden=false;window.scrollTo({top:0,behavior:'smooth'});});
  var d=document.getElementById('f-date');
  if(d&&!d.value){var t=new Date();d.value=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');}
  var prog=document.getElementById('f-prog');
  if(prog)prog.addEventListener('click',function(e){var c=e.target.closest('.f-chip');if(!c)return;prog.querySelectorAll('.f-chip').forEach(function(x){x.classList.remove('on')});c.classList.add('on');});
  var add=document.getElementById('ph-add'),file=document.getElementById('f-file');
  if(add&&file){add.addEventListener('click',function(){file.click();});
    file.addEventListener('change',function(){addPhotos(file.files,false);file.value='';});}
  var sAdd=document.getElementById('stat-add'),sFile=document.getElementById('f-stat-file');
  if(sAdd){sAdd.addEventListener('click',function(){sFile.click();});
    sFile.addEventListener('change',function(){addPhotos(sFile.files,true);sFile.value='';});}
  document.getElementById('f-review').addEventListener('click',review);
}
function readImg(file){
  return new Promise(function(res,rej){
    var img=new Image(),url=URL.createObjectURL(file);
    img.onload=function(){
      var w=img.naturalWidth,h=img.naturalHeight,sc=Math.min(1,PHOTO_MAX/Math.max(w,h));
      var cw=Math.round(w*sc),ch=Math.round(h*sc);
      var c=document.createElement('canvas');c.width=cw;c.height=ch;
      c.getContext('2d').drawImage(img,0,0,cw,ch);
      URL.revokeObjectURL(url);
      res({data:c.toDataURL('image/jpeg',PHOTO_Q),w:cw,h:ch});
    };
    img.onerror=rej;img.src=url;
  });
}
function addPhotos(list,isStat){
  var files=[].slice.call(list).filter(function(f){return /^image\//.test(f.type);});
  if(!files.length)return;
  if(isStat){readImg(files[0]).then(function(p){state.statPhoto=p;renderPhotos();});return;}
  var room=MAX_PHOTOS-state.photos.length;
  Promise.all(files.slice(0,room).map(readImg)).then(function(ps){state.photos=state.photos.concat(ps);renderPhotos();});
}
function renderPhotos(){
  var box=document.getElementById('f-photos');
  box.querySelectorAll('.ph-item').forEach(function(x){x.remove();});
  state.photos.forEach(function(p,i){
    var d=document.createElement('div');d.className='ph-item';
    d.innerHTML='<img alt="صورة '+(i+1)+'"><button type="button" aria-label="حذف">×</button>';
    d.querySelector('img').src=p.data;
    d.querySelector('button').addEventListener('click',function(){state.photos.splice(i,1);renderPhotos();});
    box.insertBefore(d,box.lastElementChild);
  });
  var sbox=document.getElementById('f-stat');
  if(sbox){sbox.querySelectorAll('.ph-item').forEach(function(x){x.remove();});
    if(state.statPhoto){var d=document.createElement('div');d.className='ph-item';
      d.innerHTML='<img alt="تصميم الإحصائيات"><button type="button" aria-label="حذف">×</button>';
      d.querySelector('img').src=state.statPhoto.data;
      d.querySelector('button').addEventListener('click',function(){state.statPhoto=null;renderPhotos();});
      sbox.insertBefore(d,sbox.lastElementChild);}}
}
function val(id){var e=document.getElementById(id);return e?e.value.trim():'';}
function lines(id){return val(id).split('\n').map(function(s){return s.trim();}).filter(Boolean);}
function prog(){var c=document.querySelector('#f-prog .f-chip.on');return c?c.getAttribute('data-v'):'';}

function collect(){
  var t=state.type,T=TYPES[t];
  var f={};
  if(t==='convoy'){
    f={title:val('f-title'),date:val('f-date'),time:val('f-time'),place:val('f-place'),map:val('f-map'),
       desc:val('f-desc'),services:val('f-services'),program:lines('f-program').join(' | '),
       team:lines('f-team').join(' | '),reg:val('f-reg')};
    if(!f.title||!f.date||!f.time||!f.place||!f.desc)return {err:'كمل: العنوان، التاريخ، الوقت، المكان، الوصف'};
    if(f.reg&&!/^https:\/\/(docs\.google\.com\/forms|forms\.gle)\//.test(f.reg))return {err:'رابط التسجيل لازم يكون Google Form'};
  }else{
    f={kind:T.label,prog:prog(),title:val('f-title'),date:val('f-date'),place:val('f-place'),desc:val('f-desc')};
    if(!f.title||!f.date||!f.desc)return {err:'كمل: العنوان، التاريخ، الوصف'};
  }
  return {target:T.target,fields:f};
}

function review(){
  var c=collect();
  if(c.err){toast(c.err);return;}
  state.payload=c;
  var rows=[];
  if(c.target==='convoy'){
    rows=[['النوع','قافلة قادمة'],['العنوان',c.fields.title],['التاريخ',c.fields.date],['الوقت',c.fields.time],['المكان',c.fields.place],['الوصف',c.fields.desc]];
    if(c.fields.services)rows.push(['الخدمات',c.fields.services]);
    if(c.fields.reg)rows.push(['التسجيل',c.fields.reg]);
  }else{
    rows=[['النوع',c.fields.kind],['البرنامج',c.fields.prog],['العنوان',c.fields.title],['التاريخ',c.fields.date]];
    if(c.fields.place)rows.push(['المكان',c.fields.place]);
    rows.push(['الوصف',c.fields.desc]);
  }
  var ph='<div class="rv-photos">'+state.photos.map(function(p){return '<img src="'+p.data+'" alt="">';}).join('')+(state.statPhoto?'<img src="'+state.statPhoto.data+'" alt="">' :'')+'</div>';
  formBox.innerHTML='<h2>معاينة المنشور<button class="bk" type="button" id="f-edit">‹ تعديل</button></h2>'+
    '<div class="adm-review"><dl>'+rows.map(function(r){return '<dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd>';}).join('')+'</dl>'+ph+'</div>'+
    '<div class="adm-actions"><button class="btn btn-blue" type="button" id="f-publish">نشر</button><button class="btn btn-ghost" type="button" id="f-back2">تعديل</button></div>'+
    '<div class="adm-prog" id="adm-prog"><div class="bar"><i></i></div><span></span></div>';
  document.getElementById('f-edit').addEventListener('click',function(){openForm(state.type);});
  document.getElementById('f-back2').addEventListener('click',function(){openForm(state.type);});
  document.getElementById('f-publish').addEventListener('click',publish);
}

function toast(msg){
  var t=document.createElement('div');t.className='toast err';t.textContent=msg;document.body.appendChild(t);
  requestAnimationFrame(function(){t.classList.add('show');});
  setTimeout(function(){t.classList.remove('show');setTimeout(function(){t.remove();},400);},2600);
}

function publish(){
  if(!ENDPOINT){toast('النشر لسه قيد التفعيل — السكربت لم يُنشر بعد');return;}
  var btn=document.getElementById('f-publish');btn.disabled=true;
  var prog=document.getElementById('adm-prog');prog.classList.add('on');
  var bar=prog.querySelector('i'),lbl=prog.querySelector('span');
  bar.style.width='25%';lbl.textContent='بنرفع…';
  var body={action:'publish',password:pass(),target:state.payload.target,fields:state.payload.fields,
    photos:state.photos.map(function(p){return p.data;})};
  if(state.statPhoto)body.stat=state.statPhoto.data;
  bar.style.width='55%';
  fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body)})
    .then(function(r){return r.json();})
    .then(function(j){
      if(j&&j.ok){bar.style.width='100%';lbl.textContent='تم';done(j);}
      else{btn.disabled=false;prog.classList.remove('on');toast(j&&j.error==='auth'?'كلمة السر غلط — امسحها وادخل تاني':'النشر فشل: '+(j&&j.error?j.error:'مشكلة اتصال'));}
    })
    .catch(function(){btn.disabled=false;prog.classList.remove('on');toast('مشكلة اتصال — البيانات متحفظة في المعاينة، جرّب تاني');});
}
function done(j){
  var where=state.payload.target==='convoy'?('convoy.html#'+(j.id||'')):'news.html';
  formBox.innerHTML='<div class="adm-done"><div class="ok"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg></div>'+
    '<h2>اتنشر ✅</h2><p>المنشور ظهر على الموقع. ممكن ياخد دقايق قليلة قدام الزوار.</p>'+
    '<div class="adm-actions"><a class="btn btn-blue" href="'+where+'" target="_blank" rel="noopener">شوفه على الموقع</a><button class="btn btn-ghost" type="button" id="f-new">منشور جديد</button></div></div>';
  document.getElementById('f-new').addEventListener('click',function(){formBox.hidden=true;formBox.innerHTML='';});
}
})();
