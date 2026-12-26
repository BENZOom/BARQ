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
const img=u=>/^(https:\/\/|data:image\/)/.test(u||'')?String(u).replace(/['"()\s]/g,''):'';
const toast=t=>{let e=document.getElementById('r1toast');if(e)e.remove();e=document.createElement('div');e.id='r1toast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),6000)};
const F=[['r_mood','🎭 مزاجي اليوم','اختر مزاجك ويرشّح لك الموقع أعمالاً تناسبه'],['r_cap','🕰️ كبسولة الزمن','اكتب رسالة لنفسك تنفتح بعد أسبوع أو سنة'],['r_dna','🧬 حمضي القرائي','حلزون DNA ملوّن بنسب تصنيفاتك المفضلة'],['r_twin','🤝 توأم الأذواق','يدلك على الأعضاء الأقرب لذوقك'],['r_guess','🧩 تحدّي الغموض اليومي','خمّن العمل من غلاف ضبابي، واحد جديد كل يوم'],['r_pass','🛂 جواز سفر القارئ','أختام لكل بلد قرأت منه (ياباني، كوري، صيني...)'],['r_wheel','🎡 عجلة الاختيار','لا تعرف تقرأ إيش؟ لف العجلة'],['r_garden','🌳 حديقة التركيز','جلسات قراءة مركّزة، كل جلسة تزرع شجرة'],['r_heat','🗓️ خريطة نشاطي','خريطة حرارية لأيام قراءتك وساعات الذروة'],['r_fit','⏲️ عندي وقت','قل كم دقيقة عندك ويرشّح فصولاً تناسبها']];
F.forEach(([id,name,desc])=>B.register({id,name,desc,fields:id==='r_garden'?[{k:'min',label:'مدة الجلسة الافتراضية (دقيقة)',type:'num',def:25}]:id==='r_fit'?[{k:'spp',label:'ثواني القراءة التقريبية للصفحة',type:'num',def:20}]:[]}));
const st=document.createElement('style');
st.textContent=`#r1toast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);z-index:266;background:#222;color:#fff;border:1px solid var(--line);padding:10px 16px;border-radius:16px;font-size:14px;max-width:90%;text-align:center;line-height:1.8}
.r1{position:fixed;inset:0;z-index:91;background:#0b0b0bf7;overflow:auto;max-width:640px;margin:auto;padding-bottom:70px}
.r1 .lbh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;font-size:20px;position:sticky;top:0;background:#0b0b0bf7;z-index:2}
.r1 .lbh button{font-size:24px;padding:4px 10px;color:inherit;background:none;border:0}
.r1 .tl{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:0 16px}
.r1 .tl button{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px 4px;color:inherit;font:inherit;display:grid;gap:6px;font-size:13px}.r1 .tl span{font-size:30px}
.r1 .rw{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.r1 h2{font-size:18px;margin:14px 16px 8px}
.r1 .mt{display:grid;gap:10px;margin:0 16px 10px;padding:12px;background:var(--card);border:1px solid var(--line);border-radius:16px}
.r1 .gt{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;text-align:center;font-size:26px}
.r1 .stamp{width:96px;height:96px;border-radius:50%;border:4px double var(--ac);display:grid;place-items:center;text-align:center;font-size:12px;line-height:1.4;margin:6px}.r1 .stamp.off{opacity:.25;filter:grayscale(1)}
.r1 .gimg{height:220px;border-radius:18px;background-size:cover;background-position:center;transition:filter .5s}
.r1 .sg{display:flex;gap:6px;justify-content:center}.r1 .sg i{width:34px;height:10px;border-radius:9px;background:#ffffff22;display:block}.r1 .sg i.on{background:var(--ac)}`;
document.head.appendChild(st);
const fake=a=>{const e=document.createElement('span');Object.entries(a).forEach(([k,v])=>e.setAttribute(k,v));e.style.display='none';document.body.appendChild(e);e.click();e.remove()};
const wait=(f,ms=4000)=>new Promise(r=>{const t0=Date.now(),i=setInterval(()=>{const x=f();if(x||Date.now()-t0>ms){clearInterval(i);r(x)}},100)});
let ov=null,sec=null;
async function nav(mid,cid){
if(ov){ov.remove();ov=null}
document.body.classList.remove('dopen');
fake({'data-m':mid});
if(!cid)return;
const tab=await wait(()=>document.querySelector('[data-mt="chap"]'));if(!tab)return;tab.click();
const ch=await wait(()=>document.querySelector('[data-ch="'+cid+'"]'));if(ch)ch.click();
}
let RC=null,RT=0;
async function ownReads(){if(RC&&Date.now()-RT<6e4)return RC;RC=(await getDocs(query(collection(db,'reads'),where('uid','==',uid())))).docs.map(d=>d.data());RT=Date.now();return RC}
let CH=null,MG=null;
async function chMap(){if(!CH){CH={};(await getDocs(collection(db,'chapters'))).docs.forEach(d=>{const x=d.data();CH[d.id]={mid:x.mangaId,num:x.num,pages:(x.pages||[]).length}})}return CH}
async function mgMap(){if(!MG){MG={};(await getDocs(collection(db,'manga'))).docs.forEach(d=>{MG[d.id]={id:d.id,...d.data()}})}return MG}
const gsplit=m=>String(m.genre||'').split(/[,،]/).map(s=>s.trim()).filter(Boolean);
async function genStats(){
const rs=await ownReads(),ch=await chMap(),mg=await mgMap(),g={};
rs.forEach(x=>{const c=ch[x.cid];if(!c)return;const m=mg[c.mid];if(m)gsplit(m).forEach(k=>g[k]=(g[k]||0)+1)});
return Object.entries(g).sort((a,b)=>b[1]-a[1]);
}
const PAL=['#f43f5e','#f59e0b','#10b981','#3b82f6','#a855f7','#ec4899'];
const MOODS=[['😭','أبي أبكي',['دراما','مأساة','رومانس','حزين']],['🔥','متحمس',['أكشن','مغامر','قتال']],['😂','أبي أضحك',['كوميد','مدرس','يومي','فكاه']],['💘','رومانسي',['رومانس','حب']],['😱','أبي أرتعب',['رعب','غموض','إثارة','نفسي']],['🧙','أهرب لعالم ثاني',['خيال','فنتازيا','سحر']],['😌','هدوء',['شريحة','يومي','طبخ','موسيق']]];
let FS=null;try{FS=JSON.parse(ls('r_fs')||'null')}catch(e){}
let hid=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(FS&&hid&&Date.now()-hid>6e4)failFocus()});
function planted(){let g=[];try{g=JSON.parse(ls('r_gd')||'[]')}catch(e){}return g}
function addTree(e){const g=planted();g.push({e,t:Date.now()});ls('r_gd',JSON.stringify(g.slice(-120)))}
function failFocus(){if(!FS)return;addTree('🥀');FS=null;ls('r_fs','null');toast('🥀 ذبلت شجرتك لأنك خرجت من الموقع')}
function doneFocus(){if(!FS)return;const m=FS.min;addTree(m>=45?'🌲':m>=25?'🌳':'🌱');FS=null;ls('r_fs','null');toast('🌳 اكتملت الجلسة! زرعت شجرة جديدة')}
const SEC={
async mood(){
return `<div class="mt"><b>كيف مزاجك الحين؟</b><div class="rw">${MOODS.map((m,i)=>`<button class="b g" data-mo="${i}" style="width:auto">${m[0]} ${m[1]}</button>`).join('')}</div></div><div id="moout"></div>`;
},
async cap(){
let L=[];try{L=JSON.parse(ls('r_cap')||'[]')}catch(e){}
const now=Date.now();
return `<div class="mt"><b>اكتب رسالة لنفسك في المستقبل</b><textarea id="r_ct" rows="4" maxlength="500" placeholder="وش تتمنى تكون سويت؟ أي عمل بتكون خلصته؟"></textarea><select id="r_cd"><option value="7">تنفتح بعد أسبوع</option><option value="30">بعد شهر</option><option value="90">بعد 3 شهور</option><option value="365">بعد سنة</option></select><button class="b" id="r_cs">🕰️ أغلق الكبسولة</button></div>${L.map((c,i)=>c.u<=now?`<div class="mt"><b>📬 كبسولة مفتوحة (${new Date(c.t).toLocaleDateString('ar')})</b><div style="white-space:pre-wrap">${esc(c.x)}</div>${c.l?`<div class="cap">كنت تقرأ وقتها: ${esc(c.l)}</div>`:''}<button class="b g" data-cd="${i}">حذف</button></div>`:`<div class="mt">🔒 كبسولة مقفلة، تنفتح بعد ${Math.ceil((c.u-now)/864e5)} يوم</div>`).join('')}`;
},
async dna(){
const g=await genStats();if(!g.length)return '<div class="box">اقرأ فصولاً أولاً ليتكوّن حمضك 🧬</div>';
const top=g.slice(0,6),tot=top.reduce((a,x)=>a+x[1],0),R=28,col=[];
top.forEach(([n,c],i)=>{const k=Math.max(1,Math.round(c/tot*R));for(let j=0;j<k;j++)col.push(i)});
while(col.length<R)col.push(top.length-1);
let s='',p1=[],p2=[];
for(let i=0;i<R;i++){const y=14+i*14.5,a=i*.5,x1=160+Math.sin(a)*70,x2=160-Math.sin(a)*70;p1.push(x1+','+y);p2.push(x2+','+y);s+=`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${PAL[col[i]%6]}" stroke-width="6" stroke-linecap="round" opacity=".9"/>`}
return `<div class="box" style="text-align:center"><svg viewBox="0 0 320 420" width="100%" style="max-width:340px"><polyline points="${p1.join(' ')}" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><polyline points="${p2.join(' ')}" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>${s}</svg><div class="rw">${top.map(([n,c],i)=>`<span class="pt" style="background:${PAL[i%6]}33;color:${PAL[i%6]}">${esc(n)} ${Math.round(c/tot*100)}%</span>`).join('')}</div></div>`;
},
async twin(){
const s=await getDocs(collection(db,'mv')),M={};
s.docs.forEach(d=>{const x=d.data();(M[x.uid]=M[x.uid]||new Set()).add(x.mid)});
const me=M[uid()];if(!me||me.size<2)return '<div class="box">افتح صفحات أعمال أكثر (على الأقل 2) ليقدر الموقع يحسب ذوقك.</div>';
const us={};(await getDocs(collection(db,'users'))).docs.forEach(d=>us[d.id]=d.data());
const mg=await mgMap();
const R=Object.entries(M).filter(([u])=>u!==uid()&&us[u]).map(([u,S])=>{const i=[...S].filter(x=>me.has(x)),un=new Set([...S,...me]).size;return {u,p:Math.round(i.length/un*100),i}}).filter(x=>x.i.length>=2).sort((a,b)=>b.p-a.p).slice(0,5);
return R.map((x,i)=>`<div class="mt"><b>${['🥇','🥈','🥉','4','5'][i]} ${esc(us[x.u].name||'')} ${us[x.u].username?'@'+esc(us[x.u].username):''}</b><div style="font-size:26px;font-weight:800;color:var(--ac)">${x.p}% تطابق</div><div class="cap">تشتركون في ${x.i.length} عمل: ${x.i.slice(0,3).map(m=>esc((mg[m]||{}).title||'')).join('، ')}</div></div>`).join('')||'<div class="box">ما لقيت أحد يتشارك معك أعمالاً كفاية بعد.</div>';
},
async guess(){
const ms=Object.values(await mgMap()).filter(m=>m.title).sort((a,b)=>a.id<b.id?-1:1);
if(ms.length<4)return '<div class="box">يحتاج 4 أعمال على الأقل في الموقع.</div>';
const day=dayN(),m=ms[(day*7919)%ms.length],key='r_gs_'+day;let S={t:[]};try{S=JSON.parse(ls(key)||'{"t":[]}')}catch(e){}
const win=S.t.includes(m.id),tr=S.t.length,done=win||tr>=5,bl=done?0:[18,13,8,4,2][Math.min(tr,4)];
const mask=s=>String(s||'').split(m.title).join('▮▮▮');
const hints=['🎭 التصنيف: '+(m.genre||'—')];if(tr>=1)hints.push('🌏 النوع: '+(m.origin||'—'));if(tr>=2)hints.push('📌 الحالة: '+(m.status||'—'));if(tr>=3)hints.push('📖 '+mask(String(m.desc||'').slice(0,90))+'…');
const c=img(m.cover),bg=c?`background-image:url('${c}')`:'background:linear-gradient(160deg,#4338ca,#0f172a)';
const res=S.t.map(id=>id===m.id?'🟩':'🟥').join('');
return `<div class="mt"><div class="gimg" style="${bg};filter:blur(${bl}px)"></div><div class="sg">${[0,1,2,3,4].map(i=>`<i class="${i<tr?'on':''}"></i>`).join('')}</div>${hints.map(h=>`<div>${esc(h)}</div>`).join('')}${done?`<div style="font-size:20px;font-weight:800">${win?'🎉 صح! ':'😅 كانت: '}${esc(m.title)}</div><div>${res}</div><button class="b g" data-gshare="${res}">📤 شارك نتيجتك</button>`:`<select id="r_gsel">${ms.map(x=>`<option value="${x.id}">${esc(x.title)}</option>`).join('')}</select><button class="b" id="r_gok">خمّن (${5-tr} محاولات)</button>`}<div class="cap">🔥 أيام الفوز المتتالية: ${+ls('r_gst')||0}</div></div>`;
},
async pass(){
const rs=await ownReads(),ch=await chMap(),mg=await mgMap(),O={};
rs.forEach(x=>{const c=ch[x.cid];if(!c)return;const m=mg[c.mid];if(m){const o=m.origin||'أخرى';O[o]=(O[o]||0)+1}});
const L=[['مانجا يابانية','🇯🇵'],['مانهوا كورية','🇰🇷'],['مانها صينية','🇨🇳'],['كوميك','🇺🇸'],['عربية','🇸🇦'],['أخرى','🌍']];
return `<div class="box" style="text-align:center"><b>🛂 جواز سفر ${esc((B.me&&B.me.name)||'')}</b><div class="rw">${L.map(([n,f],i)=>{const c=O[n]||0;return `<div class="stamp ${c?'':'off'}" style="transform:rotate(${(i*37)%24-12}deg)"><div style="font-size:28px">${f}</div><div>${esc(n)}</div><div>${c>=50?'👑':c>=10?'⭐':c?'✓':'؟'} ${c}</div></div>`}).join('')}</div><div class="cap">اقرأ من كل بلد لتكمل الأختام.</div></div>`;
},
async wheel(){
const ms=await mgMap();let ids=new Set();
try{(await getDocs(query(collection(db,'favs'),where('uid','==',uid())))).docs.forEach(d=>ids.add(d.data().mid));(await getDocs(query(collection(db,'shelves'),where('uid','==',uid())))).docs.forEach(d=>{if(['plan','reading'].includes(d.data().list))ids.add(d.data().mid)})}catch(e){}
let pool=[...ids].map(i=>ms[i]).filter(Boolean);if(pool.length<2)pool=Object.values(ms);
pool=pool.sort(()=>Math.random()-.5).slice(0,8);if(pool.length<2)return '<div class="box">ما في أعمال كافية.</div>';
window.__wl=pool;const n=pool.length,sg=360/n;
const pt=(a)=>[150+130*Math.sin(a*Math.PI/180),150-130*Math.cos(a*Math.PI/180)];
const paths=pool.map((m,i)=>{const [x0,y0]=pt(i*sg),[x1,y1]=pt((i+1)*sg);return `<path d="M150,150 L${x0},${y0} A130,130 0 0 1 ${x1},${y1} Z" fill="${PAL[i%6]}"/><text transform="rotate(${i*sg+sg/2} 150 150)" x="150" y="52" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">${esc(String(m.title).slice(0,11))}</text>`}).join('');
return `<div class="box" style="text-align:center"><div style="position:relative;width:300px;margin:auto"><div style="position:absolute;top:-6px;left:50%;transform:translateX(-50%);font-size:28px;z-index:2">🔻</div><svg id="r_wh" viewBox="0 0 300 300" width="300" height="300" style="transition:transform 4s cubic-bezier(.12,.7,.1,1)">${paths}</svg></div><button class="b" id="r_spin">🎡 لفّ العجلة</button><div id="r_wres"></div></div>`;
},
async garden(){
const g=planted(),d=+B.get('r_garden','min')||25;
let t='';
if(FS){const left=Math.max(0,FS.end-Date.now());t=`<div style="font-size:42px;font-weight:800" id="r_tm">${Math.floor(left/6e4)}:${String(Math.floor(left/1e3)%60).padStart(2,'0')}</div><div class="cap">لا تطلع من الموقع وإلا تذبل الشجرة 🥀</div><button class="b g" id="r_fc">إلغاء الجلسة</button>`}
else t=`<select id="r_fm">${[15,25,45].map(x=>`<option value="${x}" ${x===d?'selected':''}>${x} دقيقة</option>`).join('')}</select><button class="b" id="r_fs">🌱 ابدأ جلسة تركيز</button>`;
return `<div class="box" style="text-align:center"><b>اقرأ بتركيز وازرع حديقتك</b>${t}</div><h2>حديقتي (${g.filter(x=>x.e!=='🥀').length} شجرة)</h2><div class="gt" style="padding:0 16px">${g.map(x=>`<span>${x.e}</span>`).join('')||'<div class="cap" style="grid-column:1/-1">حديقتك فاضية، ابدأ أول جلسة 🌱</div>'}</div>`;
},
async heat(){
const rs=await ownReads(),C={};rs.forEach(x=>C[x.d]=(C[x.d]||0)+1);
const d=dayN(),cur=Math.floor((d-2)/7)*7+2,W=20;let cells='';
for(let w=0;w<W;w++)for(let r=0;r<7;r++){const dd=cur-(W-1-w)*7+r;if(dd>d)continue;const c=C[dd]||0;cells+=`<rect x="${w*17}" y="${r*17}" width="14" height="14" rx="4" fill="var(--ac)" opacity="${c?Math.min(1,.25+c/5):.1}"/>`}
let H=[];try{H=JSON.parse(ls('r_h')||'[]')}catch(e){}if(H.length!==24)H=Array(24).fill(0);
const mx=Math.max(1,...H),pk=H.indexOf(Math.max(...H));
return `<div class="box"><b>آخر 20 أسبوع</b><div style="overflow-x:auto"><svg viewBox="0 0 340 120" width="340" height="120">${cells}</svg></div><div class="cap">كل مربع يوم، وكل ما كان أوضح كل ما قرأت أكثر.</div></div><div class="box"><b>🕐 ساعات ذروتك</b><div class="bar" style="display:flex;align-items:flex-end;gap:3px;height:80px">${H.map(v=>`<i style="flex:1;height:${Math.max(3,v/mx*76)}px;background:var(--ac);border-radius:4px 4px 0 0;display:block"></i>`).join('')}</div><div class="cap">${H.some(x=>x)?'وقتك الذهبي للقراءة قرب الساعة '+pk+':00':'تتسجل ساعاتك وأنت تقرأ في القارئ'}</div></div>`;
},
async fit(){
return `<div class="mt"><b>كم دقيقة عندك؟</b><input id="r_fmin" type="number" min="2" max="120" value="10"><button class="b" id="r_fgo">⏲️ رشّح لي فصولاً</button></div><div id="r_fout"></div>`;
}
};
let wRot=0;
async function draw(){
if(!ov)return;
let h=`<div class="lbh"><button id="r1x" aria-label="${sec?'رجوع':'إغلاق'}">${sec?'→':'✕'}</button><b>💎 نادرات</b><span style="width:44px"></span></div>`;
if(!sec)h+=`<div class="tl">${F.filter(f=>B.on(f[0])).map(f=>`<button data-s="${f[0].slice(2)}"><span>${f[1].split(' ')[0]}</span>${f[1].split(' ').slice(1).join(' ')}</button>`).join('')}</div>`;
else{ov.innerHTML=h+'<div class="box">جارٍ التحميل…</div>';try{h+=await SEC[sec]()}catch(e){h+='<div class="box">تعذر التحميل: '+esc(e.code||e.message)+'</div>'}}
if(ov)ov.innerHTML=h;
}
function open(){
document.body.classList.remove('dopen');
if(!ov){
ov=document.createElement('div');ov.className='r1';
ov.addEventListener('click',async e=>{
const t=e.target;
try{
if(t.closest('#r1x')){if(sec){sec=null;draw()}else{ov.remove();ov=null}return}
let b=t.closest('[data-s]');if(b){sec=b.dataset.s;return draw()}
b=t.closest('[data-go]');if(b){const [m,c]=b.dataset.go.split('|');return nav(m,c)}
b=t.closest('[data-mo]');if(b){
const M=MOODS[+b.dataset.mo],ms=Object.values(await mgMap()).filter(m=>M[2].some(k=>String(m.genre||'').includes(k))).sort(()=>Math.random()-.5).slice(0,4);
ov.querySelector('#moout').innerHTML=ms.length?ms.map(m=>`<div class="mt" data-go="${m.id}|" style="cursor:pointer"><b>${esc(m.title)}</b><div class="cap">${esc(m.genre||'')}</div></div>`).join(''):'<div class="box">ما لقيت أعمال بهالمزاج بعد.</div>';return;
}
if(t.closest('#r_cs')){
const x=ov.querySelector('#r_ct').value.trim();if(!x)return;
let last='';try{const rs=await ownReads(),ch=await chMap(),mg=await mgMap(),l=rs.slice().sort((a,b)=>b.d-a.d)[0];if(l){const c=ch[l.cid];last=(mg[c.mid]||{}).title+' ف'+c.num}}catch(e){}
let L=[];try{L=JSON.parse(ls('r_cap')||'[]')}catch(e){}
L.unshift({x,t:Date.now(),u:Date.now()+(+ov.querySelector('#r_cd').value)*864e5,l:last});ls('r_cap',JSON.stringify(L.slice(0,30)));toast('🕰️ تم إغلاق الكبسولة');return draw();
}
b=t.closest('[data-cd]');if(b){let L=JSON.parse(ls('r_cap')||'[]');L.splice(+b.dataset.cd,1);ls('r_cap',JSON.stringify(L));return draw()}
if(t.closest('#r_gok')){
const id=ov.querySelector('#r_gsel').value,day=dayN(),key='r_gs_'+day;let S={t:[]};try{S=JSON.parse(ls(key)||'{"t":[]}')}catch(e){}
if(!S.t.includes(id))S.t.push(id);
const ms=Object.values(await mgMap()).filter(m=>m.title).sort((a,b)=>a.id<b.id?-1:1),m=ms[(day*7919)%ms.length];
if(S.t.includes(m.id)&&!S.w){S.w=1;ls('r_gst',String(ls('r_gsl')===String(day-1)?(+ls('r_gst')||0)+1:1));ls('r_gsl',String(day))}
ls(key,JSON.stringify(S));return draw();
}
b=t.closest('[data-gshare]');if(b){const tx='🧩 تحدّي الغموض في مانجا برق '+b.dataset.gshare;if(navigator.share)navigator.share({text:tx}).catch(()=>{});else{await navigator.clipboard.writeText(tx);toast('تم النسخ')}return}
if(t.closest('#r_spin')){
const w=ov.querySelector('#r_wh'),n=window.__wl.length,sg=360/n;wRot+=1800+Math.random()*360;w.style.transform='rotate('+wRot+'deg)';
setTimeout(()=>{const f=wRot%360,i=Math.floor(((360-f)%360)/sg),m=window.__wl[i];const o=ov&&ov.querySelector('#r_wres');if(o)o.innerHTML=`<div class="mt"><b style="font-size:20px">🎉 اليوم تقرأ: ${esc(m.title)}</b><button class="b" data-go="${m.id}|">📖 افتح العمل</button></div>`},4300);return;
}
if(t.closest('#r_fs')){FS={s:Date.now(),end:Date.now()+(+ov.querySelector('#r_fm').value)*6e4,min:+ov.querySelector('#r_fm').value};ls('r_fs',JSON.stringify(FS));return draw()}
if(t.closest('#r_fc')){if(confirm('إلغاء الجلسة؟ ستذبل الشجرة 🥀'))failFocus();return draw()}
if(t.closest('#r_fgo')){
const mn=+ov.querySelector('#r_fmin').value||10,spp=+B.get('r_fit','spp')||20,out=ov.querySelector('#r_fout');out.innerHTML='<div class="box">⏳ جارٍ البحث…</div>';
const [rs,ch,mg]=[await ownReads(),await chMap(),await mgMap()],seen=new Set(rs.map(x=>x.cid));
const fv=(await getDocs(query(collection(db,'favs'),where('uid','==',uid())))).docs.map(d=>d.data().mid),set=new Set(fv);
const L=Object.entries(ch).filter(([id,c])=>set.has(c.mid)&&!seen.has(id)).map(([id,c])=>({id,...c,min:Math.max(1,Math.round(c.pages*spp/60))})).filter(x=>x.min<=mn).sort((a,b)=>a.mid<b.mid?-1:a.mid>b.mid?1:a.num-b.num).slice(0,8);
out.innerHTML=L.map(x=>`<div class="mt" data-go="${x.mid}|${x.id}" style="cursor:pointer"><b>${esc((mg[x.mid]||{}).title||'')} — الفصل ${esc(x.num)}</b><div class="cap">⏱️ حوالي ${x.min} دقيقة · ${x.pages} صفحة</div></div>`).join('')||'<div class="box">ما لقيت فصول غير مقروءة من مفضلتك تناسب هالوقت.</div>';return;
}
}catch(er){alert('تعذر التنفيذ: '+(er.message||er.code))}
});
}
document.body.appendChild(ov);sec=null;draw();
}
function addBtn(){
const dr=document.getElementById('dr');
if(!dr||document.getElementById('r1hub'))return;
const b=document.createElement('button');b.className='di';b.id='r1hub';
b.innerHTML='<span>💎</span>نادرات';
const cap=dr.querySelector('.cap');
if(cap)dr.insertBefore(b,cap);else dr.appendChild(b);
}
document.addEventListener('click',e=>{if(e.target.closest('#r1hub')){if(!uid())return alert('سجّل الدخول أولاً');open()}});
async function tick(){
addBtn();
if(FS&&Date.now()>=FS.end)doneFocus();
if(FS&&ov&&sec==='garden'){const e=ov.querySelector('#r_tm');if(e){const l=Math.max(0,FS.end-Date.now());e.textContent=Math.floor(l/6e4)+':'+String(Math.floor(l/1e3)%60).padStart(2,'0')}}
if(B.on('r_heat')&&document.getElementById('rdv')&&document.visibilityState==='visible'){let H=[];try{H=JSON.parse(ls('r_h')||'[]')}catch(e){}if(H.length!==24)H=Array(24).fill(0);H[new Date().getHours()]+=1;ls('r_h',JSON.stringify(H))}
if(B.on('r_cap')){let L=[];try{L=JSON.parse(ls('r_cap')||'[]')}catch(e){}const now=Date.now(),d=L.find(c=>c.u<=now&&!c.n);if(d){d.n=1;ls('r_cap',JSON.stringify(L));toast('📬 وصلتك كبسولة الزمن! افتحها من 💎 نادرات')}}
}
const dr=document.getElementById('dr');
if(dr)new MutationObserver(addBtn).observe(dr,{childList:true});
B.onChange(tick);
onAuthStateChanged(au,()=>{RC=null;setTimeout(tick,600)});
setInterval(tick,3000);
tick();
