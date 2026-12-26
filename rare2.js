import {collection,getDocs,query,where} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const B=window.BARQ;
if(!B)throw new Error('core.js غير موجود');
await B.ready();
const db=B.db,au=B.au;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const uid=()=>au.currentUser&&au.currentUser.uid;
const dayN=()=>Math.floor(Date.now()/864e5);
const tmv=t=>t&&t.seconds?t.seconds*1000:(+t||0);
const toast=t=>{let e=document.getElementById('r2toast');if(e)e.remove();e=document.createElement('div');e.id='r2toast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),6000)};
B.register({id:'r_eta',name:'📈 متى أنهي هذا العمل؟',desc:'في صفحة كل عمل: تقدمك وتوقع موعد إنهائك حسب سرعتك',fields:[]});
B.register({id:'r_next',name:'⏳ عدّاد الفصل القادم',desc:'يتوقع موعد نزول الفصل الجديد من متوسط فترات النزول السابقة',fields:[]});
B.register({id:'r_lens',name:'👁️ عدسة القراءة',desc:'تعتّم أعلى وأسفل الشاشة وتترك شريطاً مضيئاً للتركيز على السطر',defOn:false,fields:[{k:'h',label:'ارتفاع الشريط المضيء (بكسل)',type:'num',def:240}]});
B.register({id:'r_ai',name:'✨ ملخص ذكي للعمل',desc:'ملخص بالإيموجي أو ملخص بدون حرق (يحتاج المساعد الذكي)',fields:[]});
B.register({id:'r_sp',name:'🛡️ درع الحرق التلقائي',desc:'يضبّب التعليقات اللي فيها كلمات حرق حتى تضغط عليها',defOn:false,fields:[{k:'w',label:'الكلمات (بفواصل)',type:'area',def:'مات,يموت,موته,قتل,ينتحر,خيانة,النهاية,الخاتمة,spoiler,حرق'}]});
B.register({id:'r_fam',name:'👨‍👩‍👧 وضع العائلة',desc:'يخفي الأعمال المناسبة للكبار برمز سري (يفعّله كل عضو لنفسه من 🎁 نادرات 2)',fields:[{k:'age',label:'يُخفى ما كان عمره المناسب يساوي أو يزيد عن',type:'num',def:16}]});
B.register({id:'r_theme',name:'🎨 ثيمي بكود',desc:'صمّم لونك واستدارة موقعك وشاركها بكود قصير',fields:[]});
B.register({id:'r_pet',name:'🐣 رفيق القراءة',desc:'حيوان أليف يكبر كل ما قرأت فصولاً أكثر ويحزن لو غبت',fields:[]});
B.register({id:'r_conf',name:'🎊 احتفالات',desc:'قصاصات ملونة عند استلام مكافآت المهام',fields:[]});
B.register({id:'r_quote',name:'🖼️ بطاقة اقتباس من التعليقات',desc:'زر على كل تعليق يحوّله لصورة جميلة تشاركها',fields:[]});
const st=document.createElement('style');
st.textContent=`#r2toast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);z-index:267;background:#222;color:#fff;border:1px solid var(--line);padding:10px 16px;border-radius:16px;font-size:14px;max-width:90%;text-align:center;line-height:1.8}
.r2c{margin:8px 16px;padding:12px 14px;background:var(--card);border:1px solid var(--line);border-radius:16px;display:grid;gap:8px;line-height:1.8;font-size:14px}
.r2c button{padding:8px 12px;border-radius:12px;border:1px solid var(--line);background:none;color:inherit;font:inherit;font-size:13px}
.r2sp{filter:blur(7px);cursor:pointer}
#r2lens{position:fixed;bottom:190px;left:14px;z-index:40;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:inherit;font-size:20px}
#r2lensov{position:fixed;inset:0;z-index:30;pointer-events:none;background:rgba(0,0,0,.78)}
#r2pet{position:fixed;bottom:250px;left:10px;z-index:39;font-size:34px;background:none;border:0;animation:r2b 2.2s ease-in-out infinite;filter:drop-shadow(0 4px 6px #0008)}
@keyframes r2b{50%{transform:translateY(-6px)}}
#r2lock{position:fixed;inset:0;z-index:305;background:#000;color:#fff;display:grid;place-items:center;text-align:center;padding:24px}
#r2lock>div{display:grid;gap:14px;max-width:340px}#r2lock button{padding:12px;border-radius:14px;border:0;background:var(--ac);color:#fff;font:inherit;font-weight:700}
#r2pop{position:fixed;inset:0;z-index:303;background:#000a;display:grid;place-items:center;padding:20px}#r2pop>div{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:18px;max-width:360px;width:100%;display:grid;gap:10px;text-align:center}
.r2h{position:fixed;inset:0;z-index:91;background:#0b0b0bf7;overflow:auto;max-width:640px;margin:auto;padding-bottom:70px}
.r2h .lbh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;font-size:20px;position:sticky;top:0;background:#0b0b0bf7;z-index:2}
.r2h .lbh button{font-size:24px;padding:4px 10px;color:inherit;background:none;border:0}
.r2h .tl{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:0 16px}
.r2h .tl button{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px 4px;color:inherit;font:inherit;display:grid;gap:6px;font-size:14px}.r2h .tl span{font-size:30px}
.r2h .mt{display:grid;gap:10px;margin:0 16px 10px;padding:12px;background:var(--card);border:1px solid var(--line);border-radius:16px}`;
document.head.appendChild(st);
const fake=a=>{const e=document.createElement('span');Object.entries(a).forEach(([k,v])=>e.setAttribute(k,v));e.style.display='none';document.body.appendChild(e);e.click();e.remove()};
let RC=null,RT=0;
async function ownReads(){if(!uid())return [];if(RC&&Date.now()-RT<6e4)return RC;RC=(await getDocs(query(collection(db,'reads'),where('uid','==',uid())))).docs.map(d=>d.data());RT=Date.now();return RC}
let MG=null;const mgMap=async()=>{if(!MG){MG={};(await getDocs(collection(db,'manga'))).docs.forEach(d=>{MG[d.id]={id:d.id,...d.data()}})}return MG};
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
function confetti(){
const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;z-index:400;pointer-events:none';c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);
const x=c.getContext('2d'),P=Array.from({length:130},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.5,r:4+Math.random()*6,vx:(Math.random()-.5)*5,vy:2+Math.random()*5,c:['#f43f5e','#f59e0b','#10b981','#3b82f6','#a855f7','#facc15'][Math.floor(Math.random()*6)],a:Math.random()*6}));
const t0=Date.now();
(function f(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.a+=.15;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r,-p.r/2,p.r*2,p.r);x.restore()});if(Date.now()-t0<2600)requestAnimationFrame(f);else c.remove()})();
}
B.confetti=confetti;
const CARD={};let busyCard=false;
async function mangaCard(){
const bar=document.querySelector('.acts3'),fav=bar&&bar.querySelector('[data-fav]');
if(!bar||!fav||!uid())return;
const mid=fav.dataset.fav,old=document.getElementById('r2card');
if(old&&old.dataset.mid===mid)return;
if(old)old.remove();
if(busyCard)return;
const want=B.on('r_eta')||B.on('r_next')||(B.on('r_ai')&&B.studio);
if(!want)return;
busyCard=true;
try{
let c=CARD[mid];
if(!c||Date.now()-c.t>6e4){
const chs=(await getDocs(query(collection(db,'chapters'),where('mangaId','==',mid)))).docs.map(d=>({id:d.id,t:tmv(d.data().created)})).sort((a,b)=>a.t-b.t);
const rs=await ownReads(),ids=new Set(chs.map(x=>x.id)),R=rs.filter(x=>ids.has(x.cid)),rd=new Set(R.map(x=>x.cid)),left=chs.length-rd.size,pace=R.filter(x=>x.d>=dayN()-14).length/14;
const L=[];
if(B.on('r_eta')&&chs.length)L.push('📈 قرأت '+rd.size+' من '+chs.length+' فصل'+(left>0?(pace>0?' · بمعدلك ('+pace.toFixed(1)+' فصل باليوم) تخلصه خلال ~'+Math.ceil(left/pace)+' يوم':' · ابدأ القراءة لنحسب موعد إنهائك'):' · 🎉 خلصت العمل!'));
if(B.on('r_next')&&chs.length>=3&&((document.querySelector('.mh')||{}).textContent||'').includes('مستمرة')){
const T=chs.map(x=>x.t).filter(Boolean).slice(-7),G=[];for(let i=1;i<T.length;i++)G.push((T[i]-T[i-1])/864e5);
if(G.length){const av=G.reduce((a,b)=>a+b,0)/G.length,rem=(T[T.length-1]+av*864e5-Date.now())/864e5;L.push(rem>0?'⏳ الفصل القادم متوقع بعد ~'+Math.ceil(rem)+' يوم (ينزل فصل كل ~'+av.toFixed(1)+' يوم)':'⏳ الفصل القادم تأخر عن موعده المتوقع (المعتاد فصل كل ~'+av.toFixed(1)+' يوم)')}
}
c=CARD[mid]={t:Date.now(),L};
}
const ai=B.on('r_ai')&&B.studio;
if(c.L.length||ai){
const el=document.createElement('div');el.id='r2card';el.dataset.mid=mid;el.className='r2c';
el.innerHTML=c.L.map(x=>`<div>${esc(x)}</div>`).join('')+(ai?'<div style="display:flex;gap:8px;flex-wrap:wrap"><button data-ai="emoji">✨ ملخص بالإيموجي</button><button data-ai="safe">🛡️ ملخص بدون حرق</button></div><div id="r2ai"></div>':'');
const b2=document.querySelector('.acts3');if(b2)b2.after(el);
}
}catch(e){}
busyCard=false;
}
document.addEventListener('click',async e=>{
const a=e.target.closest('[data-ai]');
if(a){
const o=document.getElementById('r2ai');if(!o)return;o.textContent='⏳ …';
const t=(document.querySelector('.mh h1')||{}).textContent||'',d=(document.querySelector('.desc')||{}).textContent||'',g=[...document.querySelectorAll('.gchips span')].map(x=>x.textContent).join('، ');
try{
const out=await B.studio.ai([{role:'system',content:a.dataset.ai==='emoji'?'لخّص فكرة العمل التالي بالإيموجي فقط (من 8 إلى 14 إيموجي) بدون أي كلمة وبدون حرق للأحداث.':'اكتب ملخصاً عربياً من جملتين للعمل التالي بدون أي حرق للأحداث ولا ذكر لنهاية أو مصير أي شخصية.'},{role:'user',content:'العمل: '+t+'\nالتصنيفات: '+g+'\nالوصف: '+d.slice(0,700)}],400);
o.textContent=out;
}catch(er){o.textContent='تعذر: '+(er.message||er.code)}
return;
}
const cl=e.target.closest('[data-cl]');
if(cl&&B.on('r_conf'))setTimeout(confetti,700);
const q=e.target.closest('.r2q');
if(q){makeQuote(q.closest('.cm'));return}
if(e.target.closest('#r2lens')){ls('r2l',ls('r2l')==='1'?'0':'1');lens();return}
if(e.target.closest('#r2pet'))return petPop();
if(e.target.closest('#r2hub'))return openHub();
const sp=e.target.closest('.r2sp');if(sp){sp.classList.remove('r2sp');sp.dataset.rv='1'}
});
function lens(){
let b=document.getElementById('r2lens'),o=document.getElementById('r2lensov');
const rd=!!document.getElementById('rdv');
if(!B.on('r_lens')||!rd){if(b)b.remove();if(o)o.remove();return}
if(!b){b=document.createElement('button');b.id='r2lens';b.textContent='👁️';b.setAttribute('aria-label','عدسة القراءة');document.body.appendChild(b)}
if(ls('r2l')==='1'){
const h=Math.max(100,N('r_lens','h')||240);
if(!o){o=document.createElement('div');o.id='r2lensov';document.body.appendChild(o)}
const m=`linear-gradient(#000 0,#000 calc(50% - ${h/2}px),transparent calc(50% - ${h/2}px),transparent calc(50% + ${h/2}px),#000 calc(50% + ${h/2}px),#000 100%)`;
o.style.webkitMaskImage=m;o.style.maskImage=m;
}else if(o)o.remove();
}
const N=(id,k)=>+B.get(id,k)||0;
async function makeQuote(cm){
if(!cm)return;
const tx=((cm.querySelector('p')||{}).textContent||'').trim().slice(0,280);if(!tx)return toast('ما في نص بهالتعليق');
const au2=((cm.querySelector('.nm i')||cm.querySelector('.nm')||{}).textContent||'').trim(),ttl=((document.querySelector('.mh h1')||{}).textContent||'MANGA BARQ').trim();
try{await document.fonts.ready}catch(e){}
const c=document.createElement('canvas');c.width=1080;c.height=1080;const x=c.getContext('2d');
const ac=getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||'#8b5cf6';
const g=x.createLinearGradient(0,0,1080,1080);g.addColorStop(0,ac);g.addColorStop(1,'#050508');x.fillStyle=g;x.fillRect(0,0,1080,1080);
x.direction='rtl';x.textAlign='center';x.fillStyle='#ffffff33';x.font='bold 340px Tajawal,serif';x.fillText('”',540,360);
x.fillStyle='#fff';x.font='bold 56px Tajawal,sans-serif';
const W=tx.split(/\s+/),lines=[];let cur='';W.forEach(w=>{const t=cur?cur+' '+w:w;if(x.measureText(t).width>880&&cur){lines.push(cur);cur=w}else cur=t});if(cur)lines.push(cur);
const L=lines.slice(0,9),y0=480-(L.length-1)*40;L.forEach((l,i)=>x.fillText(l,540,y0+i*84));
x.font='bold 44px Tajawal,sans-serif';x.fillStyle='#ffffffcc';x.fillText('— '+au2,540,880);
x.font='34px Tajawal,sans-serif';x.fillStyle='#ffffff99';x.fillText(ttl+' · MANGA BARQ',540,1000);
c.toBlob(async bl=>{
const f=new File([bl],'barq-quote.png',{type:'image/png'});
if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]})}catch(e){}}
else{const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='barq-quote.png';a.click()}
});
}
const STG=[[0,'🥚','بيضة'],[5,'🐣','كتكوت'],[20,'🐥','فرخ'],[60,'🦉','بومة'],[150,'🦊','ثعلب'],[400,'🐉','تنين']];
async function pet(){
let p=document.getElementById('r2pet');
if(!B.on('r_pet')||!uid()){if(p)p.remove();return}
const rs=await ownReads(),n=rs.length,last=rs.reduce((a,x)=>Math.max(a,x.d),0),hungry=last&&dayN()-last>=2;
let i=0;STG.forEach((s,k)=>{if(n>=s[0])i=k});
if(!p){p=document.createElement('button');p.id='r2pet';p.setAttribute('aria-label','رفيق القراءة');document.body.appendChild(p)}
p.textContent=STG[i][1]+(hungry?'😢':'');
p.dataset.i=i;p.dataset.n=n;p.dataset.h=hungry?'1':'';
}
function petPop(){
const p=document.getElementById('r2pet');if(!p)return;
const i=+p.dataset.i,n=+p.dataset.n,nx=STG[i+1],nm=ls('r2pn')||'برقي';
const o=document.createElement('div');o.id='r2pop';
o.innerHTML=`<div><div style="font-size:64px">${STG[i][1]}</div><b>${esc(nm)} (${STG[i][2]})</b><div>${p.dataset.h?'😢 جوعان! ما قرأت من يومين. اقرأ فصلاً يفرح.':'😊 مبسوط ومشبع!'}</div><div class="cap">${nx?'باقي '+(nx[0]-n)+' فصل ويتحول إلى '+nx[1]+' '+nx[2]:'وصل لأعلى مرحلة 🐉'}</div><input id="r2pn" maxlength="14" placeholder="غيّر اسمه" value="${esc(nm)}"><button class="b" id="r2ps">حفظ الاسم</button><button class="b g" id="r2px">إغلاق</button></div>`;
document.body.appendChild(o);
o.addEventListener('click',ev=>{if(ev.target.closest('#r2ps'))ls('r2pn',o.querySelector('#r2pn').value.trim()||'برقي');if(ev.target.closest('#r2ps')||ev.target.closest('#r2px')||ev.target===o)o.remove()});
}
function spoil(){
const on=B.on('r_sp'),ws=String(B.get('r_sp','w')||'').split(/[,\n،]/).map(s=>s.trim().toLowerCase()).filter(Boolean);
document.querySelectorAll('.cm p').forEach(p=>{
if(!on){if(p.classList.contains('r2sp'))p.classList.remove('r2sp');return}
if(p.dataset.rv)return;
const t=p.textContent.toLowerCase();
if(ws.some(w=>t.includes(w)))p.classList.add('r2sp');
});
}
function quoteBtns(){
if(!B.on('r_quote')){document.querySelectorAll('.r2q').forEach(x=>x.remove());return}
document.querySelectorAll('.cm .acts').forEach(a=>{if(!a.querySelector('.r2q')){const b=document.createElement('button');b.className='vb r2q';b.textContent='🖼️';b.setAttribute('aria-label','بطاقة');a.appendChild(b)}});
}
let HID=null;
async function fam(){
let S=null;try{S=JSON.parse(ls('r_fam')||'null')}catch(e){}
const lk=document.getElementById('r2lock');
if(!B.on('r_fam')||!S||!S.on||sessionStorage.getItem('r_famu')==='1'){if(lk)lk.remove();document.querySelectorAll('[data-fh]').forEach(e=>{e.style.display='';e.removeAttribute('data-fh')});return}
if(!HID||Date.now()-HID.t>12e4){const thr=N('r_fam','age')||16;HID={t:Date.now(),s:new Set(Object.values(await mgMap()).filter(m=>(+m.age||0)>=thr).map(m=>m.id)),T:new Set(Object.values(await mgMap()).filter(m=>(+m.age||0)>=thr).map(m=>m.title))}}
document.querySelectorAll('#app [data-m]').forEach(e=>{if(HID.s.has(e.dataset.m)){e.style.display='none';e.setAttribute('data-fh','1')}});
const t=((document.querySelector('.mh h1')||{}).textContent||'').trim();
if(t&&HID.T.has(t)){if(!lk){const d=document.createElement('div');d.id='r2lock';d.innerHTML='<div><div style="font-size:56px">🔒</div><b>هذا العمل مخفي بوضع العائلة</b><button id="r2back">رجوع للرئيسية</button></div>';document.body.appendChild(d);d.querySelector('#r2back').onclick=()=>{d.remove();fake({'data-v':'home'})}}}
else if(lk)lk.remove();
}
const hsl=(h,s,l)=>{s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12,c=l-a*Math.max(Math.min(k-3,9-k,1),-1);return Math.round(255*c).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)};
let ov=null,sec=null,TH={h:260,s:90,l:66,r:16};
const SEC={
theme:()=>`<div class="mt"><b>🎨 صمّم ثيمك</b><label class="cap">اللون (درجة)</label><input type="range" id="t_h" min="0" max="360" value="${TH.h}"><label class="cap">التشبّع</label><input type="range" id="t_s" min="20" max="100" value="${TH.s}"><label class="cap">السطوع</label><input type="range" id="t_l" min="35" max="75" value="${TH.l}"><label class="cap">استدارة الموقع</label><input type="range" id="t_r" min="0" max="30" value="${TH.r}"><div id="t_pv" style="height:46px;border-radius:${TH.r}px;background:${hsl(TH.h,TH.s,TH.l)}"></div><button class="b" id="t_ap">✅ طبّق على موقعي</button><button class="b g" id="t_cp">📋 انسخ كود ثيمي</button><input id="t_in" placeholder="الصق كود ثيم صديقك هنا"><button class="b g" id="t_im">استيراد الكود</button></div>`,
fam:()=>{let S=null;try{S=JSON.parse(ls('r_fam')||'null')}catch(e){}return S&&S.on?`<div class="mt"><b>🛡️ وضع العائلة مفعّل</b><input id="f_p" type="password" inputmode="numeric" maxlength="6" placeholder="الرمز السري"><button class="b g" id="f_tmp">فتح مؤقت (هذه الجلسة)</button><button class="b g" id="f_off">إيقاف الوضع نهائياً</button></div>`:`<div class="mt"><b>🛡️ وضع العائلة</b><div class="cap">يخفي الأعمال المناسبة للكبار عن هذا الجهاز، ولا يُفتح إلا بالرمز.</div><input id="f_p" type="password" inputmode="numeric" maxlength="6" placeholder="اختر رمزاً من 4 أرقام"><button class="b" id="f_on">تفعيل</button></div>`}
};
function draw(){
if(!ov)return;
let h=`<div class="lbh"><button id="r2x" aria-label="${sec?'رجوع':'إغلاق'}">${sec?'→':'✕'}</button><b>🎁 نادرات 2</b><span style="width:44px"></span></div>`;
if(!sec)h+=`<div class="tl">${B.on('r_theme')?'<button data-q="theme"><span>🎨</span>ثيمي بكود</button>':''}${B.on('r_fam')?'<button data-q="fam"><span>🛡️</span>وضع العائلة</button>':''}</div>`;
else h+=SEC[sec]();
ov.innerHTML=h;
}
function openHub(){
document.body.classList.remove('dopen');
if(!ov){
ov=document.createElement('div');ov.className='r2h';
ov.addEventListener('click',async e=>{
const t=e.target;
if(t.closest('#r2x')){if(sec){sec=null;draw()}else{ov.remove();ov=null}return}
const q=t.closest('[data-q]');if(q){sec=q.dataset.q;return draw()}
const v=id=>{const x=ov.querySelector('#'+id);return x?x.value:''};
try{
if(t.closest('#t_ap')){const hx=hsl(TH.h,TH.s,TH.l);ls('ac',hx);document.documentElement.style.setProperty('--ac',hx);ls('r_rad',String(TH.r));document.documentElement.style.setProperty('--rad',TH.r+'px');return toast('🎨 تم تطبيق ثيمك')}
if(t.closest('#t_cp')){const c=btoa(JSON.stringify({a:hsl(TH.h,TH.s,TH.l),r:TH.r}));await navigator.clipboard.writeText(c);return toast('📋 تم نسخ الكود: '+c.slice(0,18)+'…')}
if(t.closest('#t_im')){try{const o=JSON.parse(atob(v('t_in').trim()));if(!/^#[0-9a-f]{6}$/i.test(o.a))throw 0;ls('ac',o.a);document.documentElement.style.setProperty('--ac',o.a);if(o.r>=0&&o.r<=30){ls('r_rad',String(o.r));document.documentElement.style.setProperty('--rad',o.r+'px')}toast('✅ تم تطبيق الثيم')}catch(x){alert('الكود غير صحيح')}return}
if(t.closest('#f_on')){const p=v('f_p').trim();if(!/^\d{4,6}$/.test(p))return alert('الرمز من 4 إلى 6 أرقام');ls('r_fam',JSON.stringify({on:1,h:await sha(p)}));sessionStorage.removeItem('r_famu');toast('🛡️ تم تفعيل وضع العائلة');sec=null;fam();return draw()}
if(t.closest('#f_off')||t.closest('#f_tmp')){const S=JSON.parse(ls('r_fam')||'{}');if(await sha(v('f_p').trim())!==S.h)return alert('الرمز غير صحيح');if(t.closest('#f_off')){ls('r_fam','null');toast('تم إيقاف وضع العائلة')}else{sessionStorage.setItem('r_famu','1');toast('🔓 مفتوح لهذه الجلسة')}sec=null;fam();return draw()}
}catch(er){alert('تعذر التنفيذ: '+(er.message||er.code))}
});
ov.addEventListener('input',e=>{
const m={t_h:'h',t_s:'s',t_l:'l',t_r:'r'}[e.target.id];if(!m)return;
TH[m]=+e.target.value;const p=ov.querySelector('#t_pv');if(p){p.style.background=hsl(TH.h,TH.s,TH.l);p.style.borderRadius=TH.r+'px'}
});
}
document.body.appendChild(ov);sec=null;draw();
}
function addBtn(){
const dr=document.getElementById('dr');
if(!dr||document.getElementById('r2hub'))return;
const b=document.createElement('button');b.className='di';b.id='r2hub';
b.innerHTML='<span>🎁</span>نادرات 2';
const cap=dr.querySelector('.cap');
if(cap)dr.insertBefore(b,cap);else dr.appendChild(b);
}
async function tick(){
addBtn();lens();spoil();quoteBtns();
try{await mangaCard();await pet();await fam()}catch(e){}
}
if(ls('r_rad'))document.documentElement.style.setProperty('--rad',ls('r_rad')+'px');
const dr=document.getElementById('dr');
if(dr)new MutationObserver(addBtn).observe(dr,{childList:true});
let tm=0;
new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(tick,250)}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
B.onChange(tick);
onAuthStateChanged(au,()=>{RC=null;setTimeout(tick,800)});
setInterval(tick,4000);
tick();
