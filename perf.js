import {collection,getDocs} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const B=window.BARQ;
if(!B)throw new Error('core.js غير موجود');
B.register({id:'perf',name:'⚡ تسريع الموقع',desc:'يوقف الفحوصات الخلفية لما تكون الصفحة مخفية، يقلل تكرارها، يخزّن بيانات الفصول مؤقتاً (مرة كل 10 دقائق)، ويضيف شريط تحميل علوي',fields:[{k:'bar',label:'شريط التحميل العلوي',type:'bool',def:true},{k:'cv',label:'تسريع عرض القوائم الطويلة',type:'bool',def:true}]});
const on=()=>B.on('perf');
const SI=window.setInterval.bind(window);
window.setInterval=function(fn,ms,...a){
if(typeof fn!=='function'||!(ms>=500))return SI(fn,ms,...a);
return SI((...x)=>{if(on()&&document.hidden)return;return fn(...x)},on()&&ms<4000?4000:ms,...a);
};
const MO=window.MutationObserver;
window.MutationObserver=class extends MO{
constructor(cb){
let t=0,recs=[];
super(function(r,o){
if(!on()){cb.call(this,r,o);return}
recs=recs.concat(r).slice(-50);
if(t)return;
t=setTimeout(()=>{t=0;if(document.hidden)return;const rr=recs;recs=[];cb.call(o,rr,o)},160);
});
}
};
const mem=new Map(),pend=new Map();
B.cached=function(key,ttl,fn){
const m=mem.get(key);
if(m&&Date.now()-m.t<ttl)return Promise.resolve(m.v);
try{const s=JSON.parse(sessionStorage.getItem('bq_'+key)||'null');if(s&&Date.now()-s.t<ttl){mem.set(key,s);return Promise.resolve(s.v)}}catch(e){}
if(pend.has(key))return pend.get(key);
const p=Promise.resolve().then(fn).then(v=>{const s={t:Date.now(),v};mem.set(key,s);try{sessionStorage.setItem('bq_'+key,JSON.stringify(s))}catch(e){}pend.delete(key);return v}).catch(e=>{pend.delete(key);throw e});
pend.set(key,p);return p;
};
B.cacheClear=function(k){
if(k){mem.delete(k);try{sessionStorage.removeItem('bq_'+k)}catch(e){}return}
mem.clear();try{Object.keys(sessionStorage).filter(x=>x.startsWith('bq_')).forEach(x=>sessionStorage.removeItem(x))}catch(e){}
};
B.chIndex=()=>B.cached('chIdx',6e5,async()=>{
await B.ready();
const o={};
(await getDocs(collection(B.db,'chapters'))).docs.forEach(d=>{const x=d.data(),c=x.created;o[d.id]={mid:x.mangaId,num:x.num,pages:(x.pages||[]).length,t:c&&c.seconds?c.seconds*1000:0}});
return o;
});
const st=document.createElement('style');
st.textContent='#pgbar{position:fixed;top:0;left:0;height:3px;width:0;background:var(--ac,#8b5cf6);z-index:500;transition:width .3s,opacity .3s;box-shadow:0 0 8px var(--ac,#8b5cf6);pointer-events:none}';
document.head.appendChild(st);
const cv=document.createElement('style');document.head.appendChild(cv);
const css=()=>{cv.textContent=on()&&B.get('perf','cv')?'.row,.cm,.chr,.nrow,.lbr,.rw2{content-visibility:auto;contain-intrinsic-size:auto 84px}img{decoding:async}':''};
B.onChange(css);css();
let bar=null,tmr=0;
const mk=()=>bar||(bar=document.getElementById('pgbar')||(()=>{const d=document.createElement('div');d.id='pgbar';document.body.appendChild(d);return d})());
const done=()=>{if(!bar)return;bar.style.width='100%';setTimeout(()=>{if(!bar)return;bar.style.opacity='0';setTimeout(()=>{if(bar)bar.style.width='0'},300)},200)};
const start=()=>{
if(!on()||!B.get('perf','bar'))return;
const b=mk();b.style.opacity='1';b.style.width='25%';
setTimeout(()=>{b.style.width='70%'},150);
clearTimeout(tmr);tmr=setTimeout(done,6000);
};
document.addEventListener('click',e=>{if(e.target.closest('[data-v],[data-m],[data-ch],[data-gen],[data-st],[data-nt],[data-pt]'))start()},true);
const app=document.getElementById('app');
if(app)new MO(()=>{if(bar&&bar.style.width!=='0px'&&bar.style.width!=='')done()}).observe(app,{childList:true});
