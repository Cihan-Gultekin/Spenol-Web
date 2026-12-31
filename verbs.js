const ends=(s,e)=>e.split(' ').map(x=>s+x)
function forms(v,t){const V=DATA.v,has=(o)=>Object.hasOwn(o,v),st=v.slice(0,-2),e=v.slice(-2),ar=e==='ar'
 if(t===0)return has(V.IRREGULAR)?V.IRREGULAR[v]:ends(st,ar?'o as a amos an':e==='er'?'o es e emos en':'o es e imos en')
 if(t===2)return ends(has(V.FUTURE_STEM)?V.FUTURE_STEM[v][0]:v,'é ás á emos án')
 if(has(V.PAST))return V.PAST[v]
 if(has(V.PAST_STEM)){const f=ends(V.PAST_STEM[v][0],'e iste o imos ieron');if(v==='hacer')f[2]='hizo';return f}
 const f=ends(st,ar?'é aste ó amos aron':'í iste ió imos ieron')
 if(v.endsWith('llir')){f[2]=st+'ó';f[4]=st+'eron'}
 if(v.endsWith('car'))f[0]=st.slice(0,-1)+'qué';if(v.endsWith('gar'))f[0]=st+'ué';if(v.endsWith('zar'))f[0]=st.slice(0,-1)+'cé'
 return f}
const isVerb=w=>{const m=w[1].split(/[,(]/)[0].trim();return !w[0].includes(' ')&&/(ar|er|ir|ír)$/.test(w[0])&&/(mek|mak)$/.test(m)}
const plain=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i')
function conjugate(k,t=0){acts=acts.slice(0,tabs.length);const f=forms(k,t),who=['yo','tú','él / ella / usted','nosotros','ellos / ustedes']
 show(esc(k),`<div class="g">${esc(by[k][1])}</div><div class="row">${['Şimdiki','Geçmiş','Gelecek'].map((n,i)=>btn(n,()=>conjugate(k,i),i===t?'':'o')).join('')}</div><div class="grid">${f.map((x,i)=>`<div class="box"><div class="m">${who[i]}</div><div class="g">${esc(x)}</div></div>`).join('')}</div>`,()=>go(tab))}
let vf=0
pages['Fiil sözlüğü']=()=>{const all=W.filter(isVerb).sort((a,b)=>a[0].localeCompare(b[0],'es'))
 const F=['Hepsi','-ar','-er','-ir','Düzensiz','Öğrendiklerim']
 show('Fiil sözlüğü',`<div class="row" id="fl" style="justify-content:flex-start"></div>`+'<input id="q" placeholder="İspanyolca veya Türkçe ara" autocapitalize="off" autocorrect="off"><div id="r" class="grid"></div>')
 const fill=()=>{acts=acts.slice(0,tabs.length);const q=plain($('#q').value.trim()),L=learned(),ok=k=>!vf?true:vf<4?plain(k).endsWith(F[vf].slice(1)):vf===4?Object.hasOwn(DATA.v.IRREGULAR,k)||Object.hasOwn(DATA.v.PAST,k)||Object.hasOwn(DATA.v.PAST_STEM,k)||Object.hasOwn(DATA.v.FUTURE_STEM,k):L.has(k),f=all.filter(w=>ok(w[0])&&(plain(w[0]).includes(q)||plain(w[1]).includes(q)))
  $('#fl').innerHTML=F.map((n,x)=>btn(n,()=>{vf=x;fill()},x===vf?'':'o')).join('')
  $('#r').innerHTML=f.slice(0,60).map(w=>btn(`${esc(w[0])}<br><small>${esc(w[1])}</small>`,()=>conjugate(w[0]),'o')).join('')+(f.length>60?`<p class="m">${f.length} fiil, daraltmak için yaz</p>`:'')}
 $('#q').oninput=fill;fill()}
function match(){acts=acts.slice(0,tabs.length);const pool=[...new Set([...due(),...today(),...learned()])].filter(k=>by[k]),seen=new Set(),ws=[]
 for(const k of mix(pool)){if(ws.length<5&&!seen.has(by[k][1])){seen.add(by[k][1]);ws.push(k)}}
 let pick=null,left=ws.length;const missed=new Set()
 const tap=(k,side)=>el=>{if(el.disabled)return
  if(!pick||pick.side===side){pick?.el.classList.add('o');pick={k,side,el};el.classList.remove('o');return}
  if(pick.k===k){for(const b of [el,pick.el]){b.disabled=true;b.classList.add('o');b.style.opacity=.35}record(k,!missed.has(k));if(!--left)$('#son').innerHTML=btn('Yeniden oyna',match)}
  else{missed.add(k);missed.add(pick.k);pick.el.classList.add('o')}
  pick=null}
 const col=(side)=>mix(ws).map(k=>btn(esc(side?by[k][1]:k),tap(k,side),'o'))
 const a=col(0),b=col(1)
 show('Eşleştirme oyunu',`<div class="grid" style="grid-template-columns:1fr 1fr">${a.map((x,i)=>x+b[i]).join('')}</div><div id="son">${ws.length?'':'Henüz kelime yok.'}</div>`)}
