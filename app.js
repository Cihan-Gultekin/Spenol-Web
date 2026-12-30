const $=s=>document.querySelector(s),DAYS=[0,1,3,7,14,30],W=DATA.w,by=Object.fromEntries(W.map(w=>[w[0],w]))
let S={};try{S=JSON.parse(localStorage.spenol||'{}')}catch(e){}
const save=()=>{try{localStorage.spenol=JSON.stringify(S)}catch(e){alert('İlerleme kaydedilemedi')}clearTimeout(save.t);save.t=setTimeout(()=>sync(),5000)}
const day=(d=new Date)=>Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt()};`)
const learned=()=>new Set(S.learned||[])
const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
const due=()=>mix(W.map(w=>w[0]).filter(k=>(learned().has(k)||'lv_'+k in S)&&(S['next_'+k]||0)<=day())).sort((a,b)=>(S['lv_'+a]||0)-(S['lv_'+b]||0))
function today(){const n=S.web_count||5;if(S.web_day!==day()){S.web_day=day();S.web_words=[]}
 const L=learned();for(const w of W){if(S.web_words.length>=n)break;const k=w[0];if(!L.has(k)&&!S['shown_'+k]){S.web_words.push(k);S['shown_'+k]=true}}save();return S.web_words.filter(k=>by[k])}
function record(k,ok){const l=ok?Math.min(5,(S['lv_'+k]||0)+1):0,d=day();S['lv_'+k]=l;S['next_'+k]=d+DAYS[l];S['all_'+d]=(S['all_'+d]||0)+1;if(ok)S['ok_'+d]=(S['ok_'+d]||0)+1;save()}
const btn=(t,f,c='')=>{const i=acts.push(f)-1;return `<button class="${c}" data-a="${i}">${t}</button>`}
let acts=[],tab='Ana Sayfa',idx=0
const tabs=['Ana Sayfa','Alıştırma','Kategoriler','Kalıplar','Fiil sözlüğü','Öğrendiklerim','İstatistik','Ayarlar']
function show(title,html){$('main').innerHTML=`<h1>${title}</h1>`+html}
function go(t){tab=t;acts=[];$('nav').innerHTML='<b>Spenol</b>'+tabs.map(x=>btn(x,()=>go(x),x===t?'on':'')).join('');pages[t]()}
const card=(k,extra='')=>{const w=by[k];return `<div class="box"><div class="g">${esc(k)}</div><div>${esc(w?w[1]:'')}</div><div class="m">${esc(w?w[2]:'')}</div>${extra}</div>`}
function quiz(list,mode){list=list.filter(k=>by[k]).slice(0,10);let i=0,right=0
 const next=()=>{acts=acts.slice(0,tabs.length);if(i>=list.length)return show('Bitti',`<div class="hero"><div class="big">${right} / ${list.length}</div>${btn('Tamam',()=>go(tab))}</div>`)
  const k=list[i],w=by[k],tr=mode==='tr',type=mode==='yaz';let done=false
  const answer=(ok,el)=>{if(done)return;done=true;record(k,ok);right+=ok;el.textContent+=ok?' ✓':' ✗';$('#sonuc').innerHTML=`<p class="g">${esc(k)} = ${esc(w[1])}</p>`+btn('Devam',()=>{i++;next()})}
  const opts=mix([w,...mix(W.filter(x=>x[1]!==w[1])).slice(0,3)])
  show(`${i+1} / ${list.length}`,`<div class="hero"><div class="big">${esc(tr||type?w[1]:k)}</div></div>`+(type?`<input id="c" autocapitalize="off" autocorrect="off" placeholder="İspanyolcası…">`+btn('Kontrol et',e=>answer($('#c').value.trim().toLocaleLowerCase('es')===k.toLocaleLowerCase('es'),e)):`<div class="grid">${opts.map(o=>btn(esc(o[tr?0:1]),e=>answer(o===w,e),'o')).join('')}</div>`)+'<div id="sonuc"></div>')}
 if(!list.length)return show('Alıştırma','<p>Şu an sorulacak kelime yok.</p>'+btn('Geri',()=>go(tab)));next()}
const pages={
'Ana Sayfa'(){const t=today();if(!t.length)return show('¡Hola!','<p>Bütün kelimeler gösterildi.</p>');const k=t[idx%t.length],w=by[k]
 show('¡Hola!',`<div class="hero"><div class="big">${esc(k)}</div><div class="m">${esc(w[2])}</div><h2>${esc(w[1])}</h2><p>${esc(w[3])}</p><p class="m">${esc(w[4])}</p><div class="row">${btn(learned().has(k)?'Öğrenildi ✓':'Öğrendim',()=>{const L=learned();L.add(k);S.learned=[...L];delete S['due_'+k];save();go(tab)})}${btn('Sonraki kelime',()=>{idx++;go(tab)},'o')}</div></div><div class="box">Bugünün kelimesi ${idx%t.length+1} / ${t.length}</div><div class="box">${due().length} kelime tekrar bekliyor ${btn('Tekrara başla',()=>quiz(due(),'es'))}</div>`)},
'Alıştırma'(){const pool=()=>mix([...new Set([...due(),...today(),...learned()])])
 show('Alıştırma',`<div class="grid">${btn('Akıllı tekrar',()=>quiz(due(),'es'))}${btn('İspanyolca → Türkçe',()=>quiz(pool(),'es'),'o')}${btn('Türkçe → İspanyolca',()=>quiz(pool(),'tr'),'o')}${btn('Yazarak cevapla',()=>quiz(pool(),'yaz'),'o')}${btn('Eşleştirme oyunu',match,'o')}</div>`)},
'Kategoriler'(){show('Kategoriler',`<div class="grid">${DATA.c.map(([n,l])=>btn(esc(n),()=>show(esc(n),btn('Bu kelimelerle test yap',()=>quiz(mix(l),'es'))+`<div class="grid">${l.filter(k=>by[k]).map(k=>card(k)).join('')}</div>`),'o')).join('')}</div>`)},
'Kalıplar'(){show('Kalıplar',DATA.p.map(([n,l])=>`<h2>${esc(n)}</h2>`+l.map(([a,b])=>`<div class="box"><div class="g">${esc(a)}</div>${esc(b)}</div>`).join('')).join(''))},
'Öğrendiklerim'(){const l=[...learned()];show(`Öğrendiklerim (${l.length})`,btn('Bu kelimelerle test yap',()=>quiz(mix(l),'es'))+`<div class="grid">${l.map(k=>card(k)).join('')}</div>`)},
'İstatistik'(){let r='';for(let i=6;i>=0;i--){const d=day()-i;r+=`<div class="box">${new Date(d*864e5).toLocaleDateString('tr-TR',{weekday:'long',timeZone:'UTC'})}: ${S['ok_'+d]||0} doğru / ${S['all_'+d]||0} cevap</div>`}show('İstatistik',`<div class="box g">${learned().size} öğrenilen kelime</div>`+r)},
'Ayarlar'(){const n=S.web_count||5,set=v=>{S.web_count=Math.max(1,Math.min(20,v));save();go(tab)}
 const a=read('spenolAuth')
 show('Ayarlar',`<div class="box">${a?`<p>${esc(a.email)}<br><span class="m">${esc(syncNote)}</span></p>${btn('Şimdi eşitle',async()=>{await sync();go(tab)})} ${btn('Çıkış yap',()=>{delete localStorage.spenolAuth;delete localStorage.spenolBase;go(tab)},'o')}`:`<p class="g">Senkronizasyon</p><input id="em" type="email" placeholder="E-posta" autocapitalize="off"> <input id="pw" type="password" placeholder="Şifre"> ${btn('Giriş yap',async()=>{try{await login($('#em').value.trim(),$('#pw').value)}catch(e){return alert('Giriş yapılamadı: '+e.message)}await sync();go(tab)})}`}</div><div class="box">Günlük kelime: ${btn('−',()=>set(n-1),'o')} <b>${n}</b> ${btn('+',()=>set(n+1),'o')}</div><div class="box">${btn('İlerlemeyi yedekle',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='spenol-yedek.json';a.click()})} ${btn('Yedekten geri yükle',()=>$('#f').click(),'o')}<input type="file" id="f" hidden></div>`)
 $('#f').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!j.learned&&!Object.keys(j).some(k=>k.startsWith('shown')))throw 0;S=j;delete localStorage.spenolBase;save();alert('Geri yüklendi');go(tab)}catch(x){alert('Bu dosya okunamadı')}}}}
document.onclick=e=>{const b=e.target.closest('[data-a]');if(b)acts[b.dataset.a](b)}
window.onload=()=>{go(tab);sync().then(()=>tab==='Ana Sayfa'&&go(tab))};window.ononline=()=>sync();document.onvisibilitychange=()=>sync();navigator.storage?.persist?.()
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js')
