const enc=new TextEncoder();
const INF=['mangabarq@gmail.com','6969wiwaia@gmail.com'];
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64us=s=>b64u(enc.encode(s));
let TOK={t:0,v:''};
async function token(env){
if(Date.now()<TOK.t)return TOK.v;
const sa=JSON.parse(env.FIREBASE_SA),now=Math.floor(Date.now()/1000);
const h=b64us(JSON.stringify({alg:'RS256',typ:'JWT'})),c=b64us(JSON.stringify({iss:sa.client_email,scope:'https://www.googleapis.com/auth/datastore',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600}));
const pem=sa.private_key.replace(/-----[^-]+-----/g,'').replace(/\s+/g,'');
const der=Uint8Array.from(atob(pem),ch=>ch.charCodeAt(0));
const key=await crypto.subtle.importKey('pkcs8',der,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,enc.encode(h+'.'+c));
const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion='+h+'.'+c+'.'+b64u(sig)});
const j=await r.json();if(!j.access_token)throw new Error('Firebase auth failed: '+JSON.stringify(j).slice(0,200));
TOK={v:j.access_token,t:Date.now()+3300e3};return j.access_token;
}
const toV=v=>v===null?{nullValue:null}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):typeof v==='string'?{stringValue:v}:Array.isArray(v)?{arrayValue:{values:v.map(toV)}}:v instanceof Date?{timestampValue:v.toISOString()}:{mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,toV(x)]))}};
const fromV=v=>'stringValue' in v?v.stringValue:'integerValue' in v?+v.integerValue:'doubleValue' in v?v.doubleValue:'booleanValue' in v?v.booleanValue:'timestampValue' in v?v.timestampValue:'nullValue' in v?null:'arrayValue' in v?(v.arrayValue.values||[]).map(fromV):'mapValue' in v?fromF(v.mapValue.fields||{}):null;
const fromF=f=>Object.fromEntries(Object.entries(f).map(([k,v])=>[k,fromV(v)]));
const docObj=d=>({id:d.name.split('/').pop(),...fromF(d.fields||{})});
const root=env=>'projects/'+(env.PROJECT_ID||'manga-barq')+'/databases/(default)/documents';
const api=env=>'https://firestore.googleapis.com/v1/'+root(env);
async function fs(env,method,url,body){
const r=await fetch(url,{method,headers:{Authorization:'Bearer '+await token(env),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
if(r.status===404)return null;
const j=await r.json();if(!r.ok)throw new Error('Firestore '+r.status+': '+JSON.stringify(j).slice(0,300));return j;
}
const getDoc=async(env,path)=>{const d=await fs(env,'GET',api(env)+'/'+path);return d&&d.name?docObj(d):null};
async function listAll(env,col){
let out=[],tk='';
for(let i=0;i<20;i++){const j=await fs(env,'GET',api(env)+'/'+col+'?pageSize=300'+(tk?'&pageToken='+tk:''));if(!j)break;(j.documents||[]).forEach(d=>out.push(docObj(d)));if(!j.nextPageToken)break;tk=j.nextPageToken}
return out;
}
async function queryD(env,col,lo,hi){
const f=(op,v)=>({fieldFilter:{field:{fieldPath:'d'},op,value:{integerValue:String(v)}}});
const j=await fs(env,'POST',api(env)+':runQuery',{structuredQuery:{from:[{collectionId:col}],where:{compositeFilter:{op:'AND',filters:[f('GREATER_THAN_OR_EQUAL',lo),f('LESS_THAN_OR_EQUAL',hi)]}}}});
return (j||[]).filter(x=>x.document).map(x=>docObj(x.document));
}
const full=(env,path)=>root(env)+'/'+path;
const commit=(env,writes)=>fs(env,'POST',api(env)+':commit',{writes});
const inc=(env,path,field,n)=>({transform:{document:full(env,path),fieldTransforms:[{fieldPath:field,increment:{integerValue:String(n)}}]}});
const setF=(env,path,fields,mask,create)=>({update:{name:full(env,path),fields:Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,toV(v)]))},updateMask:mask?{fieldPaths:mask}:undefined,currentDocument:create?{exists:false}:undefined});
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(15)),b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('');
const isInf=u=>u.infinite===true||(u.role==='owner'&&INF.includes(String(u.email||'').toLowerCase()));
async function weekly(env){
const day=Math.floor(Date.now()/864e5),wk=Math.floor((day-2)/7)-1,start=wk*7+2;
const c=(await getDoc(env,'config/site'))||{};
if(c.weekly&&c.weekly.wk===wk)return {skipped:true,wk};
const rows=await queryD(env,'reads',start,start+6),cnt={};
rows.forEach(r=>cnt[r.uid]=(cnt[r.uid]||0)+1);
const P=c.wprize||[500,300,150],top=[];
for(const [uid,n] of Object.entries(cnt).sort((a,b)=>b[1]-a[1])){
if(top.length>=3)break;
const u=await getDoc(env,'users/'+uid);
if(!u||isInf(u)||u.banned)continue;
top.push({uid,name:u.name||'مستخدم',n,prize:+P[top.length]||0});
}
const w=[];
top.forEach(t=>{if(t.prize)w.push(inc(env,'users/'+t.uid,'points',t.prize))});
w.push(setF(env,'config/site',{weekly:{wk,winners:top,time:Date.now()}},['weekly']));
if(top.length)w.push(setF(env,'hall/'+rid(),{title:'🌟 نجوم الأسبوع',text:top.map((t,i)=>(i+1)+') '+t.name+' — '+t.n+' فصل (+'+t.prize+' نقطة)').join('\n'),time:new Date(),by:'النظام'},null,true));
await commit(env,w);
return {paid:top.length,wk};
}
async function kofi(req,env){
const form=await req.formData(),d=JSON.parse(form.get('data')||'{}');
if(!env.KOFI_TOKEN||d.verification_token!==env.KOFI_TOKEN)return new Response('forbidden',{status:403});
const id=String(d.kofi_transaction_id||'').replace(/[^a-zA-Z0-9-]/g,'');
if(!id)return new Response('ok');
if(await getDoc(env,'payments/'+id))return new Response('ok');
const m=String(d.message||'').match(/user:\s*@?([a-z0-9_]{3,20})/i),amt=parseFloat(d.amount)||0,pts=Math.round(amt*1000);
let uid='';
if(m){const un=await getDoc(env,'usernames/'+m[1].toLowerCase());uid=un&&un.uid||''}
const w=[setF(env,'payments/'+id,{uid,amount:amt,pts,from:String(d.from_name||'').slice(0,40),type:String(d.type||''),status:uid?'credited':'nouser',time:new Date()},null,true)];
if(uid&&pts>0){w.push(inc(env,'users/'+uid,'points',pts));w.push(inc(env,'users/'+uid,'donated',pts))}
await commit(env,w);
return new Response('ok');
}
async function backup(env){
const cols=['manga','missions','ranks','hall','config','announce'];
if(env.BACKUP_CHAPTERS==='1')cols.push('chapters');
const out={t:new Date().toISOString(),data:{}};
for(const c of cols)out.data[c]=await listAll(env,c);
const key='bk:'+new Date().toISOString().slice(0,10);
await env.BK.put(key,JSON.stringify(out),{expirationTtl:864e3});
return key;
}
const J=(o,s,cors)=>new Response(JSON.stringify(o),{status:s||200,headers:{'Content-Type':'application/json',...(cors?{'Access-Control-Allow-Origin':'*'}:{})}});
const last=async(env,k,v)=>{try{await env.BK.put('last:'+k,JSON.stringify({t:Date.now(),v}))}catch(e){}};
export default {
async fetch(req,env){
const u=new URL(req.url),p=u.pathname;
try{
if(p==='/health'){
let w=null,b=null;try{w=JSON.parse(await env.BK.get('last:weekly'));b=JSON.parse(await env.BK.get('last:backup'))}catch(e){}
return J({ok:true,time:Date.now(),weekly:w,backup:b},200,true);
}
if(p==='/kofi'&&req.method==='POST')return await kofi(req,env);
const adm=u.searchParams.get('key')===env.ADMIN_KEY&&env.ADMIN_KEY;
if(p==='/weekly/run'&&adm){const r=await weekly(env);await last(env,'weekly',r);return J(r)}
if(p==='/backup/run'&&adm){const k=await backup(env);await last(env,'backup',k);return J({key:k})}
if(p==='/backup/list'&&adm){const l=await env.BK.list({prefix:'bk:'});return J(l.keys.map(k=>k.name))}
if(p==='/backup/get'&&adm){const v=await env.BK.get('bk:'+u.searchParams.get('date'));return v?new Response(v,{headers:{'Content-Type':'application/json','Content-Disposition':'attachment; filename=barq-backup.json'}}):J({error:'غير موجود'},404)}
return J({name:'barq-server',routes:['/health','/kofi','/weekly/run','/backup/run','/backup/list','/backup/get']});
}catch(e){return J({error:String(e.message||e)},500)}
},
async scheduled(ev,env,ctx){
if(ev.cron==='0 5 * * 6')ctx.waitUntil(weekly(env).then(r=>last(env,'weekly',r)).catch(e=>last(env,'weekly','ERR '+e.message)));
else ctx.waitUntil(backup(env).then(k=>last(env,'backup',k)).catch(e=>last(env,'backup','ERR '+e.message)));
}
};
