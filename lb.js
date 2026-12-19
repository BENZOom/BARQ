import {getApp,getApps} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,getDocs,doc,getDoc,setDoc,deleteDoc,query,where} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const INF=['mangabarq@gmail.com','6969wiwaia@gmail.com'];
const isInf=u=>u.infinite===true||(u.role==='owner'&&INF.includes(String(u.email||'').toLowerCase()));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>{n=Math.round(+n||0);const a=Math.abs(n),f=(x,s)=>(Math.round(n/x*10)/10).toString().replace(/\.0$/,'')+s;return a>=1e9?f(1e9,'B'):a>=1e6?f(1e6,'M'):a>=1e3?f(1e3,'K'):String(n)};
let RN={owner:'المالك',head:'هيد أدمن',super:'سوبر أدمن',monthly:'أدمن الشهر',admin:'أدمن',translator:'مترجم',editor:'محرر',member:'عضو'};
const TABS=[
['lvl','⭐ المستوى',u=>u.lvlSet||u.lvl||1,v=>'مستوى '+v],
['pts','🪙 النقاط',u=>u.points||0,v=>'🪙 '+fmt(v)],
['don','💛 الداعمون',u=>u.donated||0,v=>'🪙 '+fmt(v)],
['tr','📖 المترجمون',u=>u.trCount||0,v=>v+' فصل'],
['ed','✏️ المحررون',u=>u.edCount||0,v=>v+' فصل']
];
const st=document.createElement('style');
st.textContent=`.lbo{position:fixed;inset:0;z-index:90;background:#0b0b0bf7;overflow:auto;max-width:640px;margin:auto;padding-bottom:40px}
.lbh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;font-size:20px;position:sticky;top:0;background:#0b0b0bf7;z-index:2}
.lbh button{font-size:24px;padding:4px 10px;color:inherit;background:none;border:0}
.lbt{display:flex;gap:8px;overflow-x:auto;padding:0 16px 12px}
.lbt button{white-space:nowrap;padding:10px 16px;border-radius:999px;border:1px solid var(--line);background:none;color:inherit;font:inherit;font-size:15px}
.lbt .on{background:var(--ac);color:#fff;border-color:transparent;font-weight:700}
.lbr{display:flex;align-items:center;gap:12px;margin:0 16px 8px;padding:10px 12px;background:var(--card);border:1px solid var(--line);border-radius:14px}
.lbr.me{border-color:var(--ac)}
.lbr .rk{width:34px;text-align:center;font-size:22px;font-weight:800}
.lbr .av2{width:46px;height:46px;border-radius:50%;background:#333;display:grid;place-items:center;overflow:hidden;flex:none}
.lbr .av2 img{width:100%;height:100%;object-fit:cover}
.lbr .nm2{flex:1;min-width:0}.lbr .nm2 b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lbr .sb{color:var(--mut);font-size:12px}
.lbr .vl{font-weight:800;color:#facc15;white-space:nowrap}
.lbr{cursor:pointer}
.lbp{z-index:95}
.pb2{height:140px;background:#222;overflow:hidden}.pb2 img{width:100%;height:100%;object-fit:cover;display:block}
.pa2{width:92px;height:92px;border-radius:50%;border:4px solid #0b0b0b;background:#333;margin:-46px 16px 0;display:grid;place-items:center;overflow:hidden;position:relative;font-size:32px}
.pa2 img{width:100%;height:100%;object-fit:cover}
.pi2{padding:8px 16px;display:grid;gap:8px}
.pi2 h3{margin:0;font-size:22px}
.ch2{display:flex;flex-wrap:wrap;gap:6px}.ch2 span{background:#ffffff14;border-radius:999px;padding:4px 12px;font-size:13px}
.bx2{background:#0000003a;border-radius:12px;padding:10px;white-space:pre-wrap}
.fb2{padding:14px;border-radius:12px;border:0;background:var(--ac);color:#fff;font:inherit;font-weight:700}.fb2.g{background:#ffffff1f}
.lbm{margin:0 16px 12px;padding:12px;border-radius:14px;background:color-mix(in srgb,var(--ac) 22%,transparent);text-align:center}`;
document.head.appendChild(st);
let db=null,au=null,DATA=null,DT=0,tab='lvl',ov=null;
async function load(){
if(DATA&&Date.now()-DT<6e4)return DATA;
const s=await getDocs(collection(db,'users'));
DATA=s.docs.map(d=>({uid:d.id,...d.data()}));DT=Date.now();
try{const c=await getDoc(doc(db,'config','site'));const r=(c.data()||{}).roles||{};Object.keys(r).forEach(k=>{if(r[k]&&r[k].name)RN[k]=r[k].name})}catch(e){}
return DATA;
}
function av(u){const a=String(u.avatar||'');return /^(https:\/\/|data:image\/)/.test(a)?`<img src="${a.replace(/['"()\s]/g,'')}" alt="">`:'👤'}
async function draw(){
if(!ov)return;
const T=TABS.find(t=>t[0]===tab),me=au&&au.currentUser?au.currentUser.uid:'';
let body='';
try{
const U=(await load()).filter(u=>!isInf(u)&&!u.banned);
const L=U.map(u=>({u,v:T[2](u)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v||(b.u.points||0)-(a.u.points||0));
const idx=L.findIndex(x=>x.u.uid===me);
body=(idx>=0?`<div class="lbm">ترتيبك: <b>#${idx+1}</b> من ${L.length}</div>`:'')+(L.slice(0,30).map((x,i)=>`<div class="lbr ${x.u.uid===me?'me':''}" data-pu="${x.u.uid}"><div class="rk">${['🥇','🥈','🥉'][i]||(i+1)}</div><div class="av2">${av(x.u)}</div><div class="nm2"><b>${esc(x.u.name||'مستخدم')}</b><span class="sb">${x.u.username?'@'+esc(x.u.username)+' · ':''}${esc(RN[x.u.role]||'')}</span></div><div class="vl">${T[3](x.v)}</div></div>`).join('')||'<div class="lbm">لا توجد بيانات بعد.</div>');
}catch(e){body='<div class="lbm">سجّل الدخول لرؤية المتصدرين.</div>'}
ov.innerHTML=`<div class="lbh"><button id="lbx" aria-label="إغلاق">✕</button><b>🏆 المتصدرون</b><span style="width:44px"></span></div><div class="lbt">${TABS.map(t=>`<button data-lt="${t[0]}" class="${tab===t[0]?'on':''}">${t[1]}</button>`).join('')}</div>${body}`;
}

async function prof(uid){
const u=(DATA||[]).find(x=>x.uid===uid);if(!u)return;
const p=document.createElement('div');p.className='lbo lbp';document.body.appendChild(p);
const me=au.currentUser?au.currentUser.uid:'';
const L=u.lvlSet||u.lvl||1,rk=L<10?'E':L<20?'D':L<30?'C':L<40?'B':L<50?'A':'S';
const bn=/^(https:\/\/|data:image\/)/.test(u.banner||'')?`<img src="${String(u.banner).replace(/['"()\s]/g,'')}" alt="">`:'';
const j=u.created&&u.created.toDate?u.created.toDate().toLocaleDateString('ar'):'—';
let fr=0,fg=0,isF=false;
async function counts(){try{const [a,b]=await Promise.all([getDocs(query(collection(db,'follows'),where('to','==',uid))),getDocs(query(collection(db,'follows'),where('from','==',uid)))]);fr=a.size;fg=b.size;isF=a.docs.some(d=>d.data().from===me)}catch(e){}}
function paint(){
p.innerHTML=`<div class="lbh"><button id="pcx" aria-label="رجوع">→</button><b>الملف الشخصي</b><span style="width:44px"></span></div><div class="pb2">${bn}</div><div class="pa2">${av(u)}</div><div class="pi2"><h3>${esc(u.name||'مستخدم')}</h3><div class="sb" style="color:var(--mut)">${u.username?'@'+esc(u.username)+' · ':''}${esc(RN[u.role]||'')}</div><div class="ch2"><span>⭐ مستوى ${L} · رتبة ${rk}</span><span>🪙 ${fmt(u.points||0)}</span><span>👥 ${fr} متابع</span><span>➡️ يتابع ${fg}</span>${u.trCount?`<span>📖 ترجم ${u.trCount}</span>`:''}${u.edCount?`<span>✏️ حرر ${u.edCount}</span>`:''}</div>${u.bio?`<div class="bx2">${esc(u.bio)}</div>`:''}<div class="bx2" style="color:var(--mut)">عضو منذ ${j}</div>${me&&me!==uid?`<button class="fb2 ${isF?'g':''}" id="pfw">${isF?'إلغاء المتابعة':'متابعة'}</button>`:''}</div>`;
}
p.innerHTML='<div class="lbm">جارٍ التحميل…</div>';
await counts();paint();
p.addEventListener('click',async e=>{
if(e.target.closest('#pcx')){p.remove();return}
if(e.target.closest('#pfw')){
const ref=doc(db,'follows',me+'_'+uid);
try{
if(isF)await deleteDoc(ref);
else{
await setDoc(ref,{from:me,to:uid});
const mn=((DATA||[]).find(x=>x.uid===me)||{}).name||'مستخدم';
setDoc(doc(db,'notifs','f_'+me+'_'+uid),{to:uid,from:me,fromName:String(mn).slice(0,30),type:'follow',time:Date.now()}).catch(()=>{});
}
await counts();paint();
}catch(er){alert('تعذر التنفيذ: '+(er.code||er.message))}
}
});
}
function open(){
document.body.classList.remove('dopen');
if(!ov){ov=document.createElement('div');ov.className='lbo';ov.addEventListener('click',e=>{
if(e.target.closest('#lbx')){ov.remove();ov=null;return}
const b=e.target.closest('[data-lt]');if(b){tab=b.dataset.lt;draw();return}
const r=e.target.closest('[data-pu]');if(r)prof(r.dataset.pu)
})}
document.body.appendChild(ov);
ov.innerHTML='<div class="lbm">جارٍ التحميل…</div>';
draw();
}
function addBtn(){
const dr=document.getElementById('dr');
if(!dr||document.getElementById('lbbtn'))return;
const b=document.createElement('button');b.className='di';b.id='lbbtn';
b.innerHTML='<span>🏆</span>المتصدرون';
const cap=dr.querySelector('.cap');
if(cap)dr.insertBefore(b,cap);else dr.appendChild(b);
}
document.addEventListener('click',e=>{if(e.target.closest('#lbbtn')){if(!db)return alert('انتظر لحظة وأعد المحاولة');open()}});
const t=setInterval(()=>{
if(!getApps().length)return;
clearInterval(t);
const app=getApp();db=getFirestore(app);au=getAuth(app);
const dr=document.getElementById('dr');
if(dr)new MutationObserver(addBtn).observe(dr,{childList:true});
addBtn();
},150);
