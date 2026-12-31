import {collection,getDocs} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const B=window.BARQ;
if(!B)throw new Error('core.js غير موجود');
await B.ready();
const db=B.db,au=B.au;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
B.register({id:'v2',name:'🎙️ الصوت الاحترافي (مايك + قراءة)',desc:'بحث صوتي يفهم أسماء الأعمال حتى لو نطقتها بالعربي، وقراءة سريعة تبدأ فوراً للأوصاف والنبذات',fields:[{k:'lang',label:'لغة الاستماع الأولى',type:'text',def:'ar-SA'},{k:'retry',label:'إعادة الاستماع بالإنجليزية إذا ما لقى العمل',type:'bool',def:true},{k:'th',label:'حدّ التطابق % لفتح العمل مباشرة (50 إلى 95)',type:'num',def:68},{k:'rate',label:'سرعة القراءة % (60 إلى 150)',type:'num',def:100}]});
const toast=(t,ms)=>{let e=document.getElementById('vtoast');if(e)e.remove();e=document.createElement('div');e.id='vtoast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),ms||4500)};
const fake=a=>{const e=document.createElement('span');Object.entries(a).forEach(([k,v])=>e.setAttribute(k,v));e.style.display='none';document.body.appendChild(e);e.click();e.remove()};
const wait=(f,ms=4000)=>new Promise(r=>{const t0=Date.now(),i=setInterval(()=>{const x=f();if(x||Date.now()-t0>ms){clearInterval(i);r(x)}},100)});
const st=document.createElement('style');
st.textContent=`#wmic{display:none!important}
#vmic{position:fixed;bottom:134px;left:14px;z-index:40;width:50px;height:50px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:inherit;font-size:22px;box-shadow:0 6px 18px #0007}
#vmic.on{background:#e11d48;animation:vp 1s infinite}
@keyframes vp{50%{box-shadow:0 0 0 12px #e11d4833}}
#vpill{position:fixed;bottom:196px;left:14px;right:14px;max-width:440px;margin:auto;z-index:270;background:#161616;color:#fff;border:1px solid var(--line);border-radius:18px;padding:12px 16px;text-align:center;line-height:1.8;box-shadow:0 8px 24px #000a}
#vpill button{margin:6px 4px 0;padding:8px 14px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:inherit;font:inherit}
#vtoast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);z-index:271;background:#222;color:#fff;border:1px solid var(--line);padding:10px 16px;border-radius:16px;font-size:14px;max-width:90%;text-align:center}
.vtts{margin:6px 0;padding:6px 14px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:inherit;font:inherit;font-size:13px}`;
document.head.appendChild(st);
const AR2L={'ب':'v','ت':'t','ث':'s','ج':'k','ح':'h','خ':'h','د':'t','ذ':'t','ر':'r','ز':'s','س':'s','ش':'s','ص':'s','ض':'t','ط':'t','ظ':'s','غ':'k','ف':'v','ق':'k','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','ة':'h'};
const normAr=s=>String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^a-z0-9\u0600-\u06FF]/g,'');
const skelAr=s=>[...normAr(s)].map(c=>AR2L[c]||'').join('');
const skelLat=s=>String(s||'').toLowerCase().replace(/ph/g,'f').replace(/[^a-z]/g,'').replace(/c(?=[eiy])/g,'s').replace(/[aeiouyw]/g,'').replace(/[cgjq]/g,'k').replace(/[bfpv]/g,'v').replace(/[zx]/g,'s').replace(/d/g,'t').replace(/(.)\1+/g,'$1');
const skel=s=>/[a-z]/i.test(s)&&!/[\u0600-\u06FF]/.test(s)?skelLat(s):skelAr(s).replace(/(.)\1+/g,'$1');
function lev(a,b){
const m=a.length,n=b.length;if(!m)return n;if(!n)return m;
let p=Array.from({length:n+1},(_,i)=>i);
for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}
return p[n];
}
const sim=(a,b)=>!a||!b?0:1-lev(a,b)/Math.max(a.length,b.length);
function score(q,title){
const nq=normAr(q),nt=normAr(title);
let s=sim(nq,nt);
if(nq.length>=4&&nt.length>=4&&(nt.includes(nq)||nq.includes(nt)))s=Math.max(s,.9);
const kq=skel(q),kt=skel(title);
if(kq.length>=3&&kt.length>=3)s=Math.max(s,sim(kq,kt)*.97);
return s;
}
const strip=s=>{let t=String(s||'').trim();for(let i=0;i<4;i++)t=t.replace(/^(ابحث عن|بحث عن|دور على|ابغى|أبغى|ابي|أبي|افتح|شغل|اقرا|اقرأ|ورني|ابغا|مانجا|مانهوا|مانها|عمل|فصل|لي)\s+/,'');t=t.replace(/\s+(مانجا|مانهوا|مانها)$/,'');return t.trim()};
const mangas=()=>(B.cached?B.cached('mgTitles',3e5,async()=>(await getDocs(collection(db,'manga'))).docs.map(d=>({id:d.id,t:d.data().title||''}))):(async()=>(await getDocs(collection(db,'manga'))).docs.map(d=>({id:d.id,t:d.data().title||''})))());
async function best(alts){
const L=await mangas();let b=null;
alts.forEach(a=>{const q=strip(a);if(q.length<2)return;L.forEach(m=>{const s=score(q,m.t);if(!b||s>b.s)b={s,m,q}})});
return b;
}
const CMD=[['الرئيسيه','home'],['الرئيسية','home'],['المتجر','store'],['المهام','tasks'],['الاشعارات','notifs'],['الإشعارات','notifs'],['حسابي','profile'],['الاعلانات','ann'],['الإعلانات','ann'],['الفخر','hall'],['الدعم','support']];
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null,retried=false,pt=0;
const pill=(t,ms,html)=>{let p=document.getElementById('vpill');if(!t&&!html){if(p)p.remove();return}if(!p){p=document.createElement('div');p.id='vpill';document.body.appendChild(p)}if(html)p.innerHTML=html;else p.textContent=t;clearTimeout(pt);if(ms)pt=setTimeout(()=>{const x=document.getElementById('vpill');if(x)x.remove()},ms)};
async function open(id){document.body.classList.remove('dopen');fake({'data-m':id})}
async function toSearch(q){fake({'data-v':'sr'});const i=await wait(()=>document.getElementById('sqi'));if(i){i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}))}}
async function handle(alts,lang){
const t=normAr(strip(alts[0]));
const c=CMD.find(x=>normAr(x[0])===t);
if(c){pill('');document.body.classList.remove('dopen');fake({'data-v':c[1]});return}
if(/^(انزل|تحت)$/.test(t)){pill('');return scrollBy({top:innerHeight*.8,behavior:'smooth'})}
if(/^(اطلع|فوق|الاعلى)$/.test(t)){pill('');return scrollTo({top:0,behavior:'smooth'})}
pill('🔎 أدور على: '+strip(alts[0]),0);
const b=await best(alts),th=Math.min(95,Math.max(50,+B.get('v2','th')||68))/100;
if(b&&b.s>=th){pill('✅ فتحت: '+b.m.t,2500);retried=false;return open(b.m.id)}
if(B.get('v2','retry')&&String(lang).startsWith('ar')&&!retried){retried=true;pill('🌍 ما لقيته، أجرب أسمعك بالإنجليزية… قل اسم العمل',0);return listen('en-US')}
retried=false;
const L=await mangas(),top=[],seen=new Set();
alts.forEach(a=>{const q=strip(a);L.forEach(m=>{const s=score(q,m.t);if(s>.4&&!seen.has(m.id)){seen.add(m.id);top.push({m,s})}})});
top.sort((x,y)=>y.s-x.s);
const sug=top.slice(0,3);
pill('x',0,`ما لقيت مطابقة مؤكدة لـ «${esc(strip(alts[0]))}»${sug.length?'<br>تقصد:':''}<br>${sug.map(x=>`<button data-vo="${x.m.id}">${esc(x.m.t)}</button>`).join('')}<button data-vs="${esc(strip(alts[0]))}">🔍 ابحث بالنص</button>`);
}
function listen(lang){
if(!SR)return toast('متصفحك ما يدعم المايك، جرّب كروم');
const mic=document.getElementById('vmic'),r=new SR();rec=r;
r.lang=lang;r.interimResults=true;r.maxAlternatives=5;r.continuous=false;
let fin=null;
r.onstart=()=>{if(mic)mic.classList.add('on');pill('🎙️ تكلّم الآن…',0)};
r.onresult=e=>{const res=e.results[e.results.length-1];pill('🎙️ '+res[0].transcript,0);if(res.isFinal)fin=[...res].map(x=>x.transcript)};
r.onerror=e=>{if(mic)mic.classList.remove('on');rec=null;pill(e.error==='not-allowed'?'🚫 اسمح للموقع باستخدام المايك من إعدادات المتصفح (القفل جنب الرابط)':e.error==='no-speech'?'ما سمعت صوت، اضغط المايك وجرّب':e.error==='network'?'المايك يحتاج إنترنت، تأكد من اتصالك':'تعذر المايك: '+e.error,4500)};
r.onend=()=>{if(mic)mic.classList.remove('on');rec=null;if(fin&&fin.length)handle(fin,lang);else{const p=document.getElementById('vpill');if(p&&p.textContent.includes('🎙️'))pill('ما سمعت شي، جرّب من جديد',2500)}};
try{r.start()}catch(e){pill('')}
}
function micBtn(){
let m=document.getElementById('vmic');
if(!B.on('v2')||!SR||!au.currentUser){if(m)m.remove();return}
if(!m){m=document.createElement('button');m.id='vmic';m.textContent='🎙️';m.setAttribute('aria-label','بحث صوتي');document.body.appendChild(m)}
}
let kt=0,cur=null,voices=[];
const loadV=()=>{try{voices=speechSynthesis.getVoices()||[]}catch(e){}};
if(window.speechSynthesis){loadV();try{speechSynthesis.addEventListener('voiceschanged',loadV)}catch(e){}}
const arVoice=()=>voices.find(v=>/^ar([-_]|$)/i.test(v.lang)&&v.localService)||voices.find(v=>/^ar([-_]|$)/i.test(v.lang))||null;
const chunks=t=>{const p=String(t).replace(/\s+/g,' ').match(/[^.!؟?،؛]+[.!؟?،؛]?/g)||[];const o=[];let c='';p.forEach(x=>{if((c+x).length>160&&c){o.push(c);c=x}else c+=x});if(c.trim())o.push(c);return o.map(x=>x.trim()).filter(Boolean)};
function stopSpeak(){clearInterval(kt);try{speechSynthesis.cancel()}catch(e){}if(cur){cur.b.textContent=cur.l;cur=null}}
function speak(text,b){
const ss=window.speechSynthesis;
if(!ss)return toast('جهازك ما يدعم القراءة الصوتية');
if(cur&&cur.b===b)return stopSpeak();
stopSpeak();
const q=chunks(text);if(!q.length)return;
const v=arVoice();
if(!v)toast('ℹ️ ما لقيت صوتاً عربياً مثبتاً. ثبّت Google Speech Services أو أضف صوتاً عربياً من إعدادات جوالك لتحصل على قراءة أسرع وأوضح.',6000);
const rate=Math.min(1.5,Math.max(.6,(+B.get('v2','rate')||100)/100));
let i=0;
cur={b,l:b.textContent};b.textContent='⏹️ إيقاف';
const next=()=>{
if(!cur||cur.b!==b)return;
if(i>=q.length)return stopSpeak();
const u=new SpeechSynthesisUtterance(q[i++]);
if(v){u.voice=v;u.lang=v.lang}else u.lang='ar-SA';
u.rate=rate;u.onend=next;u.onerror=()=>stopSpeak();
ss.speak(u);
};
next();
kt=setInterval(()=>{if(ss.speaking&&!ss.paused){ss.pause();ss.resume()}},10000);
}
document.addEventListener('click',e=>{
const b=e.target.closest('#wtts,.vtts');
if(b&&B.on('v2')){
e.stopImmediatePropagation();e.preventDefault();
const d=b.id==='wtts'?document.querySelector('.desc'):b.closest('.dsec')&&b.closest('.dsec').querySelector('.bio2');
if(d)speak(d.textContent,b);
return;
}
if(e.target.closest('#vmic')){
if(rec){try{rec.stop()}catch(x){}return}
retried=false;listen(String(B.get('v2','lang')||'ar-SA'));return;
}
const o=e.target.closest('[data-vo]');if(o){pill('');open(o.dataset.vo);return}
const s=e.target.closest('[data-vs]');if(s){const q=s.dataset.vs;pill('');toSearch(q)}
},true);
function inject(){
micBtn();
if(!B.on('v2'))return;
document.querySelectorAll('.dsec .bio2').forEach(x=>{const s=x.closest('.dsec');if(s&&!s.querySelector('.vtts')){const b=document.createElement('button');b.className='vtts';b.textContent='🔊 اقرأ النبذة';s.appendChild(b)}});
if(!document.querySelector('.desc')&&cur&&cur.b.id==='wtts')stopSpeak();
}
let tm=0;
new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(inject,200)}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
B.onChange(inject);
setInterval(inject,4000);
inject();
mangas().catch(()=>{});
