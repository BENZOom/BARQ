const B=window.BARQ;
if(!B)throw new Error('core.js غير موجود');
await B.ready();
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const N=(k,d)=>+B.get('lay',k)||d;
B.register({id:'lay',name:'📐 تخطيط الأجهزة (جوال، تابلت، لابتوب، كمبيوتر)',desc:'يكتشف جهاز الزائر تلقائياً ويضبط عرض الموقع وعدد الأعمدة والمسافات. والمالك يقدر يجرّب أي وضع.',fields:[{k:'minT',label:'بداية وضع التابلت (عرض الشاشة بالبكسل)',type:'num',def:600},{k:'minL',label:'بداية وضع اللابتوب',type:'num',def:1024},{k:'minD',label:'بداية وضع الكمبيوتر',type:'num',def:1440},{k:'bwT',label:'عرض الموقع في التابلت',type:'num',def:960},{k:'bwL',label:'عرض الموقع في اللابتوب',type:'num',def:1180},{k:'bwD',label:'عرض الموقع في الكمبيوتر',type:'num',def:1360},{k:'cP',label:'أعمدة الأعمال في الجوال',type:'num',def:2},{k:'cT',label:'أعمدة الأعمال في التابلت',type:'num',def:4},{k:'cL',label:'أعمدة الأعمال في اللابتوب',type:'num',def:5},{k:'cD',label:'أعمدة الأعمال في الكمبيوتر',type:'num',def:6},{k:'fs',label:'حجم الخط في الشاشات الكبيرة (بكسل)',type:'num',def:17},{k:'all',label:'السماح لكل الأعضاء بتغيير وضع العرض من القائمة',type:'bool',def:false}]});
const NAMES={phone:'📱 جوال',tablet:'📲 تابلت',laptop:'💻 لابتوب',desktop:'🖥️ كمبيوتر'};
function detect(){
const w=innerWidth,ua=navigator.userAgent||'',touch=(navigator.maxTouchPoints||0)>1;
const ipad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&touch);
const mobileUA=/Mobi|iPhone|iPod/.test(ua)&&!/iPad|Tablet/.test(ua);
const tabletUA=ipad||(/Android/.test(ua)&&!/Mobile/.test(ua))||/Tablet/.test(ua);
let m=w>=N('minD',1440)?'desktop':w>=N('minL',1024)?'laptop':w>=N('minT',600)?'tablet':'phone';
if(mobileUA&&w<900)m='phone';
if(tabletUA&&m==='phone'&&w>=520)m='tablet';
return m;
}
const canPick=()=>B.me&&(B.me.role==='owner'||B.get('lay','all'));
function mode(){const f=ls('lay_mode');if(f&&f!=='auto'&&NAMES[f]&&canPick())return f;return detect()}
const st=document.createElement('style');document.head.appendChild(st);
function vals(m){
return {phone:{bw:640,cols:N('cP',2),hc:128,ovw:640,pc:4},tablet:{bw:N('bwT',960),cols:N('cT',4),hc:150,ovw:760,pc:5},laptop:{bw:N('bwL',1180),cols:N('cL',5),hc:165,ovw:820,pc:9},desktop:{bw:N('bwD',1360),cols:N('cD',6),hc:180,ovw:900,pc:9}}[m];
}
function apply(){
const m=mode(),v=vals(m),root=document.documentElement;
['phone','tablet','laptop','desktop'].forEach(x=>root.classList.toggle('lay-'+x,x===m));
root.dataset.dev=m;
const big=m!=='phone';
st.textContent=`body{max-width:${v.bw}px!important}
.grid{grid-template-columns:repeat(${v.cols},1fr)!important}
.hc{width:${v.hc}px!important}
.rdbot{max-width:${v.bw}px!important}
.lbo,.pmo,.so,.xo,.mo,.r1,.r2h,.wo,.cfo,.ago,.amo,.ph{max-width:${v.ovw}px!important}
${big?`.pgrid{grid-template-columns:repeat(${v.pc},1fr)!important}#rdv{max-width:860px}body{font-size:${N('fs',17)}px}.mh .cvr{max-width:260px}`:''}`;
const b=document.getElementById('laybtn');if(b)b.innerHTML='<span>📐</span>وضع العرض: '+NAMES[m];
}
let ov=null;
function draw(){
if(!ov)return;
const cur=ls('lay_mode')||'auto',m=mode();
ov.innerHTML=`<div class="lbh"><button id="lyx" aria-label="إغلاق">✕</button><b>📐 وضع العرض</b><span style="width:44px"></span></div>
<div class="box"><b>جهازك المكتشف تلقائياً: ${NAMES[detect()]}</b><div class="cap">العرض ${innerWidth}×${innerHeight} بكسل · لمس: ${(navigator.maxTouchPoints||0)>0?'نعم':'لا'} · كثافة الشاشة ${(devicePixelRatio||1).toFixed(1)}</div><div class="cap">المعروض الحين: ${NAMES[m]}</div></div>
<div class="box"><b>اختر وضع العرض (يطبّق عندك أنت فقط)</b>${[['auto','🤖 تلقائي (حسب الجهاز)'],['phone','📱 جوال'],['tablet','📲 تابلت'],['laptop','💻 لابتوب'],['desktop','🖥️ كمبيوتر']].map(([k,n])=>`<button class="b ${cur===k?'':'g'}" data-lm="${k}">${cur===k?'✓ ':''}${n}</button>`).join('')}<div class="cap">الأعداد والعروض تعدّلها من ⚙️ التحكم بالإضافات ثم تخطيط الأجهزة.</div></div>`;
}
function open(){
document.body.classList.remove('dopen');
if(!ov){
ov=document.createElement('div');ov.className='lbo';
ov.style.cssText='position:fixed;inset:0;z-index:97;background:#0b0b0bf7;overflow:auto;margin:auto';
ov.addEventListener('click',e=>{
if(e.target.closest('#lyx')){ov.remove();ov=null;return}
const b=e.target.closest('[data-lm]');if(b){ls('lay_mode',b.dataset.lm);apply();draw()}
});
}
document.body.appendChild(ov);draw();
}
function addBtn(){
const dr=document.getElementById('dr');
if(!dr||document.getElementById('laybtn')||!canPick())return;
const b=document.createElement('button');b.className='di';b.id='laybtn';
b.innerHTML='<span>📐</span>وضع العرض';
const cap=dr.querySelector('.cap');
if(cap)dr.insertBefore(b,cap);else dr.appendChild(b);
apply();
}
document.addEventListener('click',e=>{if(e.target.closest('#laybtn'))open()});
let rt=0;
addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{apply();draw()},200)});
addEventListener('orientationchange',()=>setTimeout(apply,300));
const dr=document.getElementById('dr');
if(dr)new MutationObserver(addBtn).observe(dr,{childList:true});
B.onChange(()=>{apply();addBtn()});
setInterval(()=>{addBtn()},5000);
apply();addBtn();
