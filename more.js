import {onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {collection,getDocs,getDoc,doc,setDoc,deleteDoc,query,where,getCountFromServer,writeBatch,increment} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const B=window.BARQ;
if(!B)throw new Error('core.js غير موجود');
await B.ready();
const db=B.db,au=B.au,DAY=864e5,today=()=>Math.floor(Date.now()/DAY);
const INF=['mangabarq@gmail.com','6969wiwaia@gmail.com'];
const isInf=u=>u.infinite===true||(u.role==='owner'&&INF.includes(String(u.email||'').toLowerCase()));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const uid=()=>au.currentUser&&au.currentUser.uid;
const toast=t=>{let e=document.getElementById('mtoast');if(e)e.remove();e=document.createElement('div');e.id='mtoast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),5000)};
const ago=ms=>{if(!ms)return '';const s=(Date.now()-ms)/1000;if(s<3600)return 'منذ '+Math.max(1,Math.floor(s/60))+' دقيقة';if(s<86400)return 'منذ '+Math.floor(s/3600)+' ساعة';return 'منذ '+Math.floor(s/86400)+' يوم'};
let MG=null;const mgs=async()=>MG||(MG=(await getDocs(collection(db,'manga'))).docs.map(d=>({id:d.id,...d.data()})));
B.register({id:'cont',name:'▶️ تابع القراءة',desc:'زر يفتح آخر فصل قرأته مباشرة',fields:[]});
B.register({id:'shelf',name:'📚 قوائم القراءة',desc:'كل عضو ينظّم أعماله في 4 قوائم (زر في صفحة كل عمل)',fields:[{k:'names',label:'أسماء القوائم الأربع (بفواصل)',type:'text',def:'أقرأه الآن,مكتمل,أخطط لقراءته,تركته'}]});
B.register({id:'newch',name:'🆕 جديد المفضلة',desc:'فصول جديدة نزلت في أعمالك المفضلة',fields:[{k:'toast',label:'تنبيه عند الدخول',type:'bool',def:true},{k:'max',label:'عدد العناصر في القائمة',type:'num',def:15}]});
B.register({id:'ach',name:'🏅 الإنجازات والأوسمة',desc:'أوسمة تُحسب من نشاط العضو',fields:[{k:'reads',label:'درجات الفصول المقروءة (أرقام بفواصل)',type:'text',def:'10,50,200,1000'},{k:'comments',label:'درجات التعليقات',type:'text',def:'5,25,100'},{k:'logins',label:'درجات أيام الدخول',type:'text',def:'7,30,100'},{k:'ratings',label:'درجات التقييمات',type:'text',def:'5,20,50'},{k:'follows',label:'درجات المتابعة',type:'text',def:'1,10,50'}]});
B.register({id:'board',name:'📅 ترتيب الشهر والسنة',desc:'أكثر القرّاء في الشهر والسنة (يحسبها المالك تلقائياً عند دخوله)',fields:[{k:'hours',label:'التحديث كل (ساعة)',type:'num',def:6},{k:'top',label:'عدد المتصدرين',type:'num',def:10}]});
B.register({id:'cvote',name:'👍 تقييم الفصول',desc:'أزرار إعجاب في نهاية كل فصل + قائمة أفضل الفصول',fields:[{k:'show',label:'إظهار الأعداد للجميع',type:'bool',def:true}]});
B.register({id:'gift',name:'🎁 الهدايا',desc:'العضو يهدي نقاطه لعضو آخر',fields:[{k:'min',label:'أقل مبلغ (لا يقل عن 10)',type:'num',def:10},{k:'max',label:'أعلى مبلغ (لا يزيد عن 100000)',type:'num',def:5000}]});
B.register({id:'night',name:'🌙 وضع القراءة الليلي',desc:'تحكم بالسطوع والدفء داخل القارئ',fields:[{k:'b',label:'السطوع الافتراضي %',type:'num',def:100},{k:'s',label:'دفء اللون الافتراضي %',type:'num',def:0}]});
B.register({id:'rand',name:'🎲 اقترح لي عملاً',desc:'اقتراح عشوائي حسب تصنيفات مفضلتك',fields:[]});
B.register({id:'lang',name:'🌐 اللغة الإنجليزية',desc:'تبديل الواجهة بين العربية والإنجليزية (تجريبي)',fields:[{k:'dict',label:'ترجمات إضافية (سطر لكل ترجمة: عربي=English)',type:'area',def:''}]});
const st=document.createElement('style');
st.textContent=`.mo{position:fixed;inset:0;z-index:91;background:#0b0b0bf7;overflow:auto;max-width:640px;margin:auto;padding-bottom:60px}
.mo .lbh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;font-size:20px;position:sticky;top:0;background:#0b0b0bf7;z-index:2}
.mo .lbh button{font-size:24px;padding:4px 10px;color:inherit;background:none;border:0}
.mo .tl{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:0 16px}
.mo .tl button{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 4px;color:inherit;font:inherit;display:grid;gap:6px;font-size:13px}.mo .tl span{font-size:28px}
.mo .tb{display:flex;gap:6px;overflow-x:auto;padding:0 16px 10px}.mo .tb button{white-space:nowrap;padding:8px 14px;border-radius:999px;border:1px solid var(--line);background:none;color:inherit;font:inherit}.mo .tb .on{background:var(--ac);color:#fff;border-color:transparent}
.mo .rw2{margin:0 16px 8px;padding:12px;background:var(--card);border:1px solid var(--line);border-radius:12px;cursor:pointer;display:flex;justify-content:space-between;gap:8px;align-items:center}
.mo .rw{display:flex;gap:6px}.mo h2{font-size:18px;margin:14px 16px 8px}
.mo .bg2{height:8px;border-radius:9px;background:#ffffff1a;overflow:hidden}.mo .bg2 i{display:block;height:100%;background:var(--ac)}
#mtoast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);z-index:262;background:#222;color:#fff;border:1px solid var(--line);padding:10px 16px;border-radius:14px;font-size:14px;max-width:90%;text-align:center}
#shsh{position:fixed;inset:0;z-index:95;background:#000b;display:grid;place-items:end center}#shsh>div{background:var(--card);border-radius:20px 20px 0 0;padding:16px;width:100%;max-width:640px;display:grid;gap:8px}
#nmpop{position:fixed;top:70px;left:10px;right:10px;max-width:400px;margin:auto;z-index:50;background:#17171b;border:1px solid var(--line);border-radius:14px;padding:14px;display:grid;gap:8px}
#cvbar{margin:14px 16px;padding:12px;background:var(--card);border:1px solid var(--line);border-radius:14px;display:flex;align-items:center;justify-content:space-between;gap:8px}
#cvbar button{padding:8px 14px;border-radius:10px;border:1px solid var(--line);background:none;color:inherit;font:inherit}#cvbar .on{background:var(--ac);color:#fff}`;
document.head.appendChild(st);
const click=a=>{const e=document.createElement('span');Object.entries(a).forEach(([k,v])=>e.setAttribute(k,v));e.style.display='none';document.body.appendChild(e);e.click();e.remove()};
const wait=(f,ms=4000)=>new Promise(r=>{const t0=Date.now(),i=setInterval(()=>{const x=f();if(x||Date.now()-t0>ms){clearInterval(i);r(x)}},100)});
async function nav(mid,cid){
close();document.body.classList.remove('dopen');
click({'data-m':mid});
if(!cid)return;
const tab=await wait(()=>document.querySelector('[data-mt="chap"]'));
if(!tab)return;tab.click();
const ch=await wait(()=>document.querySelector('[data-ch="'+cid+'"]'));
if(ch)ch.click();
}
async function lastRead(){
const s=await getDocs(query(collection(db,'reads'),where('uid','==',uid())));
let best=null;s.docs.forEach(d=>{const x=d.data();if(!best||x.d>best.d)best=x});
if(!best)return null;
const c=await getDoc(doc(db,'chapters',best.cid));if(!c.exists())return null;
const cd=c.data(),m=await getDoc(doc(db,'manga',cd.mangaId));
return {cid:best.cid,mid:cd.mangaId,num:cd.num,title:m.exists()?m.data().title:''};
}
async function newChs(){
const f=await getDocs(query(collection(db,'favs'),where('uid','==',uid())));
const F={};f.docs.forEach(d=>{const x=d.data();F[x.mid]=x.title});
if(!Object.keys(F).length)return [];
const c=await getDocs(collection(db,'chapters'));
return c.docs.map(d=>({id:d.id,...d.data()})).filter(x=>F[x.mangaId]).map(x=>({cid:x.id,mid:x.mangaId,num:x.num,t:x.created&&x.created.seconds?x.created.seconds*1000:0,title:F[x.mangaId]})).sort((a,b)=>b.t-a.t);
}
async function counts(){
const u=uid(),c=(col,f)=>getCountFromServer(query(collection(db,col),where(f,'==',u))).then(r=>r.data().count).catch(()=>0);
const [reads,comments,logins,ratings,follows]=await Promise.all([c('reads','uid'),c('comments','uid'),c('logins','uid'),c('ratings','uid'),c('follows','from')]);
return {reads,comments,logins,ratings,follows};
}
const CATS=[['reads','📖','فصول مقروءة',['🥉 قارئ مبتدئ','🥈 قارئ متمرس','🥇 قارئ محترف','💎 قارئ أسطوري']],['comments','💬','تعليقات',['💬 مشارك','🗣️ متحدث','🎤 خطيب']],['logins','📅','أيام دخول',['📅 مواظب','🔥 ملتزم','👑 وفيّ']],['ratings','⭐','تقييمات',['⭐ ناقد','🎬 ناقد خبير','🏆 ناقد أسطوري']],['follows','👥','متابعات',['👥 اجتماعي','🤝 محبوب','🌐 مؤثر']]];
async function boardRefresh(force){
if(!B.me||B.me.role!=='owner'||!B.on('board'))return false;
const cfg=(await getDoc(doc(db,'config','site'))).data()||{},h=+B.get('board','hours')||6;
if(!force&&cfg.board&&Date.now()-cfg.board.t<h*36e5)return false;
const d=new Date(),ms=Math.floor(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)/DAY),ys=Math.floor(Date.UTC(d.getUTCFullYear(),0,1)/DAY);
const s=await getDocs(query(collection(db,'reads'),where('d','>=',ys)));
const M={},Y={};s.docs.forEach(x=>{const r=x.data();Y[r.uid]=(Y[r.uid]||0)+1;if(r.d>=ms)M[r.uid]=(M[r.uid]||0)+1});
const U={};(await getDocs(collection(db,'users'))).docs.forEach(x=>U[x.id]=x.data());
const N=+B.get('board','top')||10;
const top=o=>Object.entries(o).filter(([u])=>U[u]&&!isInf(U[u])&&!U[u].banned).sort((a,b)=>b[1]-a[1]).slice(0,N).map(([u,n])=>({uid:u,name:U[u].name||'مستخدم',n}));
await setDoc(doc(db,'config','site'),{board:{t:Date.now(),m:top(M),y:top(Y)}},{merge:true});
return true;
}
let ov=null,sec=null,SH='reading',BD='m',RANDM=null;
const TL=[['cont','▶️','تابع القراءة'],['shelf','📚','قوائمي'],['newch','🆕','جديد المفضلة'],['ach','🏅','إنجازاتي'],['board','📅','ترتيب الشهر والسنة'],['gift','🎁','الهدايا'],['rand','🎲','اقترح لي'],['best','👍','أفضل الفصول'],['lang','🌐','English / عربي']];
const flag=k=>k==='best'?B.on('cvote'):B.on(k);
const SEC={
async cont(){const r=await lastRead();return r?`<div class="box"><b>${esc(r.title)}</b><div class="cap">آخر فصل قرأته: ${esc(r.num)}</div><button class="b" data-go="${r.mid}|${r.cid}">▶️ تابع من الفصل ${esc(r.num)}</button><button class="b g" data-go="${r.mid}|">📖 افتح صفحة العمل</button></div>`:'<div class="box">لم تقرأ أي فصل بعد.</div>'},
async shelf(){
const names=String(B.get('shelf','names')).split(',').map(s=>s.trim()),L=['reading','done','plan','drop'];
const s=await getDocs(query(collection(db,'shelves'),where('uid','==',uid()))),D=s.docs.map(d=>d.data());
return `<div class="tb">${L.map((k,i)=>`<button data-sh="${k}" class="${SH===k?'on':''}">${esc(names[i]||k)} (${D.filter(x=>x.list===k).length})</button>`).join('')}</div>${D.filter(x=>x.list===SH).map(x=>`<div class="rw2" data-go="${x.mid}|"><b>${esc(x.title)}</b><span>←</span></div>`).join('')||'<div class="box">القائمة فاضية. من صفحة أي عمل اضغط 📚 إضافة لقائمة.</div>'}`;
},
async newch(){
const L=(await newChs()).slice(0,+B.get('newch','max')||15);
return L.map(x=>`<div class="rw2" data-go="${x.mid}|${x.cid}"><div><b>${esc(x.title)}</b><div class="cap">فصل ${esc(x.num)} · ${ago(x.t)}</div></div><span>▶️</span></div>`).join('')||'<div class="box">ما في فصول جديدة. أضف أعمالاً لمفضلتك لتصلك تنبيهاتها.</div>';
},
async ach(){
const c=await counts();
return CATS.map(([k,ic,lb,names])=>{
const T=String(B.get('ach',k)).split(',').map(x=>+x.trim()).filter(x=>x>0);
return `<h2>${ic} ${lb}: ${c[k]}</h2>`+T.map((n,i)=>{const ok=c[k]>=n;return `<div class="box"><b>${ok?'✅':'🔒'} ${esc(names[i]||('وسام '+(i+1)))}</b><div class="cap">${n} ${lb}</div><div class="bg2"><i style="width:${Math.min(100,Math.round(c[k]/n*100))}%"></i></div></div>`}).join('');
}).join('');
},
async board(){
const cfg=(await getDoc(doc(db,'config','site'))).data()||{},b=cfg.board,owner=B.me&&B.me.role==='owner';
const L=b?(BD==='m'?b.m:b.y):[],M=['🥇','🥈','🥉'];
return `<div class="tb"><button data-bd="m" class="${BD==='m'?'on':''}">هذا الشهر</button><button data-bd="y" class="${BD==='y'?'on':''}">هذه السنة</button></div>${(L||[]).map((x,i)=>`<div class="rw2"><span>${M[i]||i+1}</span><b style="flex:1;margin:0 10px">${esc(x.name)}</b><span>${x.n} فصل</span></div>`).join('')||'<div class="box">الترتيب لسا ما انحسب. يتحدّث عندما يدخل المالك للموقع.</div>'}${b?`<div class="cap" style="margin:6px 16px">آخر تحديث: ${ago(b.t)}</div>`:''}${owner?'<div class="box"><button class="b g" id="m_br">🔄 تحديث الترتيب الآن (للمالك)</button></div>':''}`;
},
async gift(){
const u=(await getDocs(collection(db,'users'))).docs.map(d=>({uid:d.id,...d.data()})).filter(x=>x.uid!==uid()&&!x.banned);
const g=await getDocs(query(collection(db,'gifts'),where('to','==',uid())));
const G=g.docs.map(d=>({id:d.id,...d.data()})).filter(x=>!x.claimed);
return `<h2>📥 هدايا وصلتك</h2>${G.map(x=>`<div class="box"><b>🎁 ${x.amount} نقطة من ${esc(x.name)}</b>${x.note?`<div>${esc(x.note)}</div>`:''}<button class="b" data-gc="${x.id}|${x.amount}">استلام</button></div>`).join('')||'<div class="box">لا هدايا بانتظارك.</div>'}<h2>🎁 أرسل هدية نقاط</h2><div class="box"><select id="m_gu">${u.map(x=>`<option value="${x.uid}">${esc(x.name||'')} ${x.username?'@'+esc(x.username):''}</option>`).join('')}</select><input id="m_ga" type="number" placeholder="المبلغ (${B.get('gift','min')} - ${B.get('gift','max')})"><input id="m_gn" maxlength="60" placeholder="رسالة (اختياري)"><button class="b" id="m_gs">إرسال الهدية</button></div>`;
},
async rand(){
const m=RANDM||(RANDM=await pick());
return m?`<div class="box"><b style="font-size:20px">${esc(m.title)}</b><div class="cap">${esc(m.genre||'')} · ${esc(m.origin||'')}</div><div style="line-height:1.8">${esc(String(m.desc||'').slice(0,200))}</div><button class="b" data-go="${m.id}|">📖 افتح العمل</button><button class="b g" id="m_rr">🎲 اقتراح آخر</button></div>`:'<div class="box">ما في أعمال كافية للاقتراح.</div>';
},
async best(){
const s=await getDocs(collection(db,'cvotes')),S={};
s.docs.forEach(d=>{const x=d.data();const o=S[x.cid]||(S[x.cid]={cid:x.cid,mid:x.mid,up:0,dn:0});x.v===1?o.up++:o.dn++});
const L=Object.values(S).sort((a,b)=>(b.up-b.dn)-(a.up-a.dn)).slice(0,10),ms=await mgs();
const ch=await Promise.all(L.map(x=>getDoc(doc(db,'chapters',x.cid))));
return L.map((x,i)=>{const m=ms.find(y=>y.id===x.mid),c=ch[i].exists()?ch[i].data():{};return `<div class="rw2" data-go="${x.mid}|${x.cid}"><div><b>${i+1}. ${esc(m?m.title:'')}</b><div class="cap">الفصل ${esc(c.num||'')}</div></div><span>👍 ${x.up} 👎 ${x.dn}</span></div>`}).join('')||'<div class="box">ما في تقييمات للفصول بعد.</div>';
},
async lang(){const en=ls('lang')==='en';return `<div class="box"><button class="b ${en?'g':''}" data-lg="ar">🇸🇦 العربية</button><button class="b ${en?'':'g'}" data-lg="en">🇬🇧 English (تجريبي)</button><div class="cap">الترجمة تشمل القوائم والأزرار الشائعة، وبعض النصوص تبقى عربية.</div></div>`}
};
async function pick(){
const ms=await mgs(),f=await getDocs(query(collection(db,'favs'),where('uid','==',uid()))),fav=new Set(f.docs.map(d=>d.data().mid));
const G={},sp=m=>String(m.genre||'').split(/[,،]/).map(x=>x.trim()).filter(Boolean);
ms.filter(m=>fav.has(m.id)).forEach(m=>sp(m).forEach(g=>G[g]=(G[g]||0)+1));
const pool=ms.filter(m=>!fav.has(m.id)),sc=m=>1+sp(m).reduce((a,g)=>a+(G[g]||0)*2,0),tot=pool.reduce((a,m)=>a+sc(m),0);
let r=Math.random()*tot;for(const m of pool){r-=sc(m);if(r<=0)return m}
return pool[0]||null;
}
function close(){if(ov){ov.remove();ov=null}}
async function draw(){
if(!ov)return;
let h=`<div class="lbh"><button id="mx" aria-label="${sec?'رجوع':'إغلاق'}">${sec?'→':'✕'}</button><b>✨ المزايا</b><span style="width:44px"></span></div>`;
if(!sec){h+=`<div class="tl">${TL.filter(t=>flag(t[0])).map(t=>`<button data-sec="${t[0]}"><span>${t[1]}</span>${t[2]}</button>`).join('')}</div>`}
else{
const w='<div class="box">جارٍ التحميل…</div>';
ov.innerHTML=h+w;
try{h+=await SEC[sec]()}catch(e){h+='<div class="box">تعذر التحميل: '+esc(e.code||e.message)+'</div>'}
}
if(ov)ov.innerHTML=h;
}
function open(){
document.body.classList.remove('dopen');
if(!ov){
ov=document.createElement('div');ov.className='mo';
ov.addEventListener('click',async e=>{
const t=e.target;
try{
if(t.closest('#mx')){if(sec){sec=null;draw()}else close();return}
let b=t.closest('[data-sec]');if(b){sec=b.dataset.sec;if(sec==='rand')RANDM=null;return draw()}
b=t.closest('[data-go]');if(b){const [m,c]=b.dataset.go.split('|');return nav(m,c)}
b=t.closest('[data-sh]');if(b){SH=b.dataset.sh;return draw()}
b=t.closest('[data-bd]');if(b){BD=b.dataset.bd;return draw()}
if(t.closest('#m_br')){await boardRefresh(true);return draw()}
if(t.closest('#m_rr')){RANDM=await pick();return draw()}
b=t.closest('[data-lg]');if(b){setLang(b.dataset.lg);return draw()}
b=t.closest('[data-gc]');if(b){
const [gid,amt]=b.dataset.gc.split('|'),w=writeBatch(db);
w.update(doc(db,'gifts',gid),{claimed:true});
w.update(doc(db,'users',uid()),{points:increment(+amt),lastGiftIn:gid});
await w.commit();toast('🎁 استلمت '+amt+' نقطة');return draw();
}
if(t.closest('#m_gs')){
const to=ov.querySelector('#m_gu').value,amt=Math.floor(+ov.querySelector('#m_ga').value||0),note=ov.querySelector('#m_gn').value.trim().slice(0,60);
const mn=Math.max(10,+B.get('gift','min')||10),mx=Math.min(100000,+B.get('gift','max')||5000);
if(!to||amt<mn||amt>mx)return alert('المبلغ لازم يكون بين '+mn+' و '+mx);
const me0=(await getDoc(doc(db,'users',uid()))).data()||{};
if((me0.points||0)<amt)return alert('نقاطك لا تكفي');
if(!confirm('إرسال '+amt+' نقطة؟ ما تقدر ترجعها.'))return;
const ref=doc(collection(db,'gifts')),w=writeBatch(db);
w.set(ref,{from:uid(),to,amount:amt,name:String(me0.name||'').slice(0,30),note,time:Date.now(),claimed:false});
w.update(doc(db,'users',uid()),{points:increment(-amt),lastGift:ref.id});
await w.commit();toast('🎁 تم إرسال الهدية');return draw();
}
}catch(er){alert('تعذر التنفيذ: '+(er.code||er.message))}
});
}
document.body.appendChild(ov);sec=null;draw();
}
function addBtn(){
const dr=document.getElementById('dr');
if(!dr||document.getElementById('mhub'))return;
const b=document.createElement('button');b.className='di';b.id='mhub';
b.innerHTML='<span>✨</span>المزايا';
const cap=dr.querySelector('.cap');
if(cap)dr.insertBefore(b,cap);else dr.appendChild(b);
}
document.addEventListener('click',async e=>{
if(e.target.closest('#mhub')){if(!uid())return alert('سجّل الدخول أولاً');open();return}
const cv=e.target.closest('[data-cv]');
if(cv){
const bar=document.getElementById('cvbar');if(!bar)return;
const cid=bar.dataset.cid,mid=bar.dataset.mid,v=+cv.dataset.cv,ref=doc(db,'cvotes',uid()+'_'+cid);
try{
if(bar.dataset.my==String(v))await deleteDoc(ref);else await setDoc(ref,{uid:uid(),cid,mid,v});
bar.remove();inject();
}catch(er){alert('تعذر التنفيذ: '+(er.code||er.message))}
return;
}
const sh=e.target.closest('#shbtn');
if(sh){shelfSheet();return}
const nm=e.target.closest('#nmbtn');
if(nm){const p=document.getElementById('nmpop');if(p){p.remove();return}nmPop();return}
});
async function shelfSheet(){
const fav=document.querySelector('.acts3 [data-fav]');if(!fav)return;
const mid=fav.dataset.fav,title=(document.querySelector('.mh h1')||{}).textContent||'';
const ref=doc(db,'shelves',uid()+'_'+mid),cur=await getDoc(ref),cl=cur.exists()?cur.data().list:'';
const names=String(B.get('shelf','names')).split(',').map(s=>s.trim()),L=['reading','done','plan','drop'];
const o=document.createElement('div');o.id='shsh';
o.innerHTML=`<div><b>📚 ${esc(title)}</b>${L.map((k,i)=>`<button class="b ${cl===k?'':'g'}" data-pl="${k}">${cl===k?'✓ ':''}${esc(names[i]||k)}</button>`).join('')}${cl?'<button class="b g" data-pl="">🗑️ إزالة من القوائم</button>':''}<button class="b g" data-pl="x">إغلاق</button></div>`;
document.body.appendChild(o);
o.addEventListener('click',async ev=>{
const b=ev.target.closest('[data-pl]');
if(!b){if(ev.target===o)o.remove();return}
const k=b.dataset.pl;
try{
if(k==='x'){o.remove();return}
if(k==='')await deleteDoc(ref);else await setDoc(ref,{uid:uid(),mid,title:title.slice(0,80),list:k,time:Date.now()});
o.remove();toast(k===''?'تمت الإزالة':'✅ تمت الإضافة');
}catch(er){alert('تعذر التنفيذ: '+(er.code||er.message))}
});
}
const CC={};let busy=false;
async function inject(){
if(!uid())return;
const bar=document.querySelector('.acts3');
if(B.on('shelf')&&bar&&bar.querySelector('[data-fav]')&&!document.getElementById('shbtn')){
const b=document.createElement('button');b.id='shbtn';b.className='b g';b.style.cssText='margin:8px 16px;width:calc(100% - 32px)';b.textContent='📚 إضافة لقائمة قراءة';
bar.after(b);
}
const rdv=document.getElementById('rdv');
if(B.on('cvote')&&rdv&&!busy){
const t=(document.querySelector('.rdtl h1')||{}).textContent,n=((document.querySelector('.rdn')||{}).textContent||'').replace('الفصل','').trim(),key=t+'|'+n,old=document.getElementById('cvbar');
if(t&&n&&!(old&&old.dataset.k===key)){
busy=true;
try{
if(old)old.remove();
if(!CC[key]){const m=(await mgs()).find(x=>x.title===t);if(m){const s=await getDocs(query(collection(db,'chapters'),where('mangaId','==',m.id)));const c=s.docs.find(d=>String(d.data().num)===n);if(c)CC[key]={cid:c.id,mid:m.id}}}
const k=CC[key];
if(k&&document.getElementById('rdv')){
const s=await getDocs(query(collection(db,'cvotes'),where('cid','==',k.cid)));
let up=0,dn=0,my=0;s.docs.forEach(d=>{const x=d.data();x.v===1?up++:dn++;if(x.uid===uid())my=x.v});
const show=B.get('cvote','show');
const el=document.createElement('div');el.id='cvbar';el.dataset.k=key;el.dataset.cid=k.cid;el.dataset.mid=k.mid;el.dataset.my=String(my);
el.innerHTML=`<span>هل أعجبك الفصل؟</span><div><button data-cv="1" class="${my===1?'on':''}">👍 ${show?up:''}</button> <button data-cv="-1" class="${my===-1?'on':''}">👎 ${show?dn:''}</button></div>`;
document.getElementById('rdv').parentElement.after(el);
}
}catch(e){}
busy=false;
}
}
const g=document.querySelector('.rdtop>div');
if(B.on('night')&&g&&!document.getElementById('nmbtn')){const b=document.createElement('button');b.id='nmbtn';b.setAttribute('aria-label','وضع ليلي');b.textContent='🌙';g.prepend(b)}
nmApply();
if(ls('lang')==='en')trAll(document.body);
}
function nmApply(){
let s=document.getElementById('nmcss');if(!s){s=document.createElement('style');s.id='nmcss';document.head.appendChild(s)}
if(!B.on('night')){s.textContent='';return}
const b=ls('nm_b')!==null?+ls('nm_b'):(+B.get('night','b')||100),w=ls('nm_s')!==null?+ls('nm_s'):(+B.get('night','s')||0);
s.textContent=`#rdv img{filter:brightness(${b}%) sepia(${w}%)}`;
}
function nmPop(){
const b=ls('nm_b')!==null?+ls('nm_b'):(+B.get('night','b')||100),w=ls('nm_s')!==null?+ls('nm_s'):(+B.get('night','s')||0);
const p=document.createElement('div');p.id='nmpop';
p.innerHTML=`<b>🌙 وضع القراءة</b><label>السطوع <span id="nbv">${b}</span>%</label><input type="range" id="nm_b" min="30" max="100" value="${b}"><label>دفء اللون <span id="nsv">${w}</span>%</label><input type="range" id="nm_s" min="0" max="80" value="${w}"><button class="b g" id="nm_x">تم</button>`;
document.body.appendChild(p);
p.addEventListener('input',e=>{const id=e.target.id;if(id==='nm_b'||id==='nm_s'){ls(id,e.target.value);p.querySelector(id==='nm_b'?'#nbv':'#nsv').textContent=e.target.value;nmApply()}});
p.addEventListener('click',e=>{if(e.target.closest('#nm_x'))p.remove()});
}
const DICT={'الرئيسية':'Home','الإعلانات':'Announcements','المهام':'Missions','الفخر':'Hall of Pride','المتجر':'Store','الدعم':'Support','الترجمة':'Translation','إضافة':'Add','الإدارة':'Admin','الشات':'Chat','حسابي':'My Account','المالك':'Owner','المساعد':'Assistant','معلومات':'Info','تسجيل الخروج':'Log out','تسجيل الدخول':'Log in','دخول':'Login','حساب جديد':'Sign up','نسيت كلمة المرور':'Forgot password','الإيميل':'Email','كلمة المرور':'Password','تصفح كضيف':'Browse as guest','الخصوصية':'Privacy','حقوق النشر':'Copyright','الشروط':'Terms','اتصل بنا':'Contact us','من نحن':'About us','كل الأعمال':'All titles','آخر التحديثات':'Latest updates','الأكثر قراءة':'Most read','الأعلى تقييماً':'Top rated','التفاصيل':'Details','الفصول':'Chapters','التعليقات':'Comments','أضف للمكتبة':'Add to library','في المكتبة':'In library','تقييمك':'Your rating','قراءة':'Read','المزيد':'More','إخفاء':'Hide','حالة القصة':'Status','مستمرة':'Ongoing','مكتملة':'Completed','مشاهدات':'Views','عدد الفصول':'Chapters count','تقييم القراء':'Reader rating','الفصول المتاحة':'Available chapters','التالي':'Next','السابق':'Previous','رجوع':'Back','حفظ':'Save','حذف':'Delete','إلغاء':'Cancel','إرسال':'Send','نشر':'Publish','تعديل':'Edit','بحث':'Search','الإشعارات':'Notifications','الكل':'All','الردود':'Replies','التحديثات':'Updates','هذا الأسبوع':'This week','أقدم':'Older','تعليم الكل كمقروء':'Mark all as read','المتصدرون':'Leaderboard','نجوم الأسبوع':'Stars of the week','المزايا':'Features','إضافات':'Extras','أدواتي':'My tools','رد':'Reply','شراء':'Buy','تفعيل':'Activate','معاينة':'Preview','الإطارات':'Frames','البانرات':'Banners','لوحات التعليق':'Comment boards','شارات الأسماء':'Name plates','أنماط الأسماء':'Name styles','الباقات':'Plans','المستوى':'Level','النقاط':'Points','المعلومات':'Info','المكتبة':'Library','التقييمات':'Ratings','المظهر':'Appearance','مشترياتي':'My purchases','ملصقاتي':'My stickers','الأمان':'Security','متابعة':'Follow','إلغاء المتابعة':'Unfollow','المفضلة':'Favorites','سجل القراءة':'Reading history','اللون':'Color','التصنيفات':'Genres','النوع':'Type','الحالة':'Status','البحث المتقدم':'Advanced search','إعادة تعيين':'Reset','استلام المكافأة':'Claim reward','يومية':'Daily','أسبوعية':'Weekly','شهرية':'Monthly','سنوية':'Yearly','ادعمنا':'Support us','أكبر الداعمين':'Top supporters','اقترح لي':'Surprise me','الهدايا':'Gifts','إنجازاتي':'My achievements','قوائمي':'My lists','تابع القراءة':'Continue reading','جديد المفضلة':'New in favorites','أفضل الفصول':'Best chapters','العرض':'Display'};
const tmap=new Map();
function dictAll(){
const d={...DICT};
String(B.get('lang','dict')||'').split('\n').forEach(l=>{const i=l.indexOf('=');if(i>0){const a=l.slice(0,i).trim(),b=l.slice(i+1).trim();if(a&&b)d[a]=b}});
return d;
}
function trAll(root){
const d=dictAll(),keys=Object.keys(d).sort((a,b)=>b.length-a.length);
const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode&&n.parentNode.nodeName;return (p==='SCRIPT'||p==='STYLE'||p==='TEXTAREA')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
nodes.forEach(n=>{
const s=n.nodeValue;if(!s||!s.trim()||!/[\u0600-\u06FF]/.test(s))return;
let r=s;const t=s.trim();
if(d[t])r=s.replace(t,d[t]);else keys.forEach(k=>{if(r.includes(k))r=r.split(k).join(d[k])});
if(r!==s){if(!tmap.has(n))tmap.set(n,s);n.nodeValue=r}
});
document.querySelectorAll('[placeholder]').forEach(e=>{const p=e.getAttribute('placeholder');if(d[p]){e.dataset.po=p;e.setAttribute('placeholder',d[p])}});
}
function setLang(l){
ls('lang',l);
if(l==='en'){document.documentElement.dir='ltr';document.documentElement.lang='en';trAll(document.body)}
else{tmap.forEach((o,n)=>{n.nodeValue=o});tmap.clear();document.querySelectorAll('[data-po]').forEach(e=>e.setAttribute('placeholder',e.dataset.po));document.documentElement.dir='rtl';document.documentElement.lang='ar'}
}
let tmr=0;
const sched=()=>{clearTimeout(tmr);tmr=setTimeout(inject,150)};
new MutationObserver(sched).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
const dr=document.getElementById('dr');
if(dr){new MutationObserver(()=>{addBtn();if(ls('lang')==='en')trAll(dr)}).observe(dr,{childList:true})}
addBtn();
if(ls('lang')==='en')setLang('en');
B.onChange(()=>{nmApply();addBtn()});
onAuthStateChanged(au,async u=>{
if(!u)return;
try{
if(B.on('newch')&&B.get('newch','toast')){
const last=+ls('nc_t')||0,L=(await newChs()).filter(x=>x.t>last);
if(last&&L.length)setTimeout(()=>toast('🆕 '+L.length+' فصل جديد في مفضلتك: '+L[0].title),2500);
ls('nc_t',String(Date.now()));
}
}catch(e){}
try{await boardRefresh(false)}catch(e){}
sched();
});
