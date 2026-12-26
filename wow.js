import {collection,getDocs,query,where} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const B=window.BARQ;
if(!B)throw new Error('core.js غير موجود');
await B.ready();
const db=B.db,au=B.au;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const N=(id,k)=>+B.get(id,k)||0;
const uid=()=>au.currentUser&&au.currentUser.uid;
const dayN=()=>Math.floor(Date.now()/864e5);
const wkStart=()=>Math.floor((dayN()-2)/7)*7+2;
const toast=t=>{let e=document.getElementById('wtoast');if(e)e.remove();e=document.createElement('div');e.id='wtoast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),6000)};
B.register({id:'w_tts',name:'🔊 استماع لوصف العمل',desc:'زر في صفحة كل عمل يقرأ الوصف بصوت عربي',fields:[{k:'rate',label:'سرعة القراءة (0.5 إلى 1.5)',type:'num',def:1}]});
B.register({id:'w_cc',name:'🎨 لون خاص لكل عمل',desc:'صفحة كل عمل تأخذ لوناً مميزاً مشتقاً من اسمه',defOn:false,fields:[{k:'s',label:'تشبّع اللون % (0-100)',type:'num',def:70},{k:'l',label:'سطوع اللون % (30-80)',type:'num',def:60}]});
B.register({id:'w_flame',name:'🔥 لهب سلسلة الدخول',desc:'عدّاد أيام الدخول المتتالية في الأعلى + تذكير مسائي',fields:[{k:'hour',label:'ساعة التذكير (0-23)',type:'num',def:20}]});
B.register({id:'w_goal',name:'🎯 هدف القراءة الأسبوعي',desc:'حلقة تقدم لعدد الفصول التي تقرأها كل أسبوع',fields:[{k:'g',label:'الهدف الافتراضي (فصول في الأسبوع)',type:'num',def:20}]});
B.register({id:'w_wrap',name:'🎁 ملخصي (Wrapped) وبطاقة المشاركة',desc:'إحصائيات قراءتك + بطاقة صورة جميلة تشاركها',fields:[]});
B.register({id:'w_time',name:'⏱️ وقت القراءة وتذكير راحة العين',desc:'يحسب وقتك في القارئ ويذكّرك بالاستراحة',fields:[{k:'brk',label:'التذكير كل (دقيقة قراءة متواصلة)',type:'num',def:30}]});
B.register({id:'w_bm',name:'🔖 إشارات مرجعية في الفصول',desc:'احفظ مكانك في أي فصل مع ملاحظة، وارجع له بضغطة',fields:[]});
B.register({id:'w_sel',name:'🌍 ترجمة النص المحدّد فوراً',desc:'حدّد أي نص (تعليق، وصف...) تظهر لك ترجمته',defOn:false,fields:[]});
B.register({id:'w_voice',name:'🎙️ أوامر صوتية',desc:'قل "افتح المتجر" أو "ابحث عن سولو ليفلنج" وينفذها لك',defOn:false,fields:[]});
B.register({id:'w_amb',name:'🌧️ أجواء القراءة',desc:'أصوات مطر وموج وريح مولّدة داخل المتصفح بدون ملفات',fields:[]});
const st=document.createElement('style');
st.textContent=`#wtoast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);z-index:264;background:#222;color:#fff;border:1px solid var(--line);padding:10px 16px;border-radius:16px;font-size:14px;max-width:90%;text-align:center;line-height:1.8}
.wo{position:fixed;inset:0;z-index:91;background:#0b0b0bf7;overflow:auto;max-width:640px;margin:auto;padding-bottom:60px}
.wo .lbh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;font-size:20px;position:sticky;top:0;background:#0b0b0bf7;z-index:2}
.wo .lbh button{font-size:24px;padding:4px 10px;color:inherit;background:none;border:0}
.wo .tl{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:0 16px}
.wo .tl button{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 4px;color:inherit;font:inherit;display:grid;gap:6px;font-size:13px}.wo .tl span{font-size:28px}
.wo .rw{display:flex;gap:8px;justify-content:center}.wo h2{font-size:18px;margin:14px 16px 8px}
.wo .bar{display:flex;align-items:flex-end;gap:6px;height:90px;justify-content:center}.wo .bar i{width:26px;background:var(--ac);border-radius:8px 8px 0 0;display:block}
.wo .rw2{margin:0 16px 8px;padding:12px;background:var(--card);border:1px solid var(--line);border-radius:14px;display:flex;justify-content:space-between;gap:8px;align-items:center}
#wflame{font-weight:800;color:#fb923c;font-size:14px}
#wmic{position:fixed;bottom:134px;left:14px;z-index:40;width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:inherit;font-size:20px}#wmic.on{background:#e11d48}
#wseltr{position:fixed;z-index:300;padding:8px 14px;border-radius:14px;border:0;background:var(--ac);color:#fff;font:inherit;font-weight:700;box-shadow:0 6px 18px #0009}
#wselpop{position:fixed;left:10px;right:10px;bottom:20px;max-width:560px;margin:auto;z-index:301;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;display:grid;gap:8px;line-height:1.9;white-space:pre-wrap}
#wbmpop{position:fixed;inset:0;z-index:302;background:#000a;display:grid;place-items:center;padding:20px}#wbmpop>div{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:16px;max-width:360px;width:100%;display:grid;gap:10px}`;
document.head.appendChild(st);
const fake=a=>{const e=document.createElement('span');Object.entries(a).forEach(([k,v])=>e.setAttribute(k,v));e.style.display='none';document.body.appendChild(e);e.click();e.remove()};
const wait=(f,ms=4000)=>new Promise(r=>{const t0=Date.now(),i=setInterval(()=>{const x=f();if(x||Date.now()-t0>ms){clearInterval(i);r(x)}},100)});
let RC=null,RT=0;
async function ownReads(){if(RC&&Date.now()-RT<6e4)return RC;RC=(await getDocs(query(collection(db,'reads'),where('uid','==',uid())))).docs.map(d=>d.data());RT=Date.now();return RC}
async function loginDays(){return new Set((await getDocs(query(collection(db,'logins'),where('uid','==',uid())))).docs.map(d=>d.data().d))}
let CH=null,MGM=null;
async function chMap(){if(!CH){CH={};(await getDocs(collection(db,'chapters'))).docs.forEach(d=>{const x=d.data();CH[d.id]={mid:x.mangaId,num:x.num}})}return CH}
async function mgMap(){if(!MGM){MGM={};(await getDocs(collection(db,'manga'))).docs.forEach(d=>{MGM[d.id]={id:d.id,...d.data()}})}return MGM}
function streakOf(D){let n=0,d=dayN();if(!D.has(d))d--;while(D.has(d)){n++;d--}return n}
function longest(D){const a=[...D].sort((x,y)=>x-y);let b=0,c=0,p=-9;a.forEach(d=>{c=d===p+1?c+1:1;p=d;if(c>b)b=c});return b}
let ambCtx=null,ambNodes=[],ambMode=ls('w_amb')||'';
function ambStop(){ambNodes.forEach(n=>{try{n.stop()}catch(e){}});ambNodes=[];ambMode=''}
function ambStart(mode,vol){
ambStop();
ambCtx=ambCtx||new (window.AudioContext||window.webkitAudioContext)();
if(ambCtx.state==='suspended')ambCtx.resume();
const n=ambCtx.sampleRate*2,buf=ambCtx.createBuffer(1,n,ambCtx.sampleRate),d=buf.getChannelData(0);
let last=0;
for(let i=0;i<n;i++){const w=Math.random()*2-1;if(mode==='ocean'){last=(last+.02*w)/1.02;d[i]=last*3.5}else d[i]=w}
const src=ambCtx.createBufferSource();src.buffer=buf;src.loop=true;
const f=ambCtx.createBiquadFilter(),g=ambCtx.createGain();g.gain.value=vol;
const lfo=ambCtx.createOscillator(),lg=ambCtx.createGain();
if(mode==='rain'){f.type='highpass';f.frequency.value=1400;lfo.frequency.value=.3;lg.gain.value=vol*.15;lfo.connect(lg);lg.connect(g.gain)}
else if(mode==='wind'){f.type='bandpass';f.frequency.value=550;f.Q.value=.7;lfo.frequency.value=.15;lg.gain.value=260;lfo.connect(lg);lg.connect(f.frequency)}
else{f.type='lowpass';f.frequency.value=750;lfo.frequency.value=.11;lg.gain.value=vol*.7;lfo.connect(lg);lg.connect(g.gain)}
src.connect(f);f.connect(g);g.connect(ambCtx.destination);
src.start();lfo.start();ambNodes=[src,lfo];ambMode=mode;ls('w_amb',mode);
}
const PERSONA=[['أكشن','محارب الظلام ⚔️'],['رومانس','قلب شاعري 💘'],['كوميد','ملك الضحك 😂'],['خيال','ساحر العوالم 🧙'],['فنتازيا','ساحر العوالم 🧙'],['رعب','صائد الكوابيس 👻'],['دراما','فيلسوف المشاعر 🎭'],['مغامر','مستكشف الآفاق 🧭']];
const persona=g=>{const p=PERSONA.find(x=>String(g||'').includes(x[0]));return p?p[1]:'قارئ شغوف 📚'};
async function wrapStats(per){
const rs=await ownReads(),d=new Date(),ms=Math.floor(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)/864e5),ys=Math.floor(Date.UTC(d.getUTCFullYear(),0,1)/864e5),d0=per==='m'?ms:per==='y'?ys:0;
const R=rs.filter(x=>x.d>=d0),ch=await chMap(),mg=await mgMap(),byM={},byD={},gen={};
R.forEach(x=>{const c=ch[x.cid];if(!c)return;byM[c.mid]=(byM[c.mid]||0)+1;byD[x.d]=(byD[x.d]||0)+1;const m=mg[c.mid];if(m)String(m.genre||'').split(/[,،]/).map(s=>s.trim()).filter(Boolean).forEach(g=>gen[g]=(gen[g]||0)+1)});
const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0];
const tm=top(byM),tg=top(gen),bd=top(byD);
return {total:R.length,manga:Object.keys(byM).length,days:Object.keys(byD).length,topManga:tm?(mg[tm[0]]||{}).title:'—',topMangaN:tm?tm[1]:0,genre:tg?tg[0]:'—',best:bd?bd[1]:0,streak:longest(await loginDays())};
}
async function makeCard(s,per){
const me=B.me||{},c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
try{await document.fonts.ready}catch(e){}
const ac=getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||'#8b5cf6';
const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,ac);g.addColorStop(.55,'#12121a');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,1080,1350);
x.direction='rtl';x.textAlign='center';x.fillStyle='#fff';
x.font='bold 54px Tajawal,sans-serif';x.fillText('MANGA BARQ',540,110);
x.font='bold 70px Tajawal,sans-serif';x.fillText('ملخص قراءتي '+(per==='m'?'هذا الشهر':per==='y'?'هذه السنة':'كل الأوقات'),540,230);
x.font='bold 50px Tajawal,sans-serif';x.fillText(String(me.name||''),540,320);
x.font='bold 150px Tajawal,sans-serif';x.fillText(String(s.total),540,520);
x.font='bold 46px Tajawal,sans-serif';x.fillText('فصل مقروء',540,590);
const L=[['⭐ '+persona(s.genre),''],['📚 '+s.manga+' عمل مختلف',''],['🔥 أطول سلسلة: '+s.streak+' يوم',''],['❤️ تصنيفك المفضل: '+s.genre,''],['🏆 الأكثر قراءة: '+String(s.topManga).slice(0,24),'']];
x.font='bold 48px Tajawal,sans-serif';
L.forEach((l,i)=>{x.fillStyle='#ffffff18';x.beginPath();x.roundRect(90,680+i*112,900,92,28);x.fill();x.fillStyle='#fff';x.fillText(l[0],540,742+i*112)});
x.font='36px Tajawal,sans-serif';x.fillStyle='#ffffffaa';x.fillText('benzoom.github.io/BARQ',540,1290);
return c;
}
const SEC={
async goal(){
const r=await ownReads(),n=r.filter(x=>x.d>=wkStart()).length,g=+ls('w_goal')||N('w_goal','g')||20,p=Math.min(1,n/g),C=2*Math.PI*52;
if(p>=1&&ls('w_gdone')!==String(wkStart())){ls('w_gdone',String(wkStart()));toast('🎉 حققت هدفك الأسبوعي!')}
return `<div class="box" style="text-align:center"><svg width="150" height="150" viewBox="0 0 140 140"><circle cx="70" cy="70" r="52" stroke="#ffffff22" stroke-width="12" fill="none"/><circle cx="70" cy="70" r="52" stroke="var(--ac)" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-p)}" transform="rotate(-90 70 70)"/><text x="70" y="78" text-anchor="middle" font-size="26" fill="currentColor" font-weight="800">${n}/${g}</text></svg><div>فصول هذا الأسبوع</div><div class="rw" style="margin-top:8px"><button class="b g" data-g="-5">−5</button><button class="b g" data-g="5">+5</button></div>${p>=1?'<div class="ok">🎉 حققت هدفك!</div>':''}<div class="cap">الهدف يتغير بالأزرار (يتحفظ على جهازك). الأسبوع يبدأ السبت.</div></div>`;
},
async wrap(){
return `<div class="box"><div class="rw"><button class="b g" data-wp="m">هذا الشهر</button><button class="b g" data-wp="y">هذه السنة</button><button class="b g" data-wp="a">الكل</button></div><div id="wrapout" class="cap" style="text-align:center;margin-top:10px">اختر الفترة لأحسب ملخصك</div></div>`;
},
async bm(){
let L=[];try{L=JSON.parse(ls('w_bm')||'[]')}catch(e){}
return L.map((b,i)=>`<div class="rw2"><div><b>${esc(b.title)}</b><div class="cap">الفصل ${esc(b.num)}${b.note?' · '+esc(b.note):''}</div></div><div class="rw"><button class="sm" data-bo="${i}">فتح</button><button class="sm" data-bd="${i}">🗑</button></div></div>`).join('')||'<div class="box">ما عندك إشارات. افتح أي فصل واضغط 🔖 في الأعلى.</div>';
},
async time(){
const days=[];for(let i=6;i>=0;i--){const d=dayN()-i;days.push([d,Math.round((+ls('w_rt_'+d)||0)/60)])}
const mx=Math.max(10,...days.map(x=>x[1])),today=days[6][1];
return `<div class="box" style="text-align:center"><b style="font-size:28px">${today} دقيقة</b><div class="cap">وقت قراءتك اليوم</div><div class="bar" style="margin-top:12px">${days.map(([d,m])=>`<div style="text-align:center"><i style="height:${Math.max(4,m/mx*80)}px"></i><div class="cap">${m}</div></div>`).join('')}</div><div class="cap">آخر 7 أيام (بالدقائق)</div></div>`;
},
async amb(){
const v=ls('w_av')||'0.3';
return `<div class="box" style="text-align:center"><div class="rw">${[['rain','🌧️ مطر'],['ocean','🌊 موج'],['wind','🍃 ريح']].map(([k,n])=>`<button class="b ${ambMode===k?'':'g'}" data-am="${k}">${n}</button>`).join('')}</div><div class="rw" style="margin-top:10px"><button class="b g" data-am="off">⏹️ إيقاف</button></div><label class="cap">مستوى الصوت</label><input type="range" id="w_av" min="0.05" max="0.8" step="0.05" value="${v}"><div class="cap">الأصوات تُولَّد داخل جوالك ولا تستهلك إنترنت. تستمر وأنت تقرأ.</div></div>`;
}
};
const TL=[['goal','🎯','هدفي الأسبوعي','w_goal'],['wrap','🎁','ملخصي','w_wrap'],['bm','🔖','إشاراتي','w_bm'],['time','⏱️','وقت القراءة','w_time'],['amb','🌧️','أجواء القراءة','w_amb']];
let ov=null,sec=null;
async function draw(){
if(!ov)return;
let h=`<div class="lbh"><button id="wx" aria-label="${sec?'رجوع':'إغلاق'}">${sec?'→':'✕'}</button><b>🌟 مفاجآت</b><span style="width:44px"></span></div>`;
if(!sec)h+=`<div class="tl">${TL.filter(t=>B.on(t[3])).map(t=>`<button data-sc="${t[0]}"><span>${t[1]}</span>${t[2]}</button>`).join('')}</div>`;
else{ov.innerHTML=h+'<div class="box">جارٍ التحميل…</div>';try{h+=await SEC[sec]()}catch(e){h+='<div class="box">تعذر التحميل: '+esc(e.code||e.message)+'</div>'}}
if(ov)ov.innerHTML=h;
}
async function openBm(b){
if(ov){ov.remove();ov=null}
document.body.classList.remove('dopen');
const ms=await mgMap(),m=Object.values(ms).find(x=>x.title===b.title);if(!m)return toast('ما لقيت العمل');
fake({'data-m':m.id});
const tab=await wait(()=>document.querySelector('[data-mt="chap"]'));if(!tab)return;tab.click();
const btn=await wait(()=>document.querySelector('.chr[data-num="'+b.num+'"] [data-ch]'));if(!btn)return toast('ما لقيت الفصل');
btn.click();
await wait(()=>document.getElementById('rdv'));
setTimeout(()=>scrollTo(0,b.y||0),900);
}
function openHub(){
document.body.classList.remove('dopen');
if(!ov){
ov=document.createElement('div');ov.className='wo';
ov.addEventListener('click',async e=>{
const t=e.target;
try{
if(t.closest('#wx')){if(sec){sec=null;draw()}else{ov.remove();ov=null}return}
let b=t.closest('[data-sc]');if(b){sec=b.dataset.sc;return draw()}
b=t.closest('[data-g]');if(b){const g=Math.max(5,(+ls('w_goal')||N('w_goal','g')||20)+(+b.dataset.g));ls('w_goal',String(g));return draw()}
b=t.closest('[data-am]');if(b){const m=b.dataset.am;if(m==='off')ambStop();else ambStart(m,+ls('w_av')||.3);return draw()}
b=t.closest('[data-bo]');if(b){let L=JSON.parse(ls('w_bm')||'[]');return openBm(L[+b.dataset.bo])}
b=t.closest('[data-bd]');if(b){let L=JSON.parse(ls('w_bm')||'[]');L.splice(+b.dataset.bd,1);ls('w_bm',JSON.stringify(L));return draw()}
b=t.closest('[data-wp]');if(b){
const out=ov.querySelector('#wrapout');out.textContent='⏳ جارٍ الحساب…';
const per=b.dataset.wp,s=await wrapStats(per),c=await makeCard(s,per);
out.innerHTML=`<img src="${c.toDataURL('image/png')}" style="width:100%;border-radius:20px"><div class="rw" style="margin-top:10px"><button class="b" id="w_sh">📤 مشاركة</button><button class="b g" id="w_sv">💾 حفظ</button></div>`;
out._c=c;return;
}
if(t.closest('#w_sh')||t.closest('#w_sv')){
const c=ov.querySelector('#wrapout')._c;if(!c)return;
c.toBlob(async bl=>{
const f=new File([bl],'my-barq-wrapped.png',{type:'image/png'});
if(t.closest('#w_sh')&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'ملخص قراءتي في مانجا برق'})}catch(e){}}
else{const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='my-barq-wrapped.png';a.click()}
});
}
}catch(er){alert('تعذر التنفيذ: '+(er.message||er.code))}
});
ov.addEventListener('input',e=>{if(e.target.id==='w_av'){ls('w_av',e.target.value);if(ambMode&&ambNodes.length)ambStart(ambMode,+e.target.value)}});
}
document.body.appendChild(ov);sec=null;draw();
}
function addBtn(){
const dr=document.getElementById('dr');
if(!dr||document.getElementById('whub'))return;
const b=document.createElement('button');b.className='di';b.id='whub';
b.innerHTML='<span>🌟</span>مفاجآت';
const cap=dr.querySelector('.cap');
if(cap)dr.insertBefore(b,cap);else dr.appendChild(b);
}
document.addEventListener('click',async e=>{
if(e.target.closest('#whub')){if(!uid())return alert('سجّل الدخول أولاً');return openHub()}
const tt=e.target.closest('#wtts');
if(tt){
if(speechSynthesis.speaking){speechSynthesis.cancel();tt.textContent='🔊 استمع للوصف';return}
const d=document.querySelector('.desc');if(!d)return;
const u=new SpeechSynthesisUtterance(d.textContent);u.lang='ar-SA';u.rate=Math.min(1.5,Math.max(.5,N('w_tts','rate')||1));u.onend=()=>{tt.textContent='🔊 استمع للوصف'};
speechSynthesis.speak(u);tt.textContent='⏹️ إيقاف';return;
}
if(e.target.closest('#wbmbtn')){
const t=(document.querySelector('.rdtl h1')||{}).textContent,n=((document.querySelector('.rdn')||{}).textContent||'').replace('الفصل','').trim();
if(!t||!n)return;
const y=Math.round(scrollY),o=document.createElement('div');o.id='wbmpop';
o.innerHTML=`<div><b>🔖 إشارة في ${esc(t)} ف${esc(n)}</b><input id="wbmn" maxlength="60" placeholder="ملاحظة (اختياري)"><button class="b" id="wbms">حفظ الإشارة</button><button class="b g" id="wbmx">إلغاء</button></div>`;
document.body.appendChild(o);
o.addEventListener('click',ev=>{
if(ev.target.closest('#wbmx')||ev.target===o){o.remove();return}
if(ev.target.closest('#wbms')){let L=[];try{L=JSON.parse(ls('w_bm')||'[]')}catch(x){}L.unshift({title:t,num:n,y,note:o.querySelector('#wbmn').value.trim(),t:Date.now()});ls('w_bm',JSON.stringify(L.slice(0,50)));o.remove();toast('🔖 تم حفظ الإشارة')}
});
return;
}
});
let selTxt='';
function selShow(){
let b=document.getElementById('wseltr');
const s=getSelection(),t=String(s||'').trim();
const bad=!B.on('w_sel')||!B.studio||!uid()||t.length<3||t.length>600||!s.rangeCount||(s.anchorNode&&s.anchorNode.parentElement&&s.anchorNode.parentElement.closest('input,textarea,.wo,#wseltr,#wselpop'));
if(bad){if(b)b.remove();return}
selTxt=t;
const r=s.getRangeAt(0).getBoundingClientRect();
if(!b){b=document.createElement('button');b.id='wseltr';b.textContent='🌍 ترجم';b.addEventListener('pointerdown',ev=>ev.preventDefault());document.body.appendChild(b);
b.addEventListener('click',async()=>{
const txt=selTxt;b.remove();
let p=document.getElementById('wselpop');if(p)p.remove();
p=document.createElement('div');p.id='wselpop';p.innerHTML='<div>⏳ جارٍ الترجمة…</div>';document.body.appendChild(p);
try{
const ar=/[\u0600-\u06FF]/.test(txt),out=await B.studio.ai([{role:'system',content:ar?'Translate the following Arabic text into natural English. Output only the translation.':'ترجم النص التالي إلى العربية ترجمة دقيقة وطبيعية. أخرج الترجمة فقط.'},{role:'user',content:txt}],700);
p.innerHTML=`<div><b>${ar?'English':'العربية'}</b></div><div>${esc(out)}</div><div style="display:flex;gap:8px"><button class="b g" id="wsc">📋 نسخ</button><button class="b g" id="wsx">إغلاق</button></div>`;
p.querySelector('#wsc').onclick=()=>navigator.clipboard.writeText(out).then(()=>toast('تم النسخ'));
p.querySelector('#wsx').onclick=()=>p.remove();
}catch(er){p.innerHTML='<div>تعذرت الترجمة: '+esc(er.message||er.code)+'</div><button class="b g" id="wsx">إغلاق</button>';p.querySelector('#wsx').onclick=()=>p.remove()}
});
}
b.style.top=Math.max(8,Math.min(innerHeight-50,r.bottom+8))+'px';
b.style.left=Math.max(8,Math.min(innerWidth-110,r.left))+'px';
}
let selT=0;
document.addEventListener('selectionchange',()=>{clearTimeout(selT);selT=setTimeout(selShow,350)});
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const CMD=[['الرئيسية','home'],['الرئيسيه','home'],['المتجر','store'],['المهام','tasks'],['الاشعارات','notifs'],['الإشعارات','notifs'],['حسابي','profile'],['الملف','profile'],['الاعلانات','ann'],['الإعلانات','ann'],['الفخر','hall'],['الدعم','support'],['المالك','owner']];
async function voice(t){
t=String(t).replace(/[\u064B-\u0652]/g,'').trim();
toast('🎙️ '+t);
const m=t.match(/(?:ابحث عن|بحث عن|دور على|ابحث)\s+(.+)/);
if(m){fake({'data-v':'sr'});const i=await wait(()=>document.getElementById('sqi'));if(i){i.value=m[1];i.dispatchEvent(new Event('input',{bubbles:true}))}return}
const c=CMD.find(x=>t.includes(x[0]));
if(c){document.body.classList.remove('dopen');fake({'data-v':c[1]});return}
if(/(انزل|تحت)/.test(t))return scrollBy({top:innerHeight*.8,behavior:'smooth'});
if(/(اطلع|فوق|الأعلى|الاعلى)/.test(t))return scrollTo({top:0,behavior:'smooth'});
toast('ما فهمت: '+t);
}
let rec=null;
document.addEventListener('click',e=>{
const b=e.target.closest('#wmic');if(!b)return;
if(rec){try{rec.stop()}catch(x){}return}
rec=new SR();rec.lang='ar-SA';rec.interimResults=false;
rec.onresult=ev=>voice(ev.results[0][0].transcript);
rec.onend=()=>{b.classList.remove('on');rec=null};
rec.onerror=()=>{b.classList.remove('on');rec=null};
b.classList.add('on');rec.start();
});
let tm=0,brkAcc=0,flameAt=0;
async function tick(){
addBtn();
const rd=!!document.getElementById('rdv'),app=document.getElementById('app');
const d=document.querySelector('.desc');
if(B.on('w_tts')&&d&&!document.getElementById('wtts')&&window.speechSynthesis){const b=document.createElement('button');b.id='wtts';b.className='sm';b.style.cssText='margin:6px 16px;display:block';b.textContent='🔊 استمع للوصف';d.after(b)}
if(!d){const b=document.getElementById('wtts');if(b)b.remove();if(window.speechSynthesis&&speechSynthesis.speaking)speechSynthesis.cancel()}
if(app){
const h1=document.querySelector('.mh h1');
if(B.on('w_cc')&&h1){let h=0;for(const ch of h1.textContent)h=(h*31+ch.charCodeAt(0))%360;app.style.setProperty('--ac','hsl('+h+','+(N('w_cc','s')||70)+'%,'+(N('w_cc','l')||60)+'%)')}
else app.style.removeProperty('--ac');
}
const g=document.querySelector('.rdtop>div');
if(B.on('w_bm')&&g&&!document.getElementById('wbmbtn')){const b=document.createElement('button');b.id='wbmbtn';b.setAttribute('aria-label','إشارة');b.textContent='🔖';g.prepend(b)}
if(B.on('w_time')&&rd&&document.visibilityState==='visible'){
const k='w_rt_'+dayN();ls(k,String((+ls(k)||0)+2.5));
brkAcc+=2.5;const lim=(N('w_time','brk')||30)*60;
if(brkAcc>=lim){brkAcc=0;toast('👀 قرأت فترة طويلة! انظر لشيء بعيد 20 ثانية وخذ استراحة')}
}
if(!rd)brkAcc=0;
let mc=document.getElementById('wmic');
if(B.on('w_voice')&&SR){if(!mc){mc=document.createElement('button');mc.id='wmic';mc.textContent='🎙️';mc.setAttribute('aria-label','أمر صوتي');document.body.appendChild(mc)}}else if(mc)mc.remove();
if(!B.on('w_sel')){const b=document.getElementById('wseltr');if(b)b.remove()}
if(B.on('w_flame')&&uid()&&Date.now()-flameAt>6e5){
flameAt=Date.now();
try{
const D=await loginDays(),n=streakOf(D);
let f=document.getElementById('wflame');const w=document.getElementById('who');
if(!f&&w){f=document.createElement('span');f.id='wflame';w.parentNode.insertBefore(f,w)}
if(f)f.textContent=n?'🔥 '+n:'';
const hr=new Date().getHours(),day=String(dayN());
if(n>0&&hr>=(N('w_flame','hour')||20)&&ls('w_fr')!==day){
const rs=await ownReads();
if(!rs.some(x=>x.d===dayN())){ls('w_fr',day);toast('🔥 سلسلتك '+n+' أيام! اقرأ فصلاً اليوم عشان تحافظ عليها')}
}
}catch(e){}
}
if(!B.on('w_flame')){const f=document.getElementById('wflame');if(f)f.remove()}
}
new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(tick,250)}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
const dr=document.getElementById('dr');
if(dr)new MutationObserver(addBtn).observe(dr,{childList:true});
B.onChange(tick);
onAuthStateChanged(au,()=>{flameAt=0;RC=null;setTimeout(tick,800)});
setInterval(tick,2500);
tick();
