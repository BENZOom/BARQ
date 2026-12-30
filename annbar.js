import {collection,getDocs,getDoc,doc,updateDoc,deleteDoc} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const B=window.BARQ;
if(!B)throw new Error('core.js غير موجود');
await B.ready();
const db=B.db,au=B.au;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const hx=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'';
B.register({id:'annbar',name:'📣 الإعلانات كرسائل علوية',desc:'كل إعلان تنشره يظهر أعلى الموقع كرسالة مستديرة تختفي لما يضغط المستخدم ✕',fields:[{k:'hours',label:'مدة ظهور الإعلان (ساعة)',type:'num',def:72},{k:'max',label:'أقصى عدد رسائل معروضة',type:'num',def:3},{k:'bg',label:'لون الخلفية الافتراضي',type:'color',def:'#8b5cf6'},{k:'tc',label:'لون النص الافتراضي',type:'color',def:'#ffffff'},{k:'auto',label:'اختفاء تلقائي بعد (ثانية، 0 = لا يختفي حتى يضغط ✕)',type:'num',def:0}]});
B.register({id:'round',name:'⭕ أطراف مستديرة لكل شيء',desc:'يدوّر أطراف الرسائل والبطاقات والأزرار والحقول',fields:[{k:'r',label:'قيمة الاستدارة (بكسل)',type:'num',def:16}]});
B.register({id:'alerts',name:'💬 رسائل التنبيه المستديرة',desc:'يستبدل نافذة التنبيه المربعة الخاصة بالمتصفح برسالة مستديرة من تصميم الموقع',fields:[]});
const lum=c=>{const n=parseInt(c.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255,f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const readable=(bg,tc)=>{const L1=lum(bg),L2=lum(tc),hi=Math.max(L1,L2),lo=Math.min(L1,L2);return (hi+.05)/(lo+.05)>=3?tc:(L1>.45?'#111111':'#ffffff')};
const st=document.createElement('style');
st.textContent=`#annwrap{position:sticky;top:0;z-index:48;display:grid;gap:8px;padding:8px 10px;pointer-events:none}
.annb{pointer-events:auto;display:flex;align-items:flex-start;gap:10px;padding:12px 14px;font-size:15px;line-height:1.8;box-shadow:0 6px 20px #0008;animation:annin .35s ease}
.annb .t{flex:1;white-space:pre-wrap;word-break:break-word}.annb button{background:#00000033;border:0;color:inherit;width:30px;height:30px;border-radius:50%;font-size:16px;flex:none}
@keyframes annin{from{transform:translateY(-14px);opacity:0}to{transform:none;opacity:1}}
#alov{position:fixed;inset:0;z-index:400;background:#0009;display:grid;place-items:center;padding:20px}
#alov>div{background:var(--card,#151515);color:var(--tx,#f4f4f4);border:1px solid var(--line,#333);max-width:360px;width:100%;padding:18px;display:grid;gap:14px;text-align:center;line-height:1.9;white-space:pre-wrap;word-break:break-word}
#alov button{padding:12px;border:0;background:var(--ac,#8b5cf6);color:#fff;font:inherit;font-weight:700;border-radius:14px}
.amo{position:fixed;inset:0;z-index:93;background:#0b0b0bf7;overflow:auto;max-width:640px;margin:auto;padding-bottom:60px}
.amo .lbh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;font-size:20px;position:sticky;top:0;background:#0b0b0bf7;z-index:2}
.amo .lbh button{font-size:24px;padding:4px 10px;color:inherit;background:none;border:0}
.amo .rw{display:flex;gap:8px;align-items:center}`;
document.head.appendChild(st);
const rs=document.createElement('style');document.head.appendChild(rs);
function rounded(){
const r=B.on('round')?(+B.get('round','r')||16):0;
rs.textContent=r?`.box,.cm,.row,.pcard,.mdl>div,.ck,#xtoast,#mtoast,#urbar,#mtbar,#ofbar,.menu,.rules,.annb,#alov>div,#nmpop,#cvbar,.tabs,.chip,.pill,.pt,.sm,.b,.vb,input,select,textarea,.rdlist,.rdsel,.ngrp,.nrow,.rdcnt,.rdas,.lbr,.wr,.hrow .cv,.cv,.cvr,.hero{border-radius:${r}px!important}#urbar,#mtbar,#ofbar{margin:6px 8px;left:0;right:0}#mtbar,#ofbar{width:calc(100% - 16px)}`:'';
}
let ov=null,timer=null;
async function list(){return (await getDocs(collection(db,'announce'))).docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>((b.time&&b.time.seconds)||0)-((a.time&&a.time.seconds)||0))}
async function show(){
if(!B.on('annbar')||!au.currentUser){const w=document.getElementById('annwrap');if(w)w.remove();return}
let A=[];try{A=await list()}catch(e){return}
const h=(+B.get('annbar','hours')||72)*36e5,max=+B.get('annbar','max')||3,now=Date.now();
const L=A.filter(a=>a.top!==false&&a.time&&a.time.seconds&&now-a.time.seconds*1000<h&&ls('ad_'+a.id)!=='1').slice(0,max);
let w=document.getElementById('annwrap');
if(!L.length){if(w)w.remove();return}
if(!w){w=document.createElement('div');w.id='annwrap';document.body.insertBefore(w,document.body.firstChild)}
const dbg=hx(B.get('annbar','bg'))||'#8b5cf6',dtc=hx(B.get('annbar','tc'))||'#ffffff',r=+B.get('round','r')||16,sec=+B.get('annbar','auto')||0;
w.innerHTML=L.map(a=>{const bgc=hx(a.bgc)||dbg,tcc=readable(bgc,hx(a.tc)||dtc);return `<div class="annb" data-id="${a.id}" style="background:${bgc};color:${tcc};border-radius:${r}px"><div class="t">📢 ${esc(a.text)}</div><button aria-label="إغلاق">✕</button></div>`}).join('');
w.querySelectorAll('.annb').forEach(e=>{
const id=e.dataset.id,close=()=>{ls('ad_'+id,'1');e.remove();if(!w.children.length)w.remove()};
e.querySelector('button').onclick=close;
if(sec)setTimeout(close,sec*1000);
});
}
const nat=window.alert.bind(window);
window.alert=function(m){
if(!B.on('alerts'))return nat(m);
let o=document.getElementById('alov');
const t=String(m??'');
if(!o){o=document.createElement('div');o.id='alov';o.innerHTML='<div><div id="alt"></div><button>حسناً</button></div>';document.body.appendChild(o);o.querySelector('button').onclick=()=>o.remove();o.addEventListener('click',e=>{if(e.target===o)o.remove()})}
const el=o.querySelector('#alt');el.textContent=el.textContent?el.textContent+'\n'+t:t;
};
async function manage(){
if(!ov)return;
const A=(await list()).slice(0,15);
ov.innerHTML=`<div class="lbh"><button id="amx" aria-label="إغلاق">✕</button><b>📣 إدارة الإعلانات</b><span style="width:44px"></span></div>${A.map(a=>`<div class="box" data-id="${a.id}"><textarea rows="3">${esc(a.text)}</textarea><div class="rw"><label>الخلفية</label><input type="color" class="cb" value="${hx(a.bgc)||'#8b5cf6'}"><label><input type="checkbox" class="cbu" style="width:auto" ${hx(a.bgc)?'checked':''}> مخصص</label></div><div class="rw"><label>النص</label><input type="color" class="ct" value="${hx(a.tc)||'#ffffff'}"><label><input type="checkbox" class="ctu" style="width:auto" ${hx(a.tc)?'checked':''}> مخصص</label></div><label><input type="checkbox" class="top" style="width:auto" ${a.top!==false?'checked':''}> يظهر كرسالة علوية</label><button class="b sv">حفظ</button><button class="b g dl">حذف الإعلان</button></div>`).join('')||'<div class="box">لا إعلانات.</div>'}`;
}
function open(){
document.body.classList.remove('dopen');
if(!ov){
ov=document.createElement('div');ov.className='amo';
ov.addEventListener('click',async e=>{
const t=e.target;
if(t.closest('#amx')){ov.remove();ov=null;return}
const bx=t.closest('.box[data-id]');if(!bx)return;
const id=bx.dataset.id;
try{
if(t.closest('.sv')){
await updateDoc(doc(db,'announce',id),{text:bx.querySelector('textarea').value.slice(0,1000),bgc:bx.querySelector('.cbu').checked?bx.querySelector('.cb').value:'',tc:bx.querySelector('.ctu').checked?bx.querySelector('.ct').value:'',top:bx.querySelector('.top').checked});
ls('ad_'+id,'0');alert('تم حفظ الإعلان');show();
}
if(t.closest('.dl')){if(!confirm('حذف الإعلان؟'))return;await deleteDoc(doc(db,'announce',id));manage();show()}
}catch(er){alert('تعذر التنفيذ: '+(er.code||er.message))}
});
}
document.body.appendChild(ov);manage();
}
function addBtn(){
const dr=document.getElementById('dr');
if(!dr||document.getElementById('anbtn')||!B.me||B.me.role!=='owner')return;
const b=document.createElement('button');b.className='di';b.id='anbtn';
b.innerHTML='<span>📣</span>إدارة الإعلانات';
const cap=dr.querySelector('.cap');
if(cap)dr.insertBefore(b,cap);else dr.appendChild(b);
}
document.addEventListener('click',e=>{if(e.target.closest('#anbtn'))open()});
const dr=document.getElementById('dr');
if(dr)new MutationObserver(addBtn).observe(dr,{childList:true});
B.onChange(()=>{rounded();addBtn();show()});
onAuthStateChanged(au,()=>{setTimeout(()=>{addBtn();show()},1200)});
rounded();addBtn();
clearInterval(timer);timer=setInterval(show,6e4);
