import {collection,getDocs,getDoc,doc,setDoc} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const B=window.BARQ;
if(!B)throw new Error('core.js غير موجود');
await B.ready();
const db=B.db,au=B.au;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
B.register({id:'studio',name:'🌍 استوديو الترجمة والمحرر',desc:'ترجمة بثلاث مراحل (مترجم، مراجع، مدقق آلي) ومحرر لغوي وقاموس مصطلحات لكل عمل',fields:[{k:'style',label:'أسلوب الترجمة الافتراضي',type:'text',def:'فصحى مبسطة'},{k:'passes',label:'جولات التصحيح التلقائي (من 1 إلى 3)',type:'num',def:2},{k:'chunk',label:'عدد الأسطر في الطلب الواحد',type:'num',def:20},{k:'verify',label:'تفعيل التحقق بالمعنى (ترجمة عكسية ومقارنة) لأعلى دقة',type:'bool',def:true}]});
const PUBR=['owner','head','super','monthly','admin','translator','editor'];
const LANGS={auto:'تلقائي',ko:'الكورية',ja:'اليابانية',zh:'الصينية',en:'الإنجليزية',other:'لغة أخرى'};
const LN={auto:'أي لغة (اكتشفها)',ko:'الكورية',ja:'اليابانية',zh:'الصينية',en:'الإنجليزية',other:'اللغة المكتوبة'};
const STY=['فصحى مبسطة','لغة بيضاء قريبة من العامية','فصحى رسمية','لهجة خليجية خفيفة'];
let AIURL='';
async function ai(messages,max){
if(!AIURL)AIURL=((await getDoc(doc(db,'config','site'))).data()||{}).aiUrl||'';
if(!AIURL)throw new Error('رابط المساعد غير مضبوط في لوحة المالك');
const tok=await au.currentUser.getIdToken();
const r=await fetch(AIURL,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({messages,max_tokens:max||2000})});
let j={};try{j=await r.json()}catch(e){}
if(!r.ok||j.error)throw new Error(j.error||('خطأ '+r.status+' من المساعد'));
return String(j.reply||'').trim();
}
function pj(raw){
const s=String(raw),i=s.indexOf('{'),j=s.lastIndexOf('}');
if(i<0||j<i)return null;
let t=s.slice(i,j+1);
try{return JSON.parse(t)}catch(e){}
try{return JSON.parse(t.replace(/,\s*([}\]])/g,'$1'))}catch(e){return null}
}
const split=t=>String(t).split('\n').map(s=>s.trim()).filter(Boolean);
const parseNum=(txt,n)=>{const out=Array(n).fill('');String(txt).split('\n').forEach(l=>{const m=l.match(/^\s*(\d+)\s*[|\)\.:\-]\s*(.*)$/);if(m){const i=+m[1]-1;if(i>=0&&i<n&&m[2].trim())out[i]=m[2].trim()}});return out};
const toEn=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const chunk=(a,n)=>{const r=[];for(let i=0;i<a.length;i+=n)r.push(a.slice(i,i+n));return r};
const CJK=/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
function check(src,out,gl){
const bad=[];
src.forEach((s,i)=>{
const o=out[i]||'',why=[];
if(!o)why.push('سطر فاضي');
else{
const ns=(toEn(s).match(/\d+/g)||[]),no=new Set(toEn(o).match(/\d+/g)||[]);
ns.forEach(n=>{if(!no.has(n))why.push('الرقم '+n+' ناقص')});
if(CJK.test(o))why.push('فيه كلمات غير مترجمة');
gl.forEach(([a,b])=>{if(a&&b&&s.toLowerCase().includes(a.toLowerCase())&&!o.includes(b))why.push('المصطلح «'+a+'» لازم يكون «'+b+'»')});
}
if(why.length)bad.push({i,why});
});
return bad;
}
async function loadGl(mid){
if(!mid)return [];
const s=await getDoc(doc(db,'glossary',mid));
return s.exists()?String(s.data().terms||'').split('\n').map(l=>{const k=l.indexOf('=');return k>0?[l.slice(0,k).trim(),l.slice(k+1).trim()]:null}).filter(Boolean):[];
}
const glTxt=gl=>gl.length?'\nالقاموس الإلزامي (التزم به حرفياً):\n'+gl.map(([a,b])=>a+' = '+b).join('\n'):'';
async function translate(text,o,log){
o=o||{};const L=(log||(()=>{})),style=o.style||B.get('studio','style')||STY[0],from=LN[o.from||'auto'],gl=await loadGl(o.mid),src=split(text);
if(!src.length)return {lines:[],notes:[],flags:[]};
const N=Math.max(5,+B.get('studio','chunk')||20),passes=Math.min(3,Math.max(1,+B.get('studio','passes')||2));
const EN=(o.from==='en')?' تنبيهات الإنجليزية: لا تترجم حرفياً. افهم التعابير الاصطلاحية والسخرية والاختصارات والعامية (gonna, wanna, ya, kinda). انتبه لضمائر المتكلم والمخاطب (he/she/you/they) من سياق الحوار واجعل المذكر والمؤنث صحيحاً. الألقاب (Senior, Master, Lord, Young Master) تُترجم بما يناسب السياق. المؤثرات الصوتية SFX تُنقل بما يقابلها عربياً. النفي المزدوج والأسئلة الذيلية (isn\'t it) تُفهم صحيحاً. لا تغيّر قوة الجملة (تهديد/مزاح/أدب).':'';
const SYS_T='أنت مترجم محترف لمانجا ومانهوا من '+from+' إلى العربية.'+EN+' القواعد: ترجم كل سطر على حدة. أبقِ نفس رقم السطر ونفس الصيغة "رقم| الترجمة". لا تدمج الأسطر ولا تقسمها ولا تحذف ولا تضيف ولا تشرح. الأرقام والرموز تبقى كما هي. الأسماء تُكتب بالحروف العربية بتهجئة ثابتة. أسلوب الترجمة: '+style+'. أخرج الأسطر المترجمة فقط.'+glTxt(gl);
let out=Array(src.length).fill('');
const parts=chunk(src.map((s,i)=>[i,s]),N);
for(let p=0;p<parts.length;p++){
const ch=parts[p];
L('🌍 المترجم: الجزء '+(p+1)+' من '+parts.length);
const r=await ai([{role:'system',content:SYS_T},{role:'user',content:ch.map(([i,s])=>(i+1)+'| '+s).join('\n')}],2200);
const got=parseNum(r,src.length);
ch.forEach(([i])=>{out[i]=got[i]||''});
}
const SYS_R='أنت مراجع ترجمة صارم من '+from+' إلى العربية. قارن كل سطر أصلي بترجمته. صحّح أي خطأ في المعنى أو الحذف أو الإضافة أو الأسماء أو الأرقام أو الإملاء. اجعل الأسلوب: '+style+'. أخرج كل الأسطر المصحّحة بنفس صيغة "رقم| النص" وبنفس العدد، ثم سطراً فيه ### ثم ملاحظاتك المختصرة عن الأخطاء اللي صححتها (إن وُجدت).'+glTxt(gl);
const notes=[];
for(let p=0;p<parts.length;p++){
const ch=parts[p];
L('🧐 المراجع: الجزء '+(p+1)+' من '+parts.length);
const r=await ai([{role:'system',content:SYS_R},{role:'user',content:'الأصل:\n'+ch.map(([i,s])=>(i+1)+'| '+s).join('\n')+'\n\nالترجمة:\n'+ch.map(([i])=>(i+1)+'| '+(out[i]||'')).join('\n')}],2400);
const [body,nt]=String(r).split('###');
const got=parseNum(body,src.length);
ch.forEach(([i])=>{if(got[i])out[i]=got[i]});
if(nt&&nt.trim())notes.push(nt.trim().slice(0,400));
}
let bad=check(src,out,gl);
for(let k=0;k<passes&&bad.length;k++){
L('🔎 المدقق الآلي: وجد '+bad.length+' سطر يحتاج إصلاح (جولة '+(k+1)+')');
const r=await ai([{role:'system',content:SYS_T+'\nالآن أصلح فقط الأسطر التالية حسب الملاحظات، وأخرجها بنفس الأرقام.'},{role:'user',content:bad.map(b=>(b.i+1)+'| '+src[b.i]+'   [المطلوب: '+b.why.join('، ')+']').join('\n')}],2000);
const got=parseNum(r,src.length);
bad.forEach(b=>{if(got[b.i])out[b.i]=got[b.i]});
bad=check(src,out,gl);
}
if(B.get('studio','verify')!==false&&!bad.length){
L('🔁 المدقق بالمعنى: ترجمة عكسية ومقارنة');
const sp=chunk(src.map((s,i)=>[i,s]),N);
for(const ch of sp){
const back=await ai([{role:'system',content:'ترجم النص العربي التالي إلى '+(o.from==='en'?'الإنجليزية':'لغة الأصل')+' ترجمة حرفية دقيقة تحافظ على المعنى بالضبط. نفس الأرقام ونفس الصيغة "رقم| النص". لا تشرح.'},{role:'user',content:ch.map(([i])=>(i+1)+'| '+out[i]).join('\n')}],2000);
const bk=parseNum(back,src.length);
const jr=await ai([{role:'system',content:'أنت حكم صارم في دقة الترجمة. لكل رقم قارن "الأصل" مع "الترجمة العكسية" (ترجمة عربيتنا رجعناها للأصل). إذا اختلف المعنى أو انحذف شيء أو أُضيف شيء أو انقلب مدح/ذم أو نفي/إثبات أو تغيّر الفاعل، سجّله. أخرج JSON فقط: {"bad":[{"n":رقم,"why":"السبب بالعربي مختصراً"}]} ولو كل شيء سليم: {"bad":[]}'},{role:'user',content:ch.map(([i,s])=>(i+1)+'\nالأصل: '+s+'\nالترجمة العكسية: '+(bk[i]||'')).join('\n---\n')}],1500);
const jj=pj(jr),badn=(jj&&Array.isArray(jj.bad)?jj.bad:[]).filter(x=>x&&x.n>=1&&x.n<=src.length);
if(badn.length){
L('🛠️ وجدت '+badn.length+' سطر بمعنى مختلف، أعيد ترجمتها');
const r=await ai([{role:'system',content:SYS_T+'\nالأسطر التالية ترجمتها السابقة فيها خلل في المعنى. أعد ترجمتها بدقة وفق الملاحظة.'},{role:'user',content:badn.map(x=>x.n+'| '+src[x.n-1]+'   [الخلل: '+String(x.why||'').slice(0,120)+']').join('\n')}],1800);
const g2=parseNum(r,src.length);
badn.forEach(x=>{if(g2[x.n-1])out[x.n-1]=g2[x.n-1]});
}
}
bad=check(src,out,gl);
}
L(bad.length?'⚠️ بقي '+bad.length+' سطر يحتاج مراجعتك':'✅ اجتازت الترجمة كل الفحوصات الآلية');
return {lines:out,notes,flags:bad.map(b=>({n:b.i+1,src:src[b.i],out:out[b.i],why:b.why}))};
}
async function edit(text,o,log){
o=o||{};const L=(log||(()=>{})),style=o.style||B.get('studio','style')||STY[0],lvl=o.level||'fix';
const SYS='أنت محرر لغوي عربي محترف لنصوص المانجا. المهام: تصحيح الإملاء والنحو والترقيم'+(lvl==='fix'?' فقط، بدون تغيير الأسلوب أو الصياغة إلا للضرورة.':'، وتحسين الصياغة وتوحيد الأسلوب ('+style+')، مع الحفاظ التام على المعنى والأسماء والأرقام.')+' حافظ على نفس عدد الأسطر. أخرج JSON فقط بالشكل: {"text":"النص بعد التحرير","changes":["وصف مختصر لكل تغيير مهم"]}';
const paras=String(text).split('\n'),parts=[];let cur=[];let len=0;
paras.forEach(l=>{if(len+l.length>1500&&cur.length){parts.push(cur);cur=[];len=0}cur.push(l);len+=l.length});
if(cur.length)parts.push(cur);
const res=[],ch=[];
for(let p=0;p<parts.length;p++){
L('✍️ المحرر: الجزء '+(p+1)+' من '+parts.length);
const r=await ai([{role:'system',content:SYS},{role:'user',content:parts[p].join('\n')}],2400);
const j=pj(r);
if(j&&typeof j.text==='string'){res.push(j.text);(j.changes||[]).forEach(c=>ch.push(String(c)))}
else res.push(r);
}
return {text:res.join('\n'),changes:ch.slice(0,30)};
}
B.studio={ai,pj,translate,edit,loadGl,split};
const st=document.createElement('style');
st.textContent=`.so{position:fixed;inset:0;z-index:92;background:#0b0b0bf7;overflow:auto;max-width:640px;margin:auto;padding-bottom:60px}
.so .lbh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;font-size:20px;position:sticky;top:0;background:#0b0b0bf7;z-index:2}
.so .lbh button{font-size:24px;padding:4px 10px;color:inherit;background:none;border:0}
.so .tb{display:flex;gap:6px;overflow-x:auto;padding:0 16px 10px}.so .tb button{white-space:nowrap;padding:8px 14px;border-radius:999px;border:1px solid var(--line);background:none;color:inherit;font:inherit}.so .tb .on{background:var(--ac);color:#fff;border-color:transparent}
.so .rw{display:flex;gap:6px}.so textarea{min-height:140px}
.so .lg{font-size:13px;color:var(--mut);white-space:pre-wrap;line-height:1.8}
.so .fl{background:#3b1517;border:1px solid #7f1d1d;border-radius:10px;padding:8px;font-size:13px;line-height:1.7}`;
document.head.appendChild(st);
let ov=null,T='tr',MG=null,OUT=null,EO=null;
const mgs=async()=>MG||(MG=(await getDocs(collection(db,'manga'))).docs.map(d=>({id:d.id,...d.data()})));
async function draw(){
if(!ov)return;
const ms=await mgs(),mo='<option value="">بدون قاموس</option>'+ms.map(m=>`<option value="${m.id}">${esc(m.title)}</option>`).join('');
let h=`<div class="lbh"><button id="sx" aria-label="إغلاق">✕</button><b>🌍 استوديو الترجمة</b><span style="width:44px"></span></div><div class="tb">${[['tr','🌍 ترجمة'],['ed','✍️ المحرر'],['gl','📖 المصطلحات']].map(([k,v])=>`<button data-t="${k}" class="${T===k?'on':''}">${v}</button>`).join('')}</div>`;
if(T==='tr')h+=`<div class="box"><div class="rw"><select id="s_l">${Object.entries(LANGS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><select id="s_s">${STY.map(s=>`<option ${s===(B.get('studio','style')||STY[0])?'selected':''}>${s}</option>`).join('')}</select></div><select id="s_m">${mo}</select><textarea id="s_i" placeholder="ضع النص الأصلي هنا. كل جملة أو فقاعة في سطر مستقل."></textarea><button class="b" id="s_go">🌍 ترجم بدقة (مترجم ثم مراجع ثم مدقق آلي)</button><div class="lg" id="s_log"></div></div>${OUT?`<div class="box"><b>النتيجة</b><textarea id="s_o">${esc(OUT.lines.join('\n'))}</textarea><div class="rw"><button class="b g" id="s_cp">📋 نسخ</button><button class="b g" id="s_ed">✍️ للمحرر</button></div>${OUT.flags.length?`<b>⚠️ أسطر تحتاج مراجعتك (${OUT.flags.length})</b>${OUT.flags.map(f=>`<div class="fl">سطر ${f.n}: ${esc(f.src)}<br>→ ${esc(f.out||'—')}<br>⚠️ ${esc(f.why.join('، '))}</div>`).join('')}`:'<div class="ok">✅ اجتازت كل الفحوصات الآلية</div>'}${OUT.notes.length?`<b>ملاحظات المراجع</b><div class="lg">${esc(OUT.notes.join('\n'))}</div>`:''}</div>`:''}`;
else if(T==='ed')h+=`<div class="box"><div class="rw"><select id="e_l"><option value="fix">تدقيق إملائي ونحوي فقط</option><option value="up">تدقيق وتحسين الأسلوب</option></select><select id="e_s">${STY.map(s=>`<option>${s}</option>`).join('')}</select></div><textarea id="e_i" placeholder="ضع النص العربي هنا">${esc(EO&&EO.seed||'')}</textarea><button class="b" id="e_go">✍️ حرّر النص</button><div class="lg" id="s_log"></div></div>${EO&&EO.text?`<div class="box"><b>بعد التحرير</b><textarea id="e_o">${esc(EO.text)}</textarea><button class="b g" id="e_cp">📋 نسخ</button>${EO.changes.length?`<b>التغييرات</b><div class="lg">${esc(EO.changes.map(c=>'• '+c).join('\n'))}</div>`:''}</div>`:''}`;
else h+=`<div class="box"><select id="g_m">${mo}</select><textarea id="g_t" placeholder="سطر لكل مصطلح بهذا الشكل:&#10;الاسم الأصلي=الاسم بالعربي&#10;Sung Jin-woo=سونغ جين-وو"></textarea><button class="b" id="g_s">💾 حفظ القاموس</button><div class="cap">القاموس يلتزم به المترجم والمراجع والمدقق الآلي.</div></div>`;
ov.innerHTML=h;
}
async function open(){
document.body.classList.remove('dopen');
if(!ov){
ov=document.createElement('div');ov.className='so';
ov.addEventListener('click',async e=>{
const t=e.target,log=m=>{const l=ov&&ov.querySelector('#s_log');if(l)l.textContent+=m+'\n'};
const v=id=>{const x=ov.querySelector('#'+id);return x?x.value:''};
try{
if(t.closest('#sx')){ov.remove();ov=null;return}
const tb=t.closest('[data-t]');if(tb){T=tb.dataset.t;return draw()}
if(t.closest('#s_go')){
const src=v('s_i').trim();if(!src)return alert('ضع النص الأصلي');
t.closest('#s_go').disabled=true;ov.querySelector('#s_log').textContent='';
OUT=await translate(src,{from:v('s_l'),style:v('s_s'),mid:v('s_m')},log);
return draw();
}
if(t.closest('#s_cp')){await navigator.clipboard.writeText(v('s_o'));return alert('تم النسخ')}
if(t.closest('#s_ed')){EO={seed:v('s_o'),text:'',changes:[]};T='ed';return draw()}
if(t.closest('#e_go')){
const src=v('e_i').trim();if(!src)return alert('ضع النص');
t.closest('#e_go').disabled=true;ov.querySelector('#s_log').textContent='';
const r=await edit(src,{level:v('e_l'),style:v('e_s')},log);
EO={seed:src,text:r.text,changes:r.changes};return draw();
}
if(t.closest('#e_cp')){await navigator.clipboard.writeText(v('e_o'));return alert('تم النسخ')}
if(t.closest('#g_s')){
const m=v('g_m');if(!m)return alert('اختر العمل');
await setDoc(doc(db,'glossary',m),{mid:m,terms:v('g_t').slice(0,6000),time:Date.now()});return alert('تم حفظ القاموس');
}
}catch(er){alert('تعذر التنفيذ: '+(er.message||er.code));draw()}
});
ov.addEventListener('change',async e=>{
if(e.target.id==='g_m'&&T==='gl'){const m=e.target.value;ov.querySelector('#g_t').value=m?(await getDoc(doc(db,'glossary',m)).then(s=>s.exists()?s.data().terms:'').catch(()=>'')):''}
});
}
document.body.appendChild(ov);draw();
}
function addBtn(){
const dr=document.getElementById('dr');
if(!dr||document.getElementById('stbtn')||!B.on('studio')||!B.me||!PUBR.includes(B.me.role))return;
const b=document.createElement('button');b.className='di';b.id='stbtn';
b.innerHTML='<span>🌍</span>استوديو الترجمة';
const cap=dr.querySelector('.cap');
if(cap)dr.insertBefore(b,cap);else dr.appendChild(b);
}
document.addEventListener('click',e=>{if(e.target.closest('#stbtn'))open()});
const dr=document.getElementById('dr');
if(dr)new MutationObserver(addBtn).observe(dr,{childList:true});
B.onChange(()=>{const b=document.getElementById('stbtn');if(b&&!B.on('studio'))b.remove();addBtn()});
addBtn();
