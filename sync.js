const KEY='AIzaSyAJeUiaPq6ecXeYlEYm2DPve7vdvYWSb2M',DB='https://spenol-4fab8-default-rtdb.europe-west1.firebasedatabase.app/'
const PROG=/^(learned$|lv_|next_|all_|ok_|shown_|due_)/
const read=k=>{try{return JSON.parse(localStorage[k]||'null')}catch(e){return null}}
const prog=o=>Object.fromEntries(Object.entries(o).filter(([k])=>PROG.test(k)))
function merge(b,l,r){const out={};for(const k of new Set(Object.keys({...b,...l,...r}))){let v
 if(k==='learned'){const B=new Set(b?.[k]),L=new Set(l[k]),s=new Set(r[k]);L.forEach(x=>B.has(x)||s.add(x));B.forEach(x=>L.has(x)||s.delete(x));v=[...s]}
 else if(/^(all_|ok_)/.test(k))v=b?(r[k]||0)+(l[k]||0)-(b[k]||0):Math.max(r[k]||0,l[k]||0)
 else v=b?(l[k]!==b[k]?l[k]:r[k]):(k in l?l[k]:r[k])
 if(v!==undefined)out[k]=v}return out}
async function post(url,body,type='application/json'){const r=await fetch(url+'?key='+KEY,{method:'POST',headers:{'Content-Type':type},body});const j=await r.json();if(!r.ok)throw Error(j.error?.message||r.status);return j}
async function login(email,password){const j=await post('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword',JSON.stringify({email,password,returnSecureToken:true}));localStorage.spenolAuth=JSON.stringify({token:j.refreshToken,email});delete localStorage.spenolBase}
let busy=false,syncNote=''
async function sync(){const a=read('spenolAuth');if(!a||busy)return;busy=true
 try{const t=await post('https://securetoken.googleapis.com/v1/token','grant_type=refresh_token&refresh_token='+encodeURIComponent(a.token),'application/x-www-form-urlencoded')
  const url=`${DB}users/${t.user_id}/state.json?auth=${t.id_token}`,g=await fetch(url,{cache:'no-store'});if(!g.ok)throw Error(g.status)
  const raw=await g.json(),remote=raw?JSON.parse(raw):{},base=raw?read('spenolBase'):null,sent=prog(S),m=merge(base,sent,remote)
  const p=await fetch(url,{method:'PUT',body:JSON.stringify(JSON.stringify(m))});if(!p.ok)throw Error(p.status)
  const now=merge(sent,prog(S),m);for(const k of Object.keys(S))if(PROG.test(k))delete S[k];Object.assign(S,now)
  localStorage.spenol=JSON.stringify(S);localStorage.spenolBase=JSON.stringify(m);syncNote='Eşitlendi '+new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})
 }catch(e){syncNote='Eşitlenemedi: '+e.message}finally{busy=false}}
