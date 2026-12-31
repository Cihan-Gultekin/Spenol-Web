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
const tabs=['Ana Sayfa','Alıştırma','Ayarlar']
function show(title,html,back){const inner=!!back||!tabs.includes(tab);$('main').innerHTML=(title==='¡Hola!'?'':`<h1>${title}</h1>`)+(inner?btn('‹ Geri',back||(()=>go('Ana Sayfa')),'o'):'')+html}
function go(t){if(t!==tab)$('main').scrollTop=0;tab=t;acts=[];const at=tabs.includes(t)?t:'Ana Sayfa';$('nav').innerHTML=tabs.map(x=>btn(x,()=>go(x),x===at?'on':'')).join('');pages[t]()}
const conj=k=>by[k]&&isVerb(by[k])?btn('Fiil çekimi',()=>conjugate(k),'o'):''
const card=(k,extra='')=>{const w=by[k];extra+=conj(k);return `<div class="box"><div class="g">${esc(k)}</div><div>${esc(w?w[1]:'')}</div><div class="m">${esc(w?w[2]:'')}</div>${extra}</div>`}
function quiz(list,mode){list=list.filter(k=>by[k]).slice(0,10);let i=0,right=0
 const next=()=>{acts=acts.slice(0,tabs.length);if(i>=list.length)return show('Bitti',`<div class="hero"><div class="big">${right} / ${list.length}</div>${btn('Tamam',()=>go(tab))}</div>`)
  const k=list[i],w=by[k],tr=mode==='tr',type=mode==='yaz';let done=false
  const answer=(ok,el)=>{if(done)return;done=true;record(k,ok);right+=ok;el.textContent+=ok?' ✓':' ✗';el.classList.remove('o');el.classList.add(ok?'ok':'no');if(!ok&&!type)document.querySelectorAll('.opts button').forEach((x,n)=>{if(opts[n]===w){x.classList.remove('o');x.classList.add('ok');x.textContent+=' ✓'}});$('#sonuc').innerHTML=`<p class="g">${esc(k)} = ${esc(w[1])}</p>`+btn('Devam',()=>{i++;next()},'wide')}
  const opts=mix([w,...mix(W.filter(x=>x[1]!==w[1])).slice(0,3)])
  show(`${i+1} / ${list.length}`,`<div class="bar"><i style="width:${i/list.length*100}%"></i></div><div class="hero"><div class="big">${esc(tr||type?w[1]:k)}</div></div>`+(type?`<input id="c" autocapitalize="off" autocorrect="off" placeholder="İspanyolcası…">`+btn('Kontrol et',e=>answer($('#c').value.trim().toLocaleLowerCase('es')===k.toLocaleLowerCase('es'),e)):`<div class="opts">${opts.map(o=>btn(esc(o[tr?0:1]),e=>answer(o===w,e),'o')).join('')}</div>`)+'<div id="sonuc"></div>')}
 if(!list.length)return show('Alıştırma','<p>Şu an sorulacak kelime yok.</p>'+btn('Geri',()=>go(tab)));next()}
function openCat(n){const [name,l]=DATA.c[n];show(esc(name),btn('Bu kelimelerle test yap',()=>quiz(mix(l),'es'))+`<div class="grid">${l.filter(k=>by[k]).map(k=>card(k)).join('')}</div>`)}
let cur=null,pc=0,gi=0
function fresh(){const L=learned();let c=W.filter(w=>!L.has(w[0])&&!S['shown_'+w[0]]);if(!c.length)c=W.filter(w=>!L.has(w[0])&&w[0]!==cur);if(!c.length)c=W
 const low=Math.min(...c.map(w=>w[5]));cur=mix(c.filter(w=>w[5]===low))[0][0];S['shown_'+cur]=true;save()}
