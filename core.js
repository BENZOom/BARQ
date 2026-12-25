import {getApp,getApps} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const B=window.BARQ={F:[],cfg:{},me:null,db:null,au:null,L:[],
register(f){if(!this.F.find(x=>x.id===f.id))this.F.push(f)},
get(id,k){const f=this.F.find(x=>x.id===id),d=f?(f.fields||[]).find(y=>y.k===k):null,v=(this.cfg[id]||{})[k];return v!==undefined?v:(d?d.def:undefined)},
on(id){const v=(this.cfg[id]||{}).on;if(v!==undefined)return !!v;const f=this.F.find(x=>x.id===id);return !(f&&f.defOn===false)},
onChange(fn){this.L.push(fn)},
notify(){this.L.forEach(f=>{try{f()}catch(e){}});legacy()},
ready(){return new Promise(r=>{const t=setInterval(()=>{if(this.db){clearInterval(t);r(this)}},100)})}
};
const LG=[['lb','🏆 المتصدرون','#lbbtn'],['week','🌟 نجوم الأسبوع','#wkbtn'],['extras','🧰 الإضافات','#xbtn'],['perm','🛠️ أدواتي','#pmbtn']];
LG.forEach(([id,name])=>B.register({id,name,desc:'إظهار أو إخفاء الزر من القائمة الجانبية',fields:[]}));
const lst=document.createElement('style');document.head.appendChild(lst);
function legacy(){lst.textContent=LG.filter(([id])=>!B.on(id)).map(x=>x[2]+'{display:none!important}').join('')}
const st=document.createElement('style');
st.textContent=`.cfo{position:fixed;inset:0;z-index:94;background:#0b0b0bf7;overflow:auto;max-width:640px;margin:auto;padding-bottom:60px}
.cfo .lbh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;font-size:20px;position:sticky;top:0;background:#0b0b0bf7;z-index:2}
.cfo .lbh button{font-size:24px;padding:4px 10px;color:inherit;background:none;border:0}
.cfo .fl{display:grid;gap:4px}.cfo .fl label{font-size:13px;color:var(--mut)}`;
document.head.appendChild(st);
async function loadCfg(){try{B.cfg=((await getDoc(doc(B.db,'config','site'))).data()||{}).fx||{}}catch(e){}B.notify()}
let ov=null;
function draw(){
if(!ov)return;
let h='<div class="lbh"><button id="cfx" aria-label="إغلاق">✕</button><b>⚙️ التحكم بالإضافات</b><span style="width:44px"></span></div><div class="box"><div class="cap">كل إضافة (قديمة أو جديدة) تظهر هنا. فعّلها أو أوقفها وعدّل إعداداتها، والتغيير يوصل الجميع خلال دقيقة.</div></div>';
h+=B.F.map(f=>{
const c=B.cfg[f.id]||{},on=c.on===undefined?B.on(f.id):!!c.on;
return `<div class="box"><b>${esc(f.name)}</b>${f.desc?`<div class="cap">${esc(f.desc)}</div>`:''}<label><input type="checkbox" style="width:auto" id="fx_${f.id}_on" ${on?'checked':''}> مفعّلة</label>${(f.fields||[]).map(x=>{const v=c[x.k]!==undefined?c[x.k]:x.def,id=`fx_${f.id}_${x.k}`;
if(x.type==='bool')return `<label><input type="checkbox" style="width:auto" id="${id}" ${v?'checked':''}> ${esc(x.label)}</label>`;
if(x.type==='area')return `<div class="fl"><label>${esc(x.label)}</label><textarea id="${id}" rows="4">${esc(v)}</textarea></div>`;
if(x.type==='color')return `<div class="fl"><label>${esc(x.label)}</label><input id="${id}" type="color" value="${/^#[0-9a-f]{6}$/i.test(v)?v:'#8b5cf6'}"></div>`;
return `<div class="fl"><label>${esc(x.label)}</label><input id="${id}" ${x.type==='num'?'type="number"':''} value="${esc(v)}"></div>`}).join('')}<button class="b" data-fs="${f.id}">حفظ</button></div>`}).join('');
ov.innerHTML=h;
}
function open(){
document.body.classList.remove('dopen');
if(!ov){
ov=document.createElement('div');ov.className='cfo';
ov.addEventListener('click',async e=>{
if(e.target.closest('#cfx')){ov.remove();ov=null;return}
const b=e.target.closest('[data-fs]');if(!b)return;
const id=b.dataset.fs,f=B.F.find(x=>x.id===id),o={on:ov.querySelector('#fx_'+id+'_on').checked};
(f.fields||[]).forEach(x=>{const el=ov.querySelector('#fx_'+id+'_'+x.k);o[x.k]=x.type==='bool'?el.checked:x.type==='num'?(+el.value||0):el.value});
try{await setDoc(doc(B.db,'config','site'),{fx:{[id]:o}},{merge:true});B.cfg[id]=o;B.notify();alert('تم الحفظ')}catch(er){alert('تعذر الحفظ: '+(er.code||er.message))}
});
}
document.body.appendChild(ov);draw();
}
function addBtn(){
const dr=document.getElementById('dr');
if(!dr||document.getElementById('cfbtn')||!B.me||B.me.role!=='owner')return;
const b=document.createElement('button');b.className='di';b.id='cfbtn';
b.innerHTML='<span>⚙️</span>التحكم بالإضافات';
const cap=dr.querySelector('.cap');
if(cap)dr.insertBefore(b,cap);else dr.appendChild(b);
}
document.addEventListener('click',e=>{if(e.target.closest('#cfbtn'))open()});
const t0=setInterval(()=>{
if(!getApps().length)return;
clearInterval(t0);
const app=getApp();B.db=getFirestore(app);B.au=getAuth(app);
loadCfg();setInterval(loadCfg,6e4);
const dr=document.getElementById('dr');
if(dr)new MutationObserver(addBtn).observe(dr,{childList:true});
onAuthStateChanged(B.au,async u=>{B.me=null;if(u){try{B.me=(await getDoc(doc(B.db,'users',u.uid))).data()||null}catch(e){}}addBtn();B.notify()});
},150);
