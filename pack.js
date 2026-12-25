import {collection,getDocs,getCountFromServer} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const B=window.BARQ;
if(!B)throw new Error('core.js غير موجود');
await B.ready();
const db=B.db,au=B.au;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){}};
const N=(id,k)=>+B.get(id,k)||0;
const toast=t=>{let e=document.getElementById('pktoast');if(e)e.remove();e=document.createElement('div');e.id='pktoast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),6000)};
const pop=(title,text,btn,key)=>{
if(document.getElementById('pkpop'))return;
const o=document.createElement('div');o.id='pkpop';
o.innerHTML=`<div><b>${esc(title)}</b><div class="pt2">${esc(text)}</div><button>${esc(btn||'حسناً')}</button></div>`;
o.querySelector('button').onclick=()=>{ls(key,'1');o.remove()};
document.body.appendChild(o);
};
const st0=document.createElement('style');
st0.textContent=`#pktoast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);z-index:263;background:#222;color:#fff;border:1px solid var(--line);padding:10px 16px;border-radius:16px;font-size:14px;max-width:90%;text-align:center;line-height:1.8}
#pkpop{position:fixed;inset:0;z-index:310;background:#000a;display:grid;place-items:center;padding:20px}
#pkpop>div{background:var(--card,#151515);color:var(--tx,#f4f4f4);border:1px solid var(--line,#333);border-radius:20px;max-width:380px;width:100%;padding:20px;display:grid;gap:14px;text-align:center}
#pkpop b{font-size:20px}#pkpop .pt2{white-space:pre-wrap;line-height:1.9}
#pkpop button{padding:12px;border:0;border-radius:14px;background:var(--ac,#8b5cf6);color:#fff;font:inherit;font-weight:700}
#pkprog{position:fixed;top:0;left:0;height:3px;background:var(--ac);z-index:300;width:0}
.rdh .rdtop{transform:translateY(-110%)}.rdh .rdbot{transform:translateY(110%)}.rdtop,.rdbot{transition:transform .25s}
#pkfoot{text-align:center;display:grid;gap:8px;padding:0 16px;line-height:1.9;color:var(--mut)}
#pkfoot .sl{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}#pkfoot .sl a{padding:8px 16px;border-radius:999px;background:var(--card);border:1px solid var(--line);color:var(--tx)}
.pkb{margin:8px 10px;padding:12px 14px;border-radius:16px;text-align:center;line-height:1.8;color:#fff}`;
document.head.appendChild(st0);
const CSS=[];
const css=(id,name,desc,c,fields)=>{CSS.push({id,c});B.register({id:'px_'+id,name,desc,fields:fields||[],defOn:false})};
css('glass','🪟 كروت زجاجية','ضبابية شفافة خلف البطاقات','.box,.cm,.row,.pcard{backdrop-filter:blur(10px);background-color:color-mix(in srgb,var(--card) 70%,transparent)!important}');
css('bigtap','👆 أزرار أكبر للمس','تكبير مساحة الأزرار والشارات','.b,.sm,.chip,.vb{min-height:44px;padding-block:12px}');
css('pillbtn','💊 أزرار حبّة','كل الأزرار بشكل حبة','.b,.sm,.chip{border-radius:999px!important}');
css('neon','✨ توهج الأزرار','وهج بلون الموقع حول الأزرار','.b:not(.g){box-shadow:0 0 14px color-mix(in srgb,var(--ac) 60%,transparent)}');
css('shadow','🌑 ظلال للبطاقات','ظل ناعم تحت البطاقات','.box,.cm,.pcard,.row{box-shadow:0 6px 18px #0006}');
css('noborder','▫️ بدون حدود','إخفاء حدود البطاقات','.box,.cm,.row,.pcard,.chip{border-color:transparent!important}');
css('thick','🔲 حدود سميكة','حدود أوضح للبطاقات','.box,.cm,.row{border-width:2px!important}');
css('compact','📏 وضع مضغوط','مسافات أقل لعرض أكثر','.box{padding:10px!important;margin:10px 12px!important}.cm{padding:8px!important}h2{margin:14px 16px 8px!important}');
css('fz','🔠 حجم الخط','يحدد حجم الخط الأساسي','',[{k:'px',label:'الحجم بالبكسل',type:'num',def:16}]);
css('lh','↕️ تباعد الأسطر','يحدد ارتفاع السطر في النصوص','',[{k:'v',label:'القيمة (مثال 2)',type:'num',def:2}]);
css('gridc','🧱 أعمدة الأعمال','عدد أعمدة شبكة الأعمال','',[{k:'n',label:'عدد الأعمدة (1-4)',type:'num',def:3}]);
css('hdrb','🎨 خط ملون تحت الترويسة','خط بلون الموقع تحت الشريط العلوي','header{border-bottom:3px solid var(--ac)}');
css('hblur','🌫️ ترويسة ثابتة شفافة','الشريط العلوي يلتصق ويصير شفافاً','header{position:sticky;top:0;z-index:40;background:#0b0b0bcc;backdrop-filter:blur(10px)}');
css('ghead','🌈 عناوين متدرجة','العناوين بتدرج لوني','h2{background:linear-gradient(90deg,var(--ac),#fff);-webkit-background-clip:text;background-clip:text;color:transparent}');
css('zebra','🦓 صفوف متبادلة','تظليل متبادل للقوائم','.row:nth-child(even),.chr:nth-child(even){background:#ffffff08}');
css('coverround','📕 أغلفة مستديرة جداً','حواف أكبر للأغلفة','.cv,.cvr{border-radius:24px!important}');
css('coverzoom','🔍 تكبير الغلاف باللمس','الغلاف يكبر قليلاً عند الضغط','.cv{transition:transform .2s}.cv:active{transform:scale(1.05)}');
css('grid1','▮ عمود واحد للأعمال','عرض كل عمل بعرض كامل','.grid{grid-template-columns:1fr!important}');
css('avbig','🧑 صور شخصية أكبر','تكبير الصور في الملفات','.dcav{transform:scale(1.15)}');
css('hidefoot','🚫 إخفاء الذيل','إخفاء روابط أسفل الصفحة','.foot{display:none}');
css('hidehero','🖼️ إخفاء بنر الرئيسية','إخفاء البنر الكبير','.hero{display:none}');
css('scrollbar','📜 شريط تمرير ملون','شريط التمرير بلون الموقع','*{scrollbar-width:thin;scrollbar-color:var(--ac) transparent}');
css('smooth','🌊 تمرير ناعم','حركة ناعمة عند القفز في الصفحة','html{scroll-behavior:smooth}');
css('noanim','⏸️ إيقاف الحركات','يوقف كل الحركات المتحركة','*{animation:none!important}');
css('noselect','🔒 منع تحديد النص','يمنع تحديد النصوص (عدا الحقول)','body{-webkit-user-select:none;user-select:none}input,textarea{-webkit-user-select:text;user-select:text}');
css('dim','🌓 تعتيم خفيف','يخفف سطوع الموقع','body{filter:brightness(.88)}');
css('contrast','◐ تباين أعلى','ألوان أوضح','body{filter:contrast(1.12)}');
css('gray','⚫ أبيض وأسود','يحوّل الموقع لرمادي','body{filter:grayscale(1)}');
css('sepia','🟤 لون دافئ','لمسة دافئة مريحة للعين','body{filter:sepia(.25)}');
css('drawerwide','☰ قائمة جانبية أعرض','القائمة أوسع','#dr{width:88%!important;max-width:380px!important}');
css('btnflat','▭ أزرار مسطحة','بدون ظلال أو حدود','.b{box-shadow:none!important;border:0!important}');
css('chipbig','🏷️ شارات أكبر','الرتب والنقاط بخط أكبر','.rb,.pt{font-size:13px!important;padding:3px 12px!important}');
css('cmbig','💬 تعليقات بخط أكبر','نص التعليقات أوضح','.cm p{font-size:16px}');
css('rdnogap','📖 قارئ متصل','بدون فراغات بين صفحات الفصل','.rd img{margin-bottom:0!important;border-radius:0!important}');
css('rdwide','↔️ قارئ بعرض كامل','الصفحات تملأ العرض','.rd{width:100%!important}');
css('inputbig','⌨️ حقول أكبر','حقول الإدخال أكبر وأسهل','input,select,textarea{padding:15px!important;font-size:16px}');
css('tabbig','📑 تبويبات أكبر','أزرار التبويبات أكبر','.tabs button,.mtabs button,.ntabs button{padding:14px!important}');
css('cardgrad','🎆 بطاقات متدرجة','تدرج خفيف بلون الموقع في البطاقات','.box,.pcard{background-image:linear-gradient(160deg,color-mix(in srgb,var(--ac) 14%,transparent),transparent)!important}');
css('logobig','🔤 شعار أكبر','تكبير اسم الموقع في الأعلى','.logo{font-size:28px!important}');
css('logoglow','💡 توهج الشعار','وهج حول كلمة BARQ','.logo b{text-shadow:0 0 12px var(--ac)}');
css('hidecoins','🪙 إخفاء رصيد النقاط من الأعلى','يخفي رقم النقاط بجانب الجرس','#who .pt{display:none}');
css('hidesearch','🔍 إخفاء زر البحث','يخفي أيقونة البحث من الأعلى','header>.bellb[data-v="sr"]{display:none}');
css('hidebadges','🏷️ إخفاء الرتب','يخفي شارات الرتب في التعليقات','.rb{display:none}');
css('hidestk','😶 إخفاء الملصقات','يخفي الملصقات في التعليقات','.stk{display:none}');
css('bighead','📐 ترويسة أعرض','مساحة أكبر في الشريط العلوي','header{padding:18px 16px!important}');
css('iconbig','🔔 أيقونات الأعلى أكبر','أيقونات القائمة والجرس أكبر','.bellb{font-size:26px!important}#mb{font-size:32px!important}');
css('h2bar','▌ شريط العناوين سميك','خط جانبي أسمك للعناوين','h2{border-inline-start-width:8px!important}');
css('letter','🔡 تباعد الحروف','تباعد بسيط بين الحروف','body{letter-spacing:.3px}');
css('weight','𝗕 خط عريض','كل النص أغمق','body{font-weight:600}');
css('linkul','🔗 خط تحت الروابط','تسطير الروابط','a{text-decoration:underline}');
css('spacing','🪜 مسافات أكبر','تباعد أكبر بين البطاقات','.box,.row,.cm{margin-bottom:14px!important}');
css('centerh2','⏺️ عناوين بالمنتصف','توسيط العناوين','h2{text-align:center;border:0!important;padding:0!important}');
css('amoled','🖤 أسود أموليد','خلفية سوداء كاملة توفر البطارية',':root{--bg:#000!important;--card:#0d0d0d!important}body{background:#000!important}');
css('freezefr','🧊 تجميد الإطارات المتحركة','يوقف حركة الإطارات والتأثيرات','.fr::before,.fr::after,.ef::before{animation:none!important}');
css('hcbig','🎞️ أغلفة الرئيسية أكبر','تكبير صفوف الأعمال الأفقية','.hc{width:150px!important}');
css('diwbig','📋 عناصر القائمة أكبر','سهولة اللمس في القائمة الجانبية','.di{font-size:18px!important;padding:16px 12px!important}');
css('pcardflat','🪧 بروفايل مسطح','يخفي ظلال وحدود كرت الملف','.pcard{border:0!important;box-shadow:none!important}');
css('rbglow','🏅 توهج الرتب','الرتب تتوهج بلونها','.rb{box-shadow:0 0 10px var(--c)}');
css('dotsbig','🟢 مؤشر الاتصال أكبر','نقطة الحالة بجانب الصورة أكبر','.dot{width:26px!important;height:26px!important}');
css('tabsac','🟣 تبويبات بلون الموقع','لون التبويب المفعّل بلون الموقع بوضوح','.tabs .on,.mtabs .on,.ntabs .on{background:var(--ac)!important;color:#fff!important}');
css('cmbubble','🫧 فقاعات تعليق','تعليقات بشكل فقاعة','.cm{border-radius:22px 22px 22px 6px!important}');
css('inputglow','🔦 توهج الحقول','الحقل المحدد يتوهج','input:focus,textarea:focus,select:focus{outline:none!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--ac) 55%,transparent)}');
css('menucol','🎛️ قائمة بلون خفيف','خلفية القائمة الجانبية بتدرج','#dr{background-image:linear-gradient(180deg,color-mix(in srgb,var(--ac) 20%,transparent),transparent)!important}');
css('hrad','📺 صور الأعمال بإطار','إطار بلون الموقع حول الأغلفة','.cv,.cvr{border:2px solid var(--ac)}');
function buildCss(){
const ex={fz:`body{font-size:${N('px_fz','px')||16}px}`,lh:`p,.desc,.cm p{line-height:${N('px_lh','v')||2}!important}`,gridc:`.grid{grid-template-columns:repeat(${Math.min(4,Math.max(1,N('px_gridc','n')||3))},1fr)!important;gap:8px!important}`};
let s='';
CSS.forEach(x=>{if(B.on('px_'+x.id))s+=(ex[x.id]!==undefined?ex[x.id]:x.c)+'\n'});
let e=document.getElementById('pkcss');if(!e){e=document.createElement('style');e.id='pkcss';document.head.appendChild(e)}
e.textContent=s;
}
const beh=(id,name,desc,fields)=>B.register({id:'pb_'+id,name,desc,fields:fields||[],defOn:false});
const con=(id,name,desc,fields)=>B.register({id:'pc_'+id,name,desc,fields:fields||[],defOn:false});
beh('wake','📵 إبقاء الشاشة مضاءة أثناء القراءة','لا تنطفئ الشاشة وأنت داخل فصل');
beh('prog','📊 شريط تقدم القراءة','خط رفيع أعلى الشاشة يبين تقدمك في الفصل');
beh('tap','👉 اللمس للتمرير في القارئ','لمسة في النصف السفلي تنزل، والعلوي ترفع',[{k:'f',label:'مقدار التمرير % من الشاشة',type:'num',def:80}]);
beh('hide','🫥 إخفاء أشرطة القارئ عند النزول','شاشة قراءة كاملة، والأشرطة ترجع عند الصعود');
beh('resume','📌 تذكّر مكانك في الفصل','يرجع لنفس مكانك لو فتحت الفصل مرة ثانية');
beh('title','🔢 رقم الإشعارات في عنوان التبويب','مثل (3) MANGA BARQ');
beh('haptic','📳 اهتزاز خفيف عند اللمس','اهتزاز عند الضغط على الأزرار',[{k:'ms',label:'مدة الاهتزاز (ملّي ثانية)',type:'num',def:12}]);
beh('kbd','⌨️ اختصارات لوحة المفاتيح','اضغط / للبحث وH للرئيسية (للكمبيوتر)');
beh('clock','🕒 ساعة في الأعلى','يعرض الوقت الحالي بجانب الجرس');
beh('sfocus','🎯 تركيز تلقائي على البحث','المؤشر يجي مباشرة في خانة البحث');
beh('hidesec','🙈 إخفاء أقسام الرئيسية','اختر أي صفوف تختفي من الرئيسية',[{k:'l',label:'إخفاء آخر التحديثات',type:'bool',def:false},{k:'m',label:'إخفاء الأكثر قراءة',type:'bool',def:false},{k:'t',label:'إخفاء الأعلى تقييماً',type:'bool',def:false}]);
beh('imgfix','🩹 إصلاح الصور المعطوبة','إذا صورة ما حمّلت تظهر مكان بديل واضغط عليها لإعادة المحاولة');
beh('dbltop','⏫ لمستين على الشريط ترجع للأعلى','ضغط مزدوج على الترويسة يرجعك لأول الصفحة');
beh('autodark','🌙 تعتيم تلقائي بالليل','يخفف السطوع تلقائياً في ساعات الليل',[{k:'from',label:'من الساعة (0-23)',type:'num',def:22},{k:'to',label:'إلى الساعة (0-23)',type:'num',def:6}]);
con('welcome','👋 رسالة ترحيب أول زيارة','نافذة مستديرة تظهر مرة واحدة لكل زائر',[{k:'t',label:'العنوان',type:'text',def:'أهلاً بك في مانجا برق 💜'},{k:'x',label:'النص',type:'area',def:'استمتع بقراءة المانجا والمانهوا بالعربي.\nسجّل حسابك وتابع أعمالك المفضلة.'},{k:'b',label:'نص الزر',type:'text',def:'ابدأ'}]);
con('rules','📜 نافذة القواعد','يوافق عليها المستخدم مرة واحدة',[{k:'x',label:'نص القواعد',type:'area',def:'احترم الجميع. ممنوع السب والإعلانات المزعجة. ممنوع الحرق بدون تنبيه.'},{k:'b',label:'نص الزر',type:'text',def:'أوافق'}]);
con('footer','📝 نص مخصص أسفل الصفحة','سطر أو أكثر فوق روابط الذيل',[{k:'x',label:'النص',type:'area',def:'© مانجا برق'}]);
con('social','🔗 أزرار التواصل','أزرار روابط (ديسكورد، تيليجرام، تويتر، يوتيوب)',[{k:'d',label:'رابط ديسكورد',type:'text',def:''},{k:'t',label:'رابط تيليجرام',type:'text',def:''},{k:'x',label:'رابط تويتر/X',type:'text',def:''},{k:'y',label:'رابط يوتيوب',type:'text',def:''}]);
con('greet','🌅 تحية حسب الوقت','رسالة صباح/مساء الخير عند دخول العضو',[{k:'m',label:'نص الصباح',type:'text',def:'صباح الخير يا {name} ☀️'},{k:'a',label:'نص العصر',type:'text',def:'عصر سعيد يا {name} 🌤️'},{k:'n',label:'نص المساء',type:'text',def:'مساء الخير يا {name} 🌙'}]);
con('quote','💭 اقتباس اليوم','اقتباس مختلف كل يوم',[{k:'x',label:'الاقتباسات (سطر لكل اقتباس)',type:'area',def:'من جدّ وجد ومن زرع حصد.\nالقراءة غذاء العقل.\nاليوم أفضل من الأمس بقراءة فصل.'}]);
con('counter','🔢 عدّاد الموقع','عدد الأعمال والفصول والأعضاء في الأسفل');
con('onlinec','🟢 عدد المتصلين الآن','يظهر أسفل الصفحة للأعضاء');
con('tips','💡 نصيحة اليوم','نصيحة تظهر لكل عضو يومياً',[{k:'x',label:'النصائح (سطر لكل نصيحة)',type:'area',def:'اكسب نقاطاً من المهام اليومية.\nأضف أعمالك لقائمة المفضلة لتصلك تنبيهات الفصول.\nجرّب وضع القراءة الليلي من القارئ.'}]);
con('guest','👤 رسالة للزوار','شريط مستدير يظهر للزائر غير المسجل',[{k:'x',label:'النص',type:'text',def:'سجّل حسابك مجاناً لتقرأ وتعلّق وتجمع النقاط ✨'},{k:'c',label:'اللون',type:'color',def:'#8b5cf6'}]);
con('season','🎉 مناسبة موسمية','شريط مناسبة بين تاريخين',[{k:'s',label:'البداية (YYYY-MM-DD)',type:'text',def:''},{k:'e',label:'النهاية (YYYY-MM-DD)',type:'text',def:''},{k:'x',label:'النص',type:'text',def:'كل عام وأنتم بخير 🌙'},{k:'c',label:'اللون',type:'color',def:'#10b981'}]);
con('version','🏷️ رقم الإصدار','نص صغير أسفل الصفحة',[{k:'x',label:'النص',type:'text',def:'الإصدار 1.0'}]);
let lock=null,lastY=0,rkey='',restored='';
const inRd=()=>!!document.getElementById('rdv');
document.addEventListener('click',e=>{
if(B.on('pb_haptic')&&e.target.closest('button')&&navigator.vibrate)navigator.vibrate(N('pb_haptic','ms')||12);
if(B.on('pb_tap')&&e.target.closest('#rdv img')){const f=(N('pb_tap','f')||80)/100,h=innerHeight*f;scrollBy({top:e.clientY>innerHeight/2?h:-h,behavior:'smooth'})}
});
document.addEventListener('dblclick',e=>{if(B.on('pb_dbltop')&&e.target.closest('header'))scrollTo({top:0,behavior:'smooth'})});
document.addEventListener('keydown',e=>{
if(!B.on('pb_kbd')||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName))return;
if(e.key==='/'){e.preventDefault();const b=document.querySelector('[data-v="sr"]');if(b)b.click()}
if(e.key==='h'){const b=document.querySelector('#dr [data-v="home"]');if(b)b.click()}
});
addEventListener('scroll',()=>{
const y=scrollY;
if(inRd()){
if(B.on('pb_prog')){let p=document.getElementById('pkprog');if(!p){p=document.createElement('div');p.id='pkprog';document.body.appendChild(p)}const m=document.documentElement.scrollHeight-innerHeight;p.style.width=(m>0?Math.min(100,y/m*100):0)+'%'}
if(B.on('pb_hide'))document.body.classList.toggle('rdh',y>lastY&&y>120);
}else{const p=document.getElementById('pkprog');if(p)p.remove();document.body.classList.remove('rdh')}
lastY=y;
},{passive:true});
addEventListener('error',e=>{
const t=e.target;
if(!B.on('pb_imgfix')||!t||t.tagName!=='IMG'||t.dataset.rt)return;
t.dataset.rt='1';t.style.cssText+=';background:#222;min-height:90px;width:100%;cursor:pointer';t.alt='⚠️ تعذر تحميل الصورة، اضغط لإعادة المحاولة';
t.addEventListener('click',()=>{t.removeAttribute('data-rt');t.src=t.src.split('#')[0]+(t.src.includes('?')?'&':'?')+'r='+Date.now()});
},true);
let cnt=null;
async function counts(){
const c=ss('pk_cnt');if(c){try{const o=JSON.parse(c);if(Date.now()-o.t<6e5)return o}catch(e){}}
const o={t:Date.now()};
for(const k of ['manga','chapters','users']){try{o[k]=(await getCountFromServer(collection(db,k))).data().count}catch(e){o[k]='؟'}}
try{const u=await getDocs(collection(db,'users'));o.on=u.docs.filter(d=>{const x=d.data();return (x.seen||0)>Date.now()-3e5&&x.status!=='off'}).length}catch(e){o.on='؟'}
ss('pk_cnt',JSON.stringify(o));return o;
}
async function tick(){
buildCss();
const rd=inRd();
if(B.on('pb_wake')&&rd&&!lock&&navigator.wakeLock){try{lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null})}catch(e){}}
if((!B.on('pb_wake')||!rd)&&lock){try{lock.release()}catch(e){}lock=null}
if(B.on('pb_title')){const n=(document.querySelector('#bell .bn')||{}).textContent||'';document.title=(n?'('+n+') ':'')+'MANGA BARQ'}
if(B.on('pb_clock')){let c=document.getElementById('pkclock');const w=document.getElementById('who');if(!c&&w){c=document.createElement('span');c.id='pkclock';c.style.cssText='font-size:13px;color:var(--mut)';w.parentNode.insertBefore(c,w)}if(c)c.textContent=new Date().toLocaleTimeString('ar',{hour:'2-digit',minute:'2-digit'})}else{const c=document.getElementById('pkclock');if(c)c.remove()}
if(B.on('pb_sfocus')){const i=document.getElementById('sqi');if(i&&!i.dataset.f){i.dataset.f='1';i.focus()}}
if(B.on('pb_hidesec')){
const M=[['آخر التحديثات','l'],['الأكثر قراءة','m'],['الأعلى تقييماً','t']];
document.querySelectorAll('#app h2').forEach(h=>{M.forEach(([t,k])=>{if(h.textContent.includes(t)){const hide=!!B.get('pb_hidesec',k);h.style.display=hide?'none':'';const r=h.nextElementSibling;if(r&&r.classList.contains('hrow'))r.style.display=hide?'none':''}})});
}
if(B.on('pb_autodark')){const h=new Date().getHours(),a=N('pb_autodark','from'),b=N('pb_autodark','to'),n=a>b?(h>=a||h<b):(h>=a&&h<b);document.body.style.filter=n?'brightness(.85) sepia(.15)':''}
else if(document.body.style.filter&&!B.on('px_dim')&&!B.on('px_gray')&&!B.on('px_sepia')&&!B.on('px_contrast'))document.body.style.filter='';
if(B.on('pb_resume')&&rd){
const t=(document.querySelector('.rdtl h1')||{}).textContent,n=(document.querySelector('.rdn')||{}).textContent;
if(t&&n){rkey='pkpos_'+t+'|'+n;if(restored!==rkey){restored=rkey;const y=+ls(rkey);if(y>200)setTimeout(()=>scrollTo(0,y),700)}else ls(rkey,String(Math.round(scrollY)))}
}
const app=document.getElementById('app');
if(app){
const fo=app.querySelector('.foot');
let pf=document.getElementById('pkfoot');
if(fo){
let h='';
if(B.on('pc_footer'))h+=`<div style="white-space:pre-wrap">${esc(B.get('pc_footer','x'))}</div>`;
if(B.on('pc_social')){const L=[['d','💬 ديسكورد'],['t','✈️ تيليجرام'],['x','𝕏 تويتر'],['y','▶️ يوتيوب']].filter(([k])=>/^https:\/\//.test(B.get('pc_social',k)||''));if(L.length)h+=`<div class="sl">${L.map(([k,n])=>`<a href="${esc(B.get('pc_social',k))}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>`}
if(B.on('pc_counter')||B.on('pc_onlinec')){
if(!cnt)counts().then(o=>{cnt=o;tick()});
else{const o=cnt;if(B.on('pc_counter'))h+=`<div>📚 ${o.manga} عمل · 📖 ${o.chapters} فصل · 👥 ${o.users} عضو</div>`;if(B.on('pc_onlinec')&&au.currentUser)h+=`<div>🟢 متصل الآن: ${o.on}</div>`}
}
if(B.on('pc_version'))h+=`<div class="cap">${esc(B.get('pc_version','x'))}</div>`;
if(h){if(!pf){pf=document.createElement('div');pf.id='pkfoot'}if(pf.innerHTML!==h)pf.innerHTML=h;if(pf.nextSibling!==fo)fo.parentNode.insertBefore(pf,fo)}else if(pf)pf.remove();
}
const g=document.getElementById('pkguest');
if(B.on('pc_guest')&&!au.currentUser&&app.querySelector('.hero')){if(!g){const d=document.createElement('div');d.id='pkguest';d.className='pkb';d.style.background=B.get('pc_guest','c')||'#8b5cf6';d.textContent=B.get('pc_guest','x');app.insertBefore(d,app.firstChild)}}else if(g)g.remove();
const sn=document.getElementById('pkseason'),s=B.get('pc_season','s'),e=B.get('pc_season','e'),td=new Date().toISOString().slice(0,10);
if(B.on('pc_season')&&s&&e&&td>=s&&td<=e){if(!sn){const d=document.createElement('div');d.id='pkseason';d.className='pkb';d.style.background=B.get('pc_season','c')||'#10b981';d.textContent=B.get('pc_season','x');app.insertBefore(d,app.firstChild)}}else if(sn)sn.remove();
}
}
let once=false;
function intro(){
const me=B.me,u=au.currentUser;
if(B.on('pc_welcome')&&!ls('pk_welcome')&&!document.getElementById('pkpop'))setTimeout(()=>pop(B.get('pc_welcome','t'),B.get('pc_welcome','x'),B.get('pc_welcome','b'),'pk_welcome'),1500);
if(B.on('pc_rules')&&u&&!ls('pk_rules'))setTimeout(()=>pop('📜 قواعد الموقع',B.get('pc_rules','x'),B.get('pc_rules','b'),'pk_rules'),2500);
if(once||!u||!me)return;once=true;
const day=new Date().toISOString().slice(0,10);
if(B.on('pc_greet')&&ss('pk_gr')!==day){ss('pk_gr',day);const h=new Date().getHours(),k=h<12?'m':h<17?'a':'n';setTimeout(()=>toast(String(B.get('pc_greet',k)||'').replace('{name}',me.name||'')),1800)}
const dn=Math.floor(Date.now()/864e5);
const pick=t=>{const L=String(t||'').split('\n').map(x=>x.trim()).filter(Boolean);return L.length?L[dn%L.length]:''};
if(B.on('pc_quote')&&ls('pk_q')!==day){ls('pk_q',day);const q=pick(B.get('pc_quote','x'));if(q)setTimeout(()=>toast('💭 '+q),6500)}
if(B.on('pc_tips')&&ls('pk_t')!==day){ls('pk_t',day);const q=pick(B.get('pc_tips','x'));if(q)setTimeout(()=>toast('💡 '+q),13000)}
}
B.onChange(()=>{buildCss();tick();intro()});
new MutationObserver(()=>{clearTimeout(window.__pkt);window.__pkt=setTimeout(tick,250)}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
setInterval(tick,2500);
buildCss();tick();intro();
