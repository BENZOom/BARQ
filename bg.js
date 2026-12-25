import {getApp,getApps} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getFirestore,doc,getDoc,setDoc} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const PRE={'#f97316':'orange','#ec4899':'pink','#10b981':'green','#0ea5e9':'blue','#e50914':'red'};
const KS=Object.values(PRE),V='?v=1';
let db=null,all=false;
const st=document.createElement('style');
st.textContent=KS.map(k=>`#bgl.bg-${k}{background:linear-gradient(#0005,#000b),url(bg-${k}.jpg${V}) center/cover no-repeat!important}`).join('')+'@media(min-aspect-ratio:1/1){'+KS.map(k=>`#bgl.bg-${k}{background:linear-gradient(#0005,#000b),url(bn-${k}.jpg${V}) center/cover no-repeat!important}`).join('')+'}#bgl.bg-black{background:#000!important}';
document.head.appendChild(st);
const local=()=>{try{return localStorage.getItem('nobg')==='1'}catch(e){return false}};
const off=()=>all||local();
const accent=()=>getComputedStyle(document.documentElement).getPropertyValue('--ac').trim().toLowerCase();
function lab(){
const a=document.getElementById('bgme'),b=document.getElementById('bgall');
if(a)a.textContent=local()?'🖼️ تشغيل الخلفيات لي':'🚫 إيقاف الخلفيات لي فقط';
if(b)b.textContent=all?'🖼️ تشغيل الخلفيات للجميع':'🚫 إيقاف الخلفيات للجميع';
}
function inject(){
const kf=document.getElementById('kf');
if(!kf||document.getElementById('bgctl'))return;
const anchor=kf.closest('.box');if(!anchor)return;
const d=document.createElement('div');d.className='box';d.id='bgctl';
d.innerHTML='<b>🎨 الخلفيات الجاهزة (حسب اللون)</b><div class="cap">البرتقالي والأحمر والأخضر والأزرق والوردي لكل لون خلفية وبنر وصورة تطبيق. البنفسجي يبقى بشكله الأصلي، وأي لون ثاني تكون الخلفية سوداء.</div><button class="b g" id="bgme"></button><button class="b g" id="bgall"></button>';
anchor.parentNode.insertBefore(d,anchor);
lab();
d.querySelector('#bgme').onclick=()=>{try{localStorage.setItem('nobg',local()?'0':'1')}catch(e){}apply();lab()};
d.querySelector('#bgall').onclick=async()=>{
if(!db)return alert('انتظر لحظة وأعد المحاولة');
try{await setDoc(doc(db,'config','site'),{nobg:!all},{merge:true});all=!all;apply();lab()}catch(e){alert('تعذر الحفظ: '+(e.code||e.message))}
};
}
function apply(){
const el=document.getElementById('bgl'),k=PRE[accent()]||'';
if(el){
el.classList.remove('bg-black',...KS.map(v=>'bg-'+v));
const custom=/url\(/.test(el.getAttribute('style')||'');
if(!off()&&!custom&&!document.getElementById('rdv')&&accent()!=='#8b5cf6')el.classList.add(k?'bg-'+k:'bg-black');
}
const h=document.querySelector('img.hero');
if(h){
if(!h.dataset.o)h.dataset.o=h.getAttribute('src');
const want=(!off()&&k)?`bn-${k}.jpg${V}`:h.dataset.o;
if(h.getAttribute('src')!==want)h.setAttribute('src',want);
}
const lg=document.querySelector('header .logo img');
if(lg){
if(!lg.dataset.o)lg.dataset.o=lg.getAttribute('src');
const w=(!off()&&k)?`ic-${k}.png${V}`:lg.dataset.o;
if(lg.getAttribute('src')!==w)lg.setAttribute('src',w);
}
document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]').forEach(l=>{
if(!l.dataset.o)l.dataset.o=l.getAttribute('href');
const w=(!off()&&k)?`ic-${k}.png${V}`:l.dataset.o;
if(l.getAttribute('href')!==w)l.setAttribute('href',w);
});
inject();
}
let raf=0;
const sched=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(apply)};
new MutationObserver(sched).observe(document.documentElement,{attributes:true,attributeFilter:['style','class']});
new MutationObserver(sched).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
const t=setInterval(()=>{
if(!getApps().length)return;
clearInterval(t);
db=getFirestore(getApp());
const load=async()=>{try{const s=await getDoc(doc(db,'config','site'));all=!!(s.data()||{}).nobg;apply();lab()}catch(e){}};
load();setInterval(load,12e4);
},150);
sched();
