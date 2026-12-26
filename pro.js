import {collection,getDocs,getCountFromServer} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const B=window.BARQ;
if(!B)throw new Error('core.js غير موجود');
await B.ready();
const db=B.db,au=B.au;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const STAFF=['owner','head','super','monthly','admin'];
const toast=t=>{let e=document.getElementById('ptoast');if(e)e.remove();e=document.createElement('div');e.id='ptoast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),5000)};
const fake=a=>{const e=document.createElement('span');Object.entries(a).forEach(([k,v])=>e.setAttribute(k,v));e.style.display='none';document.body.appendChild(e);e.click();e.remove()};
B.register({id:'p_fade',name:'🌊 انتقال ناعم بين الصفحات',desc:'كل صفحة تظهر بانسدال هادئ بدل القفز المفاجئ',fields:[]});
B.register({id:'p_ptr',name:'⬇️ اسحب للتحديث',desc:'اسحب الصفحة للأسفل وهي في الأعلى لتحديث المحتوى',fields:[]});
B.register({id:'p_swipe',name:'👈 سحب من الحافة لفتح القائمة',desc:'اسحب من حافة الشاشة اليمنى لفتح القائمة، ومن القائمة لإغلاقها',fields:[]});
B.register({id:'p_egg',name:'🏆 سرّ الشعار',desc:'اضغط على شعار الموقع 7 مرات واكتشف مفاجأة ذهبية',fields:[]});
B.register({id:'p_shake',name:'📳 هزّ الجوال لاقتراح عمل',desc:'هزة قوية تفتح لك عملاً عشوائياً',defOn:false,fields:[]});
B.register({id:'p_audit',name:'🩺 صحة الموقع (للإدارة)',desc:'فحص جودة المحتوى + حالة السيرفر السحابي (آخر صرف مكافآت وآخر نسخة احتياطية)',fields:[{k:'srv',label:'رابط السيرفر السحابي (https://barq-server....workers.dev)',type:'text',def:''}]});
const st=document.createElement('style');
st.textContent=`@keyframes pfade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
#ptoast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);z-index:268;background:#222;color:#fff;border:1px solid var(--line);padding:10px 16px;border-radius:16px;font-size:14px;max-width:90%;text-align:center;line-height:1.8}
#pptr{position:fixed;top:-50px;left:50%;margin-left:-22px;width:44px;height:44px;border-radius:50%;background:var(--card);border:1px solid var(--line);display:grid;place-items:center;font-size:20px;z-index:60;transition:transform .15s}
#pshk{position:fixed;bottom:300px;left:10px;z-index:40;padding:8px 12px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:inherit;font:inherit;font-size:12px}
.ph{position:fixed;inset:0;z-index:92;background:#0b0b0bf7;overflow:auto;max-width:640px;margin:auto;padding-bottom:70px}
.ph .lbh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;font-size:20px;position:sticky;top:0;background:#0b0b0bf7;z-index:2}
.ph .lbh button{font-size:24px;padding:4px 10px;color:inherit;background:none;border:0}
.ph h2{font-size:18px;margin:14px 16px 8px}.ph .it{margin:0 16px 8px;padding:10px 12px;background:var(--card);border:1px solid var(--line);border-radius:14px;display:flex;justify-content:space-between;gap:8px;align-items:center}
.ph .ok2{color:#4ade80}.ph .bad{color:#fca5a5}`;
document.head.appendChild(st);
const fs=document.createElement('style');document.head.appendChild(fs);
function css(){fs.textContent=B.on('p_fade')?'#app>*{animation:pfade .28s ease both}':''}
let t0=null,py=0;
document.addEventListener('touchstart',e=>{
const t=e.touches[0];t0={x:t.clientX,y:t.clientY};py=0;
},{passive:true});
document.addEventListener('touchmove',e=>{
if(!t0)return;const t=e.touches[0],dy=t.clientY-t0.y;
if(B.on('p_ptr')&&scrollY<=0&&dy>0&&Math.abs(t.clientX-t0.x)<60&&!document.getElementById('rdv')&&!document.body.classList.contains('dopen')&&!document.querySelector('.lbo,.pmo,.so,.xo,.mo,.r1,.r2h,.wo,.cfo,.ago,.amo,.ph')){
py=dy;let p=document.getElementById('pptr');if(!p){p=document.createElement('div');p.id='pptr';p.textContent='⬇️';document.body.appendChild(p)}
p.style.transform='translateY('+Math.min(120,dy*.6+50)+'px)';p.textContent=dy>110?'🔄':'⬇️';
}
},{passive:true});
document.addEventListener('touchend',e=>{
const p=document.getElementById('pptr');
if(p){p.remove();if(py>110){const on=document.querySelector('#dr .di.on');on?on.click():fake({'data-v':'home'});toast('🔄 تم التحديث')}}
if(t0&&B.on('p_swipe')){
const t=e.changedTouches[0],dx=t.clientX-t0.x,dy=Math.abs(t.clientY-t0.y);
if(dy<50){
if(!document.body.classList.contains('dopen')&&t0.x>innerWidth-26&&dx<-70&&document.documentElement.dir!=='ltr'){const m=document.getElementById('mb');if(m)m.click()}
else if(document.body.classList.contains('dopen')&&dx>70){const c=document.getElementById('cx');if(c)c.click()}
}
}
t0=null;py=0;
},{passive:true});
let taps=0,tt=0;
document.addEventListener('click',e=>{
if(!B.on('p_egg')||!e.target.closest('header .logo'))return;
taps++;clearTimeout(tt);tt=setTimeout(()=>taps=0,3000);
if(taps>=7){taps=0;const g=ls('p_gold')!=='1';ls('p_gold',g?'1':'0');gold();if(g){if(B.confetti)B.confetti();toast('🏆 اكتشفت السرّ! تفعّل الوضع الذهبي ✨')}else toast('رجع اللون العادي')}
});
function gold(){if(B.on('p_egg')&&ls('p_gold')==='1')document.body.style.setProperty('--ac','#facc15');else document.body.style.removeProperty('--ac')}
let shk=0,motion=false;
function onMotion(e){
const a=e.accelerationIncludingGravity;if(!a)return;
const m=Math.sqrt((a.x||0)**2+(a.y||0)**2+(a.z||0)**2);
if(m>28&&Date.now()-shk>2500&&B.on('p_shake')&&au.currentUser){shk=Date.now();randomManga()}
}
async function randomManga(){
const L=(await getDocs(collection(db,'manga'))).docs;if(!L.length)return;
const d=L[Math.floor(Math.random()*L.length)];toast('📳 اقتراح الهزّة: '+(d.data().title||''));
fake({'data-m':d.id});
}
function shakeBtn(){
let b=document.getElementById('pshk');
const need=B.on('p_shake')&&typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function'&&!motion;
if(need){if(!b){b=document.createElement('button');b.id='pshk';b.textContent='📳 فعّل الهزّ';b.onclick=async()=>{try{const r=await DeviceMotionEvent.requestPermission();if(r==='granted'){motion=true;addEventListener('devicemotion',onMotion);b.remove()}}catch(x){alert('ما تقدر تفعّل الهزّ على هذا الجهاز')}};document.body.appendChild(b)}}
else if(b)b.remove();
if(B.on('p_shake')&&!motion&&typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission!=='function'){motion=true;addEventListener('devicemotion',onMotion)}
}
let ov=null;
async function audit(){
if(!ov)return;
ov.innerHTML='<div class="lbh"><button id="pax" aria-label="إغلاق">✕</button><b>🩺 صحة الموقع</b><span style="width:44px"></span></div><div class="box">⏳ جارٍ الفحص…</div>';
let h='<div class="lbh"><button id="pax" aria-label="إغلاق">✕</button><b>🩺 صحة الموقع</b><span style="width:44px"></span></div>';
const srv=String(B.get('p_audit','srv')||'').replace(/\/$/,'');
h+='<h2>☁️ السيرفر السحابي</h2>';
if(!/^https:\/\//.test(srv))h+='<div class="box">ما ربطت السيرفر بعد. حط رابطه من ⚙️ التحكم بالإضافات ثم 🩺 صحة الموقع.</div>';
else{try{const r=await fetch(srv+'/health'),j=await r.json(),f=o=>o?new Date(o.t).toLocaleString('ar')+' — '+esc(typeof o.v==='string'?o.v:JSON.stringify(o.v)):'ما اشتغل بعد';h+=`<div class="it"><span class="ok2">✅ السيرفر شغّال</span></div><div class="it"><span>آخر صرف مكافآت</span><span>${f(j.weekly)}</span></div><div class="it"><span>آخر نسخة احتياطية</span><span>${f(j.backup)}</span></div>`}catch(e){h+='<div class="it"><span class="bad">❌ السيرفر لا يستجيب</span></div>'}}
try{
const [ms,cs,rc]=await Promise.all([getDocs(collection(db,'manga')),getDocs(collection(db,'chapters')),getCountFromServer(collection(db,'reports')).catch(()=>null)]);
const M=ms.docs.map(d=>({id:d.id,...d.data()})),C=cs.docs.map(d=>({id:d.id,...d.data()}));
const cnt={};C.forEach(c=>cnt[c.mangaId]=(cnt[c.mangaId]||0)+1);
const issues=[];
M.forEach(m=>{const p=[];if(!m.cover)p.push('بدون غلاف');if(!m.desc)p.push('بدون وصف');if(!m.genre)p.push('بدون تصنيف');if(!cnt[m.id])p.push('بدون فصول');if(p.length)issues.push({id:m.id,t:m.title,p:p.join('، ')})});
const T={};M.forEach(m=>{const k=String(m.title||'').trim().toLowerCase();(T[k]=T[k]||[]).push(m)});
Object.values(T).filter(a=>a.length>1).forEach(a=>issues.push({id:a[0].id,t:a[0].title,p:'عنوان مكرر ('+a.length+')'}));
const N={};C.forEach(c=>{const k=c.mangaId+'|'+c.num;N[k]=(N[k]||0)+1});
const dupC=Object.entries(N).filter(([k,v])=>v>1).length,thin=C.filter(c=>(c.pages||[]).length<3).length;
h+=`<h2>📚 جودة المحتوى</h2><div class="it"><span>الأعمال</span><b>${M.length}</b></div><div class="it"><span>الفصول</span><b>${C.length}</b></div><div class="it"><span>أرقام فصول مكررة</span><b class="${dupC?'bad':'ok2'}">${dupC}</b></div><div class="it"><span>فصول بأقل من 3 صفحات</span><b class="${thin?'bad':'ok2'}">${thin}</b></div><div class="it"><span>بلاغات تنتظر</span><b class="${rc&&rc.data().count?'bad':'ok2'}">${rc?rc.data().count:'؟'}</b></div>`;
h+='<h2>⚠️ أعمال تحتاج تعديل</h2>'+(issues.map(i=>`<div class="it"><div><b>${esc(i.t)}</b><div class="cap">${esc(i.p)}</div></div><button class="sm" data-pm="${i.id}">فتح</button></div>`).join('')||'<div class="box ok2">✅ كل الأعمال سليمة</div>');
}catch(e){h+='<div class="box bad">تعذر فحص المحتوى: '+esc(e.code||e.message)+'</div>'}
if(ov)ov.innerHTML=h;
}
function open(){
document.body.classList.remove('dopen');
if(!ov){
ov=document.createElement('div');ov.className='ph';
ov.addEventListener('click',e=>{
if(e.target.closest('#pax')){ov.remove();ov=null;return}
const b=e.target.closest('[data-pm]');if(b){const id=b.dataset.pm;ov.remove();ov=null;fake({'data-m':id})}
});
}
document.body.appendChild(ov);audit();
}
function addBtn(){
const dr=document.getElementById('dr');
if(!dr||document.getElementById('phbtn')||!B.on('p_audit')||!B.me||!STAFF.includes(B.me.role))return;
const b=document.createElement('button');b.className='di';b.id='phbtn';
b.innerHTML='<span>🩺</span>صحة الموقع';
const cap=dr.querySelector('.cap');
if(cap)dr.insertBefore(b,cap);else dr.appendChild(b);
}
document.addEventListener('click',e=>{if(e.target.closest('#phbtn'))open()});
const dr=document.getElementById('dr');
if(dr)new MutationObserver(addBtn).observe(dr,{childList:true});
function tick(){css();gold();shakeBtn();addBtn();const b=document.getElementById('phbtn');if(b&&!B.on('p_audit'))b.remove()}
B.onChange(tick);
setInterval(tick,3000);
tick();
