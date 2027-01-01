import {getApp,getApps} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,getDocs,doc,getDoc,setDoc,query,where,increment,serverTimestamp,writeBatch} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const DAY=864e5,PR=[500,300,150],INF=['mangabarq@gmail.com','6969wiwaia@gmail.com'];
const dayNow=()=>Math.floor(Date.now()/DAY),wkOf=d=>Math.floor((d-2)/7),wkStart=w=>w*7+2;
const isInf=u=>u.infinite===true||(u.role==='owner'&&INF.includes(String(u.email||'').toLowerCase()));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const st=document.createElement('style');
st.textContent=`.wko{position:fixed;inset:0;z-index:92;background:#0b0b0bf7;overflow:auto;max-width:640px;margin:auto;padding-bottom:60px}
.wko .lbh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;font-size:20px;position:sticky;top:0;background:#0b0b0bf7;z-index:2}
.wko .lbh button{font-size:24px;padding:4px 10px;color:inherit;background:none;border:0}
.wko h2{font-size:18px;margin:18px 16px 8px}
.wko .wr{display:flex;align-items:center;gap:12px;margin:0 16px 8px;padding:12px;background:var(--card);border:1px solid var(--line);border-radius:14px}
.wko .wr .rk{font-size:26px;width:40px;text-align:center}.wko .wr .nm{flex:1}.wko .wr .vl{font-weight:800;color:#facc15}
.wko .rw{display:flex;gap:6px}`;
document.head.appendChild(st);
let db=null,au=null,me=null,CF={},ov=null;
const getCfg=async()=>{CF=(await getDoc(doc(db,'config','site'))).data()||{};return CF};
async function counts(w){
const s=await getDocs(query(collection(db,'reads'),where('d','>=',wkStart(w)),where('d','<=',wkStart(w)+6)));
const c={};s.docs.forEach(d=>{const u=d.data().uid;c[u]=(c[u]||0)+1});
return Object.entries(c).map(([uid,n])=>({uid,n})).sort((a,b)=>b.n-a.n);
}
async function nameOf(uid){const s=await getDoc(doc(db,'users',uid));return s.exists()?s.data():null}
async function pay(w){
const cfg=await getCfg(),P=cfg.wprize||PR,all=await counts(w),top=[];
for(const x of all){
if(top.length>=3)break;
const u=await nameOf(x.uid);
if(!u||isInf(u)||u.banned)continue;
top.push({uid:x.uid,name:u.name||'مستخدم',n:x.n,prize:+P[top.length]||0});
}
const b=writeBatch(db);
top.forEach(t=>{if(t.prize)b.update(doc(db,'users',t.uid),{points:increment(t.prize)})});
b.set(doc(db,'config','site'),{weekly:{wk:w,winners:top,time:Date.now()}},{merge:true});
if(top.length)b.set(doc(collection(db,'hall')),{title:'🌟 نجوم الأسبوع',text:top.map((t,i)=>(i+1)+') '+t.name+' — '+t.n+' فصل (+'+t.prize+' نقطة)').join('\n'),time:serverTimestamp(),by:'النظام'});
await b.commit();
CF.weekly={wk:w,winners:top,time:Date.now()};
return top;
}
async function draw(){
if(!ov)return;
const cfg=await getCfg(),W=cfg.weekly,owner=me&&me.role==='owner',P=cfg.wprize||PR,last=wkOf(dayNow())-1;
const M=['🥇','🥈','🥉'];
let h='<div class="lbh"><button id="wkx" aria-label="إغلاق">✕</button><b>🌟 نجوم الأسبوع</b><span style="width:44px"></span></div>';
h+=W&&W.winners&&W.winners.length?`<h2>آخر نجوم الأسبوع</h2>${W.winners.map((t,i)=>`<div class="wr"><div class="rk">${M[i]}</div><div class="nm"><b>${esc(t.name)}</b><div class="cap">${t.n} فصل مقروء</div></div><div class="vl">+${t.prize} 🪙</div></div>`).join('')}<div class="cap" style="margin:0 16px">${W.time?new Date(W.time).toLocaleDateString('ar'):''}</div>`:'<div class="box">لم تُصرف مكافآت الأسبوع بعد. اقرأ فصولاً كثيرة هذا الأسبوع وكن من الثلاثة الأوائل!</div>';
h+=`<div class="box"><b>الجوائز</b><div class="cap">أول 3 قرّاء في الأسبوع (حسب عدد الفصول المقروءة) يأخذون: 🥇 ${P[0]} 🥈 ${P[1]} 🥉 ${P[2]} نقطة. تُصرف في بداية كل أسبوع (السبت).</div></div>`;
if(owner){
let live='';
try{
const c=(await counts(wkOf(dayNow()))).slice(0,10);
const us=await Promise.all(c.map(x=>nameOf(x.uid)));
live=c.map((x,i)=>`<div class="wr"><div class="rk">${i+1}</div><div class="nm"><b>${esc((us[i]||{}).name||'مستخدم')}</b></div><div class="vl">${x.n} فصل</div></div>`).join('')||'<div class="box">لا قراءات هذا الأسبوع بعد.</div>';
}catch(e){live='<div class="box">تعذر قراءة الترتيب: '+esc(e.code||e.message)+'</div>'}
h+=`<h2>👑 للمالك: الترتيب الحالي (هذا الأسبوع)</h2>${live}<div class="box"><b>قيمة الجوائز</b><div class="rw"><input id="wk_a" type="number" value="${+P[0]||0}"><input id="wk_b" type="number" value="${+P[1]||0}"><input id="wk_c" type="number" value="${+P[2]||0}"></div><button class="b g" id="wk_sv">حفظ الجوائز</button><button class="b" id="wk_pay" ${W&&W.wk===last?'disabled':''}>${W&&W.wk===last?'✓ صُرفت مكافآت الأسبوع الماضي':'صرف مكافآت الأسبوع الماضي الآن'}</button></div>`;
}
ov.innerHTML=h;
}
async function open(){
document.body.classList.remove('dopen');
if(!ov){
ov=document.createElement('div');ov.className='wko';
ov.addEventListener('click',async e=>{
const t=e.target;
if(t.closest('#wkx')){ov.remove();ov=null;return}
try{
if(t.closest('#wk_sv')){
const v=['wk_a','wk_b','wk_c'].map(i=>Math.max(0,+ov.querySelector('#'+i).value||0));
await setDoc(doc(db,'config','site'),{wprize:v},{merge:true});alert('تم حفظ الجوائز');draw();return;
}
if(t.closest('#wk_pay')){
if(!confirm('صرف مكافآت الأسبوع الماضي الآن؟'))return;
const top=await pay(wkOf(dayNow())-1);
alert(top.length?'تم الصرف لـ '+top.length+' قرّاء':'ما كان في قرّاء الأسبوع الماضي');draw();
}
}catch(er){alert('تعذر التنفيذ: '+(er.code||er.message))}
});
}
document.body.appendChild(ov);
ov.innerHTML='<div class="box">جارٍ التحميل…</div>';
draw();
}
function addBtn(){
const dr=document.getElementById('dr');
if(!dr||document.getElementById('wkbtn'))return;
const b=document.createElement('button');b.className='di';b.id='wkbtn';
b.innerHTML='<span>🌟</span>نجوم الأسبوع';
const cap=dr.querySelector('.cap');
if(cap)dr.insertBefore(b,cap);else dr.appendChild(b);
}
document.addEventListener('click',e=>{if(e.target.closest('#wkbtn')){if(!db)return alert('انتظر لحظة وأعد المحاولة');open()}});
async function auto(){
if(!me||me.role!=='owner'||sessionStorage.getItem('wkAuto'))return;
sessionStorage.setItem('wkAuto','1');
const cfg=await getCfg(),w=wkOf(dayNow())-1;
if(cfg.weekly&&cfg.weekly.wk===w)return;
if(!confirm('حان موعد مكافآت نجوم الأسبوع. تبي أصرفها الحين؟'))return;
const top=await pay(w);
alert(top.length?'تم صرف المكافآت لـ '+top.length+' قرّاء 🌟':'ما كان في قرّاء الأسبوع الماضي');
}
const t0=setInterval(()=>{
if(!getApps().length)return;
clearInterval(t0);
const app=getApp();db=getFirestore(app);au=getAuth(app);
const dr=document.getElementById('dr');
if(dr)new MutationObserver(addBtn).observe(dr,{childList:true});
addBtn();
onAuthStateChanged(au,async u=>{
me=null;
if(u){try{me=(await getDoc(doc(db,'users',u.uid))).data()||null}catch(e){}}
try{await auto()}catch(e){}
});
},150);
