const B=window.BARQ;
if(!B)throw new Error('core.js غير موجود');
await B.ready();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
B.register({id:'cats',name:'🏷️ التصنيفات المضغوطة',desc:'يخفي القائمة الطويلة من الرئيسية ويعرضها في نافذة فيها بحث، ويحسّن قائمة التصنيفات في صفحة البحث',fields:[{k:'home',label:'إخفاء قائمة التصنيفات الطويلة من الرئيسية',type:'bool',def:true},{k:'search',label:'تحسين قائمة التصنيفات في صفحة البحث (بحث داخلها + ارتفاع محدد)',type:'bool',def:true},{k:'h',label:'ارتفاع قائمة التصنيفات في البحث (بكسل)',type:'num',def:170}]});
const st=document.createElement('style');
st.textContent=`#catbar{display:flex;align-items:center;gap:8px;margin:0 16px 12px;flex-wrap:wrap}
#catbar .b{width:auto;padding:10px 18px;display:inline-block}
#catbar .cur{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:var(--ac);color:#fff;font-weight:700;font-size:14px}
#catbar .cur button{background:#00000033;border:0;color:inherit;width:24px;height:24px;border-radius:50%}
#catsheet{position:fixed;inset:0;z-index:96;background:#000b;display:flex;align-items:flex-end;justify-content:center}
#catsheet>div{background:var(--bg,#0b0b0b);border:1px solid var(--line);border-radius:24px 24px 0 0;width:100%;max-width:640px;max-height:82vh;display:flex;flex-direction:column;padding:16px;gap:12px}
#catsheet .lst{overflow:auto;display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start}
#catsheet .hd{display:flex;justify-content:space-between;align-items:center;font-size:18px}
#catsheet .hd button{font-size:22px;background:none;border:0;color:inherit}
#catq{margin:0 0 8px}`;
document.head.appendChild(st);
function home(){
const chips=[...document.querySelectorAll('#app .chips2')].find(c=>c.querySelector('[data-gen]'));
let bar=document.getElementById('catbar');
if(!chips||!B.on('cats')||!B.get('cats','home')){
if(chips)chips.style.display='';
if(bar)bar.remove();return;
}
chips.style.display='none';
const on=chips.querySelector('[data-gen].on'),cur=on&&on.dataset.gen?on.dataset.gen:'';
const h='<button class="b g" id="catopen">🏷️ التصنيفات</button>'+(cur?`<span class="cur">${esc(cur)}<button id="catclr" aria-label="إلغاء">✕</button></span>`:'');
if(!bar){bar=document.createElement('div');bar.id='catbar'}
if(bar.innerHTML!==h)bar.innerHTML=h;
if(bar.nextSibling!==chips)chips.parentNode.insertBefore(bar,chips);
}
function search(){
const fg=[...document.querySelectorAll('#app [data-fg]')];
if(!fg.length||!B.on('cats')||!B.get('cats','search'))return;
const box=fg[0].parentElement;
if(!box)return;
box.style.maxHeight=(+B.get('cats','h')||170)+'px';box.style.overflow='auto';
if(!document.getElementById('catq')){const i=document.createElement('input');i.id='catq';i.placeholder='🔍 ابحث في التصنيفات';box.parentNode.insertBefore(i,box)}
}
function openSheet(){
const chips=[...document.querySelectorAll('#app .chips2')].find(c=>c.querySelector('[data-gen]'));
if(!chips)return;
const L=[...chips.querySelectorAll('[data-gen]')].map(b=>({g:b.dataset.gen,on:b.classList.contains('on')}));
const o=document.createElement('div');o.id='catsheet';
o.innerHTML=`<div><div class="hd"><b>🏷️ اختر تصنيفاً</b><button id="catx" aria-label="إغلاق">✕</button></div><input id="catsq" placeholder="🔍 ابحث في ${L.length-1} تصنيف"><div class="lst">${L.map(x=>`<button class="chip ${x.on?'on':''}" data-t="${esc(x.g)}">${x.g?esc(x.g):'الكل'}</button>`).join('')}</div></div>`;
document.body.appendChild(o);
o.addEventListener('click',e=>{
if(e.target===o||e.target.closest('#catx')){o.remove();return}
const b=e.target.closest('[data-t]');if(!b)return;
const t=b.dataset.t;o.remove();
const c2=[...document.querySelectorAll('#app .chips2')].find(c=>c.querySelector('[data-gen]'));
const t2=c2&&[...c2.querySelectorAll('[data-gen]')].find(x=>x.dataset.gen===t);
if(t2)t2.click();
});
o.addEventListener('input',e=>{
if(e.target.id!=='catsq')return;
const k=e.target.value.trim();
o.querySelectorAll('[data-t]').forEach(b=>{b.style.display=!k||b.textContent.includes(k)?'':'none'});
});
}
document.addEventListener('click',e=>{
if(e.target.closest('#catopen'))return openSheet();
if(e.target.closest('#catclr')){
const c=[...document.querySelectorAll('#app .chips2')].find(x=>x.querySelector('[data-gen]'));
const b=c&&[...c.querySelectorAll('[data-gen]')].find(x=>x.dataset.gen==='');if(b)b.click();
}
});
document.addEventListener('input',e=>{
if(e.target.id!=='catq')return;
const k=e.target.value.trim();
document.querySelectorAll('#app [data-fg]').forEach(b=>{b.style.display=!k||b.textContent.includes(k)?'':'none'});
});
let tm=0;
const tick=()=>{home();search()};
new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(tick,120)}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
B.onChange(tick);
setInterval(tick,2500);
tick();
