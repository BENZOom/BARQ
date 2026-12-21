import {getApp,getApps} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged,signOut} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,getDocs,getCountFromServer,query,where,doc,getDoc,setDoc,addDoc,deleteDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const STAFF=['owner','head','super','monthly','admin'];
const DAY=864e5,today=()=>Math.floor(Date.now()/DAY);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){}};
let db=null,au=null,me=null,CF={},ov=null,DP=null,IDEAS=[];
const st=document.createElement('style');
st.textContent=`html.lite *{animation:none!important;transition:none!important}html.lite #bgl{display:none!important}
#mtov{position:fixed;inset:0;z-index:300;background:#000;color:#fff;display:grid;place-items:center;text-align:center;padding:24px}
#mtov .in{max-width:420px;display:grid;gap:14px}#mtov h1{font-size:30px;margin:0}#mtov p{line-height:1.9;color:#ccc;white-space:pre-wrap}
#mtov button{padding:12px 20px;border-radius:12px;border:0;background:var(--ac,#8b5cf6);color:#fff;font:inherit;font-weight:700}
#mtbar{position:fixed;top:0;left:0;right:0;z-index:250;background:#b91c1c;color:#fff;text-align:center;font-size:13px;padding:4px}
#urbar{position:sticky;top:0;z-index:45;display:flex;align-items:center;gap:8px;justify-content:space-between;padding:8px 14px;color:#fff;font-size:14px}
#urbar button{background:none;border:0;color:#fff;font-size:18px}
#ofbar{position:fixed;bottom:0;left:0;right:0;z-index:250;background:#444;color:#fff;text-align:center;padding:6px;font-size:13px}
#totop{position:fixed;bottom:80px;left:14px;z-index:40;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:inherit;font-size:20px;display:none}
#xtoast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);z-index:260;background:#222;color:#fff;border:1px solid var(--line);padding:10px 16px;border-radius:14px;font-size:14px;max-width:90%;text-align:center}
.xo{position:fixed;inset:0;z-index:93;background:#0b0b0bf7;overflow:auto;max-width:640px;margin:auto;padding-bottom:60px}
.xo .lbh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;font-size:20px;position:sticky;top:0;background:#0b0b0bf7;z-index:2}
.xo .lbh button{font-size:24px;padding:4px 10px;color:inherit;background:none;border:0}
.xo h2{font-size:18px;margin:18px 16px 8px}.xo .rw{display:flex;gap:6px}
.xo .sg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}.xo .sg div{background:#0000003a;border-radius:12px;padding:10px}.xo .sg b{display:block;font-size:20px}`;
document.head.appendChild(st);
const toast=t=>{let e=document.getElementById('xtoast');if(e)e.remove();e=document.createElement('div');e.id='xtoast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),4500)};
const isStaff=()=>me&&STAFF.includes(me.role);
const isOwner=()=>me&&me.role==='owner';
async function getCfg(){try{CF=(await getDoc(doc(db,'config','site'))).data()||{}}catch(e){}return CF}
function maint(){
const on=CF.maint&&CF.maint.on,staff=isStaff();
let el=document.getElementById('mtov'),bar=document.getElementById('mtbar');
const guestPass=ss('mtg')==='1'&&!me;
if(on&&!staff&&!guestPass){
if(!el){el=document.createElement('div');el.id='mtov';document.body.appendChild(el)}
el.innerHTML=`<div class="in"><h1>🛠️ الموقع تحت الصيانة</h1><p>${esc((CF.maint&&CF.maint.msg)||'نعمل على تحسين الموقع، نعود قريباً.')}</p>${me?'<button id="mtout">تسجيل الخروج</button>':'<button id="mtadm">دخول الإدارة</button>'}</div>`;
}else if(el)el.remove();
if(on&&staff){if(!bar){bar=document.createElement('div');bar.id='mtbar';document.body.appendChild(bar)}bar.textContent='⚠️ وضع الصيانة مفعّل: الزوار لا يشاهدون الموقع'}
else if(bar)bar.remove();
}
document.addEventListener('click',e=>{
if(e.target.closest('#mtadm')){ss('mtg','1');maint()}
if(e.target.closest('#mtout'))signOut(au).then(()=>location.reload());
});
function urgent(){
let e=document.getElementById('urbar');
const b=CF.bar;
const key='ur'+String(b&&b.text||'').length+(b&&b.text||'').slice(0,12);
if(!b||!b.on||!b.text||ss(key)==='1'){if(e)e.remove();return}
if(!e){e=document.createElement('div');e.id='urbar';document.body.insertBefore(e,document.body.firstChild)}
e.style.background=/^#[0-9a-f]{6}$/i.test(b.color||'')?b.color:'#e11d48';
e.innerHTML=`<span>${esc(b.text)}</span><button id="urx" aria-label="إغلاق">✕</button>`;
e.querySelector('#urx').onclick=()=>{ss(key,'1');e.remove()};
}
const tt=document.createElement('button');tt.id='totop';tt.textContent='⬆️';tt.onclick=()=>scrollTo({top:0,behavior:'smooth'});document.body.appendChild(tt);
addEventListener('scroll',()=>{tt.style.display=(scrollY>700&&!document.getElementById('rdv'))?'block':'none'},{passive:true});
function net(){let e=document.getElementById('ofbar');if(navigator.onLine){if(e)e.remove()}else if(!e){e=document.createElement('div');e.id='ofbar';e.textContent='📡 أنت غير متصل بالإنترنت';document.body.appendChild(e)}}
addEventListener('online',net);addEventListener('offline',net);net();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();DP=e});
function disp(){document.documentElement.classList.toggle('lite',ls('lite')==='1');document.body.style.zoom=String((+ls('zm')||100)/100)}
async function streak(){
if(!me||!au.currentUser)return;
const k=String(today());if(ls('stk')===k)return;
try{
const s=await getDocs(query(collection(db,'logins'),where('uid','==',au.currentUser.uid)));
const D=new Set(s.docs.map(d=>d.data().d));let n=0,d=today();
while(D.has(d)){n++;d--}
ls('stk',k);
if(n>=2)toast('🔥 سلسلة دخولك '+n+' أيام متتالية، استمر!');
else toast('👋 أهلاً '+(me.name||''));
}catch(e){}
}
async function repAlert(){
if(!isStaff()||ss('rpa'))return;ss('rpa','1');
try{const c=await getCountFromServer(collection(db,'reports'));const n=c.data().count;if(n>0)setTimeout(()=>toast('🚩 عندك '+n+' بلاغ بانتظار المراجعة'),5000)}catch(e){}
}
async function loadIdeas(){IDEAS=(await getDocs(collection(db,'ideas'))).docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.time?.seconds||0)-(a.time?.seconds||0)).slice(0,30)}
async function stats(){
const names={users:'المستخدمون',manga:'الأعمال',chapters:'الفصول',comments:'التعليقات',reports:'البلاغات',tasks:'مسار الترجمة'};
const r={};
for(const k of Object.keys(names)){try{r[k]=(await getCountFromServer(collection(db,k))).data().count}catch(e){r[k]='—'}}
let on=0;try{const u=await getDocs(collection(db,'users'));on=u.docs.filter(d=>{const x=d.data();return (x.seen||0)>Date.now()-3e5&&x.status!=='off'}).length}catch(e){}
return `<div class="sg">${Object.entries(names).map(([k,v])=>`<div><b>${r[k]}</b>${v}</div>`).join('')}<div><b>🟢 ${on}</b>متصل الآن</div></div>`;
}
async function draw(){
if(!ov)return;
const z=+ls('zm')||100,lite=ls('lite')==='1';
let h='<div class="lbh"><button id="xx" aria-label="إغلاق">✕</button><b>🧰 إضافات</b><span style="width:44px"></span></div>';
h+=`<h2>🎛️ العرض</h2><div class="box"><button class="b g" id="x_lite">${lite?'✅ وضع التوفير مفعّل (اضغط للإيقاف)':'⚡ تفعيل وضع التوفير (بدون حركات وخلفيات، أسرع)'}</button><div class="rw"><button class="b g" id="x_zm">🔍 تصغير</button><button class="b g" id="x_zp">🔎 تكبير</button></div><div class="cap">حجم العرض الحالي: ${z}%</div></div>`;
h+=`<h2>📲 التطبيق</h2><div class="box"><button class="b g" id="x_inst">${DP?'📲 تثبيت التطبيق على جهازك':'📲 كيف أثبّت التطبيق؟'}</button><button class="b g" id="x_share">🔗 مشاركة الموقع</button></div>`;
if(me)h+=`<h2>💡 اقتراح للموقع</h2><div class="box"><textarea id="x_it" rows="3" maxlength="500" placeholder="اكتب فكرتك أو ملاحظتك للإدارة"></textarea><button class="b" id="x_is">إرسال</button></div>`;
if(isStaff()){h+=`<h2>📊 إحصائيات الموقع</h2><div class="box" id="x_st">جارٍ الحساب…</div>`;h+=`<h2>💡 اقتراحات الأعضاء</h2>${IDEAS.map(i=>`<div class="box"><b>${esc(i.name||'')}</b><div style="white-space:pre-wrap">${esc(i.text)}</div><button class="b g" data-xi="${i.id}">حذف</button></div>`).join('')||'<div class="box">لا اقتراحات بعد.</div>'}`}
if(isOwner()){
const m=CF.maint||{},b=CF.bar||{};
h+=`<h2>🚧 وضع الصيانة</h2><div class="box"><textarea id="x_mm" rows="2" placeholder="رسالة الصيانة للزوار">${esc(m.msg||'')}</textarea><button class="b ${m.on?'':'g'}" id="x_mt">${m.on?'🔴 مفعّل: اضغط لإيقاف الصيانة':'🟢 متوقف: اضغط لتفعيل الصيانة'}</button><div class="cap">الإدارة (مالك، هيد، سوبر، أدمن) تشوف الموقع عادي.</div></div>`;
h+=`<h2>📣 شريط الإعلان العاجل</h2><div class="box"><input id="x_bt" placeholder="نص الشريط (يظهر أعلى الموقع للجميع)" value="${esc(b.text||'')}"><div class="rw"><input id="x_bc" type="color" value="${/^#[0-9a-f]{6}$/i.test(b.color||'')?b.color:'#e11d48'}" style="width:70px"><label style="flex:1"><input type="checkbox" id="x_bo" style="width:auto" ${b.on?'checked':''}> مفعّل</label></div><button class="b" id="x_bs">حفظ الشريط</button></div>`;
h+=`<h2>💾 نسخة احتياطية</h2><div class="box"><div class="cap">تنزّل ملف فيه الأعمال والفصول والمهام والرتب والإعدادات.</div><button class="b g" id="x_bk">تنزيل النسخة الاحتياطية</button></div>`;
}
ov.innerHTML=h;
if(isStaff())stats().then(t=>{const e=ov&&ov.querySelector('#x_st');if(e)e.innerHTML=t});
}
async function open(){
document.body.classList.remove('dopen');
if(!ov){
ov=document.createElement('div');ov.className='xo';
ov.addEventListener('click',async e=>{
const t=e.target;
try{
if(t.closest('#xx')){ov.remove();ov=null;return}
if(t.closest('#x_lite')){ls('lite',ls('lite')==='1'?'0':'1');disp();return draw()}
if(t.closest('#x_zm')){ls('zm',String(Math.max(80,(+ls('zm')||100)-10)));disp();return draw()}
if(t.closest('#x_zp')){ls('zm',String(Math.min(140,(+ls('zm')||100)+10)));disp();return draw()}
if(t.closest('#x_inst')){if(DP){DP.prompt();DP=null}else alert('في أندرويد: القائمة ⋮ ثم "إضافة إلى الشاشة الرئيسية". في الآيفون/الآيباد: زر المشاركة ثم "إضافة إلى الشاشة الرئيسية".');return}
if(t.closest('#x_share')){const u=location.origin+location.pathname;if(navigator.share)navigator.share({title:'MANGA BARQ',text:'موقع مانجا برق',url:u}).catch(()=>{});else{await navigator.clipboard.writeText(u);alert('تم نسخ الرابط')}return}
if(t.closest('#x_is')){
const tx=ov.querySelector('#x_it').value.trim();if(!tx)return;
await addDoc(collection(db,'ideas'),{uid:au.currentUser.uid,name:String(me.name||'').slice(0,30),text:tx.slice(0,500),time:serverTimestamp()});
ov.querySelector('#x_it').value='';return alert('وصل اقتراحك للإدارة، شكراً 💜');
}
const di=t.closest('[data-xi]');
if(di){await deleteDoc(doc(db,'ideas',di.dataset.xi));await loadIdeas();return draw()}
if(t.closest('#x_mt')){
const on=!(CF.maint&&CF.maint.on),msg=ov.querySelector('#x_mm').value.trim().slice(0,300);
if(on&&!confirm('تفعيل الصيانة؟ الزوار والأعضاء ما راح يقدرون يدخلون.'))return;
await setDoc(doc(db,'config','site'),{maint:{on,msg}},{merge:true});CF.maint={on,msg};maint();return draw();
}
if(t.closest('#x_bs')){
const b={on:ov.querySelector('#x_bo').checked,text:ov.querySelector('#x_bt').value.trim().slice(0,200),color:ov.querySelector('#x_bc').value};
await setDoc(doc(db,'config','site'),{bar:b},{merge:true});CF.bar=b;urgent();return alert('تم حفظ الشريط');
}
if(t.closest('#x_bk')){
const out={time:new Date().toISOString(),data:{}};
for(const c of ['manga','chapters','missions','ranks','hall','config']){const s=await getDocs(collection(db,c));out.data[c]=s.docs.map(d=>({id:d.id,...d.data()}))}
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));a.download='barq-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();return;
}
}catch(er){alert('تعذر التنفيذ: '+(er.code||er.message))}
});
}
document.body.appendChild(ov);
ov.innerHTML='<div class="box">جارٍ التحميل…</div>';
await getCfg();
if(isStaff())try{await loadIdeas()}catch(e){}
draw();
}
function addBtn(){
const dr=document.getElementById('dr');
if(!dr||document.getElementById('xbtn'))return;
const b=document.createElement('button');b.className='di';b.id='xbtn';
b.innerHTML='<span>🧰</span>إضافات';
const cap=dr.querySelector('.cap');
if(cap)dr.insertBefore(b,cap);else dr.appendChild(b);
}
document.addEventListener('click',e=>{if(e.target.closest('#xbtn')){if(!db)return alert('انتظر لحظة وأعد المحاولة');open()}});
const t0=setInterval(()=>{
if(!getApps().length)return;
clearInterval(t0);
const app=getApp();db=getFirestore(app);au=getAuth(app);
disp();
const dr=document.getElementById('dr');
if(dr)new MutationObserver(addBtn).observe(dr,{childList:true});
addBtn();
const refresh=async()=>{await getCfg();maint();urgent()};
refresh();setInterval(refresh,6e4);
onAuthStateChanged(au,async u=>{
me=null;
if(u){try{me=(await getDoc(doc(db,'users',u.uid))).data()||null}catch(e){}}
maint();streak();repAlert();
});
},150);