let flash=null,open=false
function flashBox(){const L=learned();if(!L.has(flash)||!by[flash]){const l=[...L].filter(k=>by[k]&&k!==flash);flash=l.length?mix(l)[0]:[...L].find(k=>by[k])||null;open=false}
 const head='<div class="box" style="text-align:center"><b>Hızlı tekrar</b>';if(!flash)return head+'<p class="m">“Öğrendim” dediğin kelimeler burada kart olur.</p></div>'
 const w=by[flash],answer=ok=>{const k=flash;record(k,ok);if(!ok){const n=learned();n.delete(k);S.learned=[...n];S['due_'+k]=day();save()}const l=[...learned()].filter(x=>x!==k&&by[x]);flash=l.length?mix(l)[0]:null;open=false;go(tab)}
 return head+`<div class="big" style="font-size:44px">${esc(flash)}</div>`+(open?`<h2>${esc(w[1])}</h2><p class="m">${esc(w[2])}</p><p>${esc(w[3])}</p><p class="m">${esc(w[4])}</p><div class="row">${conj(flash)}${btn('Bilemedim',()=>answer(false),'o')}${btn('Bildim',()=>answer(true))}</div>`:btn('Anlamı göster',()=>{open=true;go(tab)},'o'))+'</div>'}
const pages={
'Ana Sayfa'(){const t=today();if(!t.length)return show('¡Hola!','<p>Bütün kelimeler gösterildi.</p>');if(!by[cur])cur=t[0];const k=cur,w=by[k],L5=learned()
 S.web_recent=[k,...(S.web_recent||[]).filter(x=>x!==k&&by[x])].slice(0,5);save()
 const done=t.filter(x=>learned().has(x)).length
 show('¡Hola!',`<div class="m">${esc(syncNote)}</div><div class="home"><div class="hero"><div class="big">${esc(k)}</div><div class="m">${esc(w[2])}</div><h2>${esc(w[1])}</h2><p>${esc(w[3])}</p><p class="m">${esc(w[4])}</p><div class="row">${btn(learned().has(k)?'Öğrenildi ✓':'Öğrendim',()=>{const L=learned();L.add(k);S.learned=[...L];delete S['due_'+k];save();go(tab)})}${btn('Sonraki kelime',()=>{fresh();go(tab)},'o')}${conj(k)}</div></div><aside><div class="box"><b>Bugünün kelimeleri</b><div class="num">${done} / ${t.length}</div><div class="bar"><i style="width:${done/t.length*100}%"></i></div></div><div class="box"><b>Tekrar zamanı</b><p class="m">${due().length} kelime bekliyor</p>${btn('Tekrara başla',()=>quiz(due(),'es'))}</div></aside></div><div class="home"><div class="box"><b>Son 5 kelime</b><table>${S.web_recent.map(x=>`<tr><td class="g">${isVerb(by[x])?btn(esc(x)+' ›',()=>conjugate(x),'o'):esc(x)}</td><td>${esc(by[x][1])}</td><td><span class="tag ${L5.has(x)?'done':''}">${L5.has(x)?'✓ Öğrenildi':'↻ Tekrar görülecek'}</span></td></tr>`).join('')}</table></div><div class="box"><b>Öğrenilen</b><div class="num">${L5.size}</div><div class="m">/ ${W.length} kelime</div><div class="bar"><i style="width:${L5.size/W.length*100}%"></i></div></div></div>${flashBox()}<div class="menu">${[`Öğrendiklerim`,`Kategoriler`,`Kalıplar`,`Fiil sözlüğü`,`İstatistik`].map(n=>btn(n,()=>go(n))).join('')}</div>`)},
'Alıştırma'(){const pool=()=>mix([...new Set([...due(),...today(),...learned()])])
 const mode=(t,d,f)=>btn(`${t}<small>${d}</small>`,f)
 show('Alıştırma',`<div class="hero banner"><div><div class="g">Akıllı tekrar</div><div class="m">Zamanı gelen ${due().length} kelime, en zayıf olan önce</div></div>${btn('Tekrara başla',()=>quiz(due(),'es'))}</div><div class="modes">${mode('İspanyolca → Türkçe','Kelimeyi gör, anlamını seç',()=>quiz(pool(),'es'))}${mode('Türkçe → İspanyolca','Anlamı gör, kelimeyi seç',()=>quiz(pool(),'tr'))}${mode('Yazarak cevapla','İspanyolcasını kendin yaz',()=>quiz(pool(),'yaz'))}${mode('Eşleştirme oyunu','5 kelimeyi anlamlarıyla eşleştir',match)}</div>`)},
'Kategoriler'(){show('Kategoriler',`<div class="grid">${DATA.c.map(([n,l],x)=>btn(esc(n),()=>openCat(x),'o')).join('')}</div>`)},
'Kalıplar'(){show('Kalıplar',`<div class="row" style="justify-content:flex-start">${DATA.p.map(([n],x)=>btn(esc(n),()=>{pc=x;go(tab)},x===pc?'':'o')).join('')}</div>`+DATA.p[pc][1].map(([a,b])=>`<div class="box"><div class="g">${esc(a)}</div>${esc(b)}</div>`).join(''))},
'Öğrendiklerim'(){const all=[...learned()].filter(k=>by[k]),G=['Hepsi','Fiiller','İsimler','Diğer']
 show(`Öğrendiklerim (${all.length})`,'<input id="q" placeholder="Kelime ara (İspanyolca veya Türkçe)" autocapitalize="off" autocorrect="off"><div class="row" id="gr" style="justify-content:flex-start"></div><div id="list" style="display:flex;flex-direction:column;gap:14px"></div>')
 const keep=acts.length,group=k=>isVerb(by[k])?1:/^(el|la|los|las) /.test(k)?2:3
 const fill=()=>{acts.length=keep;const q=plain($('#q').value.trim()),l=all.filter(k=>(!gi||group(k)===gi)&&(plain(k).includes(q)||plain(by[k][1]).includes(q)))
  $('#gr').innerHTML=G.map((n,x)=>btn(n,()=>{gi=x;fill()},x===gi?'':'o')).join('')
  $('#list').innerHTML=l.length?btn('Bu kelimelerle test yap',()=>quiz(mix(l),'es'))+`<div class="grid">${l.map(k=>card(k)).join('')}</div>`:'<p class="m">Eşleşen kelime yok.</p>'}
 $('#q').oninput=fill;fill()},
'İstatistik'(){const D=[...Array(7)].map((_,i)=>day()-6+i),max=Math.max(1,...D.map(d=>S['all_'+d]||0))
 show('İstatistik',`<div class="box g">${learned().size} öğrenilen kelime</div><div class="box"><b>Bu hafta</b><div style="display:flex;align-items:flex-end;gap:16px;height:280px">${D.map(d=>`<div style="flex:1;text-align:center"><small>${S['ok_'+d]||0}/${S['all_'+d]||0}</small><div style="height:${(S['all_'+d]||0)/max*210+4}px;border-radius:10px;background:#A6E3A1"></div><small class="m">${new Date(d*864e5).toLocaleDateString('tr-TR',{weekday:'short',timeZone:'UTC'})}</small></div>`).join('')}</div></div>`)},
'Ayarlar'(){const n=S.web_count||5,set=v=>{S.web_count=Math.max(1,Math.min(20,v));save();go(tab)}
 const a=read('spenolAuth')
 show('Ayarlar',`<div class="box">${a?`<p>${esc(a.email)}<br><span class="m">${esc(syncNote)}</span></p>${btn('Şimdi eşitle',async()=>{await sync();go(tab)})} ${btn('Çıkış yap',()=>{delete localStorage.spenolAuth;delete localStorage.spenolBase;go(tab)},'o')}`:`<p class="g">Senkronizasyon</p><input id="em" type="email" placeholder="E-posta" autocapitalize="off"> <input id="pw" type="password" placeholder="Şifre"> ${btn('Giriş yap',async()=>{try{await login($('#em').value.trim(),$('#pw').value)}catch(e){return alert('Giriş yapılamadı: '+e.message)}await sync();go(tab)})}`}</div><div class="box">Günlük kelime: ${btn('−',()=>set(n-1),'o')} <b>${n}</b> ${btn('+',()=>set(n+1),'o')}</div><div class="box">${btn('İlerlemeyi yedekle',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='spenol-yedek.json';a.click()})} ${btn('Yedekten geri yükle',()=>$('#f').click(),'o')}<input type="file" id="f" hidden></div>`)
 $('#f').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!j.learned&&!Object.keys(j).some(k=>k.startsWith('shown')))throw 0;S=j;delete localStorage.spenolBase;save();alert('Geri yüklendi');go(tab)}catch(x){alert('Bu dosya okunamadı')}}}}
document.onclick=e=>{const b=e.target.closest('[data-a]');if(b)acts[b.dataset.a](b)}
window.onload=()=>{go(tab);sync().then(()=>tab==='Ana Sayfa'&&go(tab))};window.ononline=()=>sync();document.onvisibilitychange=()=>{if(!document.hidden&&tab==='Ana Sayfa'&&document.querySelector('.home')){fresh();go(tab)}sync()};navigator.storage?.persist?.()
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js')
