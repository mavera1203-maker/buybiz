// Oyun ve aktiviteler, gelişim basamakları, anılar, aylık özet, doğum günü sunumu, gardırop
'use strict';
// ---------- Oyun ve aktiviteler ----------
const Play={
  forAge(m){return ACTIVITIES.filter(a=>m>=a.min&&m<=a.max)},
  daily(d=today()){const m=ageMonths(App.child.birth,d);const l=this.forAge(m);if(!l.length)return null;const n=daysBetween('2024-01-01',d);return l[((n%l.length)+l.length)%l.length]},
  doneCount(id){return Store.all('act').filter(r=>r.aid===id).length},
  card(a,compact){const n=this.doneCount(a.id);return `<div class="card c-play" style="border:0"><div class="row"><span class="pill s" style="background:var(--card)">${esc(ACT_AREAS[a.a])}</span><span class="pill" style="background:var(--card)">${a.min}–${a.max} ay</span><span class="pill" style="background:var(--card)">${esc(a.dur)}</span></div>
    <h2 style="margin-top:8px">${esc(a.t)}</h2><p><b>Geliştirdiği beceri:</b> ${esc(a.skill)}</p>
    ${compact?`<details><summary style="cursor:pointer;font-weight:700;min-height:32px">Nasıl oynanır?</summary>`:''}<p><b>Malzemeler:</b> ${esc(a.mat)}</p><ol class="ol" style="margin:8px 0">${a.steps.map(s=>`<li>${esc(s.replace(/Kutay/g,App.child.name))}</li>`).join('')}</ol><p><b>Ebeveynin rolü:</b> ${esc(a.role)}</p>${a.safe&&a.safe!=='—'?`<p class="small"><b>Güvenlik:</b> ${esc(a.safe)}</p>`:''}${compact?'</details>':''}
    <div class="row" style="margin-top:10px"><button class="btn pri sm" data-act="actDone" data-id="${a.id}">${ic('check')} Tamamladık</button>${n?`<span class="small">${n} kez yapıldı</span>`:''}</div></div>`},
};
ACT.actDone=d=>{const a=ACTIVITIES.find(x=>x.id===d.id);openRec('act',null,{title:a.t,area:a.a,aid:a.id,at:nowDT(),dur:parseInt(a.dur)||null})};
App.views.play={title:'Oyun ve aktiviteler',render(arg){
  const m=ageMonths(App.child.birth);const area=ACT_AREAS[arg]?arg:'';const list=Play.forAge(m).filter(a=>!area||a.a===area);const d=Play.daily();
  const hist=Store.all('act').sort(by('at',-1));const loved={};for(const r of hist)if(r.rating==='Çok sevdi'||r.rating==='Sevdi')loved[r.title]=(loved[r.title]||0)+(r.rating==='Çok sevdi'?2:1);
  const wk=lastNDays(7);const per=Object.keys(ACT_AREAS_ALL).map(k=>[k,hist.filter(r=>r.area===k&&wk.includes(dOf(r.at))).length]);
  return `<h1>Oyun ve birlikte aktivite</h1><p class="muted">${esc(App.child.name)} (${esc(ageShort(App.child.birth))}) için yaşına uygun öneriler. Amaç birlikte kaliteli zaman.</p>
  <div class="hd"><h2>Bugünün önerisi</h2><button class="btn ghost sm" data-act="go" data-r="assistant-plan">${ic('sparkle')} Günlük plan</button></div>${d?Play.card(d):'<div class="empty">Bu yaş için öneri bulunamadı.</div>'}
  <div class="hd"><h2>Bu hafta</h2><button class="btn ghost sm" data-act="new" data-type="act">${ic('plus')} Aktivite kaydet</button></div><div class="card">${per.map(([k,n])=>`<div class="row" style="margin-bottom:6px"><span class="small" style="width:150px">${esc(ACT_AREAS_ALL[k])}</span><div class="bar sp"><i style="width:${Math.min(100,n/7*100)}%;background:var(--sand-i)"></i></div><span class="small muted" style="width:30px;text-align:right">${n}</span></div>`).join('')}
   ${Object.keys(loved).length?`<p class="small" style="margin-top:8px">En sevdikleri: <b>${esc(Object.entries(loved).sort((a,b)=>b[1]-a[1]).slice(0,4).map(e=>e[0]).join(', '))}</b></p>`:''}</div>
  <div class="hd"><h2>Aktivite kütüphanesi</h2></div><div class="tabs"><button class="chip ${!area?'on':''}" data-act="go" data-r="play">Tümü</button>${Object.entries(ACT_AREAS).map(([k,l])=>`<button class="chip ${area===k?'on':''}" data-act="go" data-r="play-${k}">${esc(l)}</button>`).join('')}</div>
  <div style="margin-top:10px;display:grid;gap:12px">${list.map(a=>Play.card(a,true)).join('')||'<div class="empty">Bu alanda yaşa uygun aktivite yok.</div>'}</div>
  <div class="hd"><h2>Tamamlanan aktiviteler</h2></div><div class="card">${listHtml(hist.slice(0,20),{date:true,empty:'Henüz kayıt yok.'})}</div>`}};

// ---------- Gelişim basamakları ----------
App.views.milestones={title:'Gelişim basamakları',render(arg){
  const c=App.child;const m=ageMonths(c.birth);const area=MS_AREAS[arg]?arg:'';const got=Store.all('ms');const gotK=new Set(got.map(r=>r.mk).filter(Boolean));
  const ages=uniq(MILESTONES.map(x=>x.m));const upto=ages.filter(a=>a<=m);const showAges=[...upto,ages.find(a=>a>m)].filter(a=>a!=null);
  const words=Store.all('word').sort(by('date',-1));
  let h=`<h1>Gelişim basamakları</h1><p class="muted">${esc(c.name)} ${esc(ageShort(c.birth))}. Her kazanımı ilk gözlemlediğiniz tarihle kaydedin.</p>
  <div class="row" style="margin-top:10px"><button class="btn pri" data-act="new" data-type="ms">${ic('plus')} Kazanım ekle</button><button class="btn" data-act="new" data-type="obs">${ic('eye')} Gözlem</button><button class="btn" data-act="new" data-type="word">${ic('word')} Yeni kelime</button></div>
  <div class="g3" style="margin-top:12px">${Object.entries(MS_AREAS).map(([k,l])=>`<button class="card stat" style="margin:0;text-align:left" data-act="go" data-r="milestones-${k}"><small>${esc(l)}</small><b>${got.filter(r=>r.area===k).length}</b><small>kazanım</small></button>`).join('')}<div class="card stat" style="margin:0"><small>Kelime dağarcığı</small><b>${words.length}</b><small>kelime</small></div></div>
  <div class="tabs" style="margin-top:14px"><button class="chip ${!area?'on':''}" data-act="go" data-r="milestones">Tüm alanlar</button>${Object.entries(MS_AREAS).map(([k,l])=>`<button class="chip ${area===k?'on':''}" data-act="go" data-r="milestones-${k}">${esc(l)}</button>`).join('')}</div>`;
  for(const a of [...showAges].reverse()){const l=MILESTONES.filter(x=>x.m===a&&(!area||x.area===area));if(!l.length)continue;const open=l.filter(x=>!gotK.has(x.k)).length;
    h+=`<div class="hd"><h2>${a<24?a+'. ay':a/12+' yaş'}</h2><span class="pill ${open?'':'g'}">${l.length-open}/${l.length}</span></div><div class="card"><div class="list">${l.map(x=>{const r=got.find(g=>g.mk===x.k);return `<button class="it" ${r?`data-act="open" data-type="ms" data-id="${esc(r.id)}"`:`data-act="new" data-type="ms" data-pre='${esc(JSON.stringify({title:x.title,area:x.area,mk:x.k,date:today()}))}'`}><span class="task ${r?'done':''}" style="background:none;padding:0;min-height:0;width:auto"><span class="ck">${r?ic('check'):''}</span></span><span class="tx"><b style="font-weight:${r?700:600}">${esc(x.title)}</b><small>${esc(MS_AREAS[x.area])}${r?' · '+esc(fD(r.date)):''}</small></span></button>`}).join('')}</div>
    ${open&&m>=a+3?`<p class="small muted" style="margin-top:8px">${esc(MS_DOCTOR)}</p>`:''}</div>`}
  const custom=got.filter(r=>!r.mk&&(!area||r.area===area)).sort(by('date',-1));
  h+=`<div class="hd"><h2>Kendi eklediğiniz kazanımlar</h2></div><div class="card">${listHtml(custom,{empty:'İlk kelime, ilk kendi başına yemek gibi kazanımları ekleyin.'})}</div>
  <div class="hd"><h2>Kelime dağarcığı</h2><button class="btn ghost sm" data-act="new" data-type="word">${ic('plus')} Kelime</button></div><div class="card">${words.length?`<div class="chips">${words.map(w=>`<button class="chip" data-act="open" data-type="word" data-id="${esc(w.id)}">${esc(w.word)}</button>`).join('')}</div>${words.length>2?Charts.set('words',{h:160,yMin:0,series:[{color:'var(--sand-i)',pts:[...words].reverse().map((w,i)=>({x:ageMonths(c.birth,w.date),y:i+1,t:`${w.word} · ${fD(w.date)}`}))}],xFmt:v=>fN(v,0)+' ay'}):''}`:'<div class="empty">İlk kelimesini kaydedin; kelime sayısı zamanla bir grafiğe dönüşür.</div>'}</div>
  <div class="hd"><h2>Günlük gözlemler</h2></div><div class="card">${listHtml(Store.all('obs').filter(r=>!area||r.area===area).sort(by('at',-1)).slice(0,10),{date:true,empty:'Henüz gözlem yok.'})}</div>
  <p class="note" style="margin-top:12px">${esc(MS_SOURCE)} ${esc(MS_DOCTOR)}</p>`;
  return h}};

// ---------- Anılar ----------
const Timeline={
  items(){const c=App.child;const n=c.name;const o=[];
    for(const r of Store.all('memory'))o.push({d:r.date,t:r.title,s:r.cat,r,ph:(r.photos||[])[0]});
    for(const r of Store.all('ms'))o.push({d:r.date,t:`${gen(n)} “${r.title.toLocaleLowerCase('tr-TR')}” becerisini ilk kez gösterdiği gün`,s:MS_AREAS[r.area],r,ph:(r.photos||[])[0]});
    const w=Store.all('word').sort(by('date'));if(w[0])o.push({d:w[0].date,t:`${gen(n)} ilk kelimesini söylediği gün: “${w[0].word}”`,s:'Dil gelişimi',r:w[0]});
    for(const k of [10,25,50,100])if(w[k-1])o.push({d:w[k-1].date,t:`${n} ${k}. kelimesini söyledi: “${w[k-1].word}”`,s:'Kelime dağarcığı',r:w[k-1]});
    const b=pd(c.birth);o.push({d:c.birth,t:`${n} dünyaya geldi`,s:[c.bw&&c.bw+' kg',c.bh&&c.bh+' cm'].filter(Boolean).join(' · '),ph:(c.photos||[])[0]});
    for(let y=1;;y++){const d=ymd(new Date(b.getFullYear()+y,b.getMonth(),b.getDate()));if(d>today())break;o.push({d,t:`${gen(n)} ${ordTR(y)} yaş günü`,s:'Doğum günü',bday:y})}
    const ill=Store.all('illness');const firstV=Store.all('visit').sort(by('date'))[0];if(firstV)o.push({d:dOf(firstV.date),t:'İlk doktor kontrolü kaydı',s:firstV.reason,r:firstV});
    return o.sort((a,b)=>b.d.localeCompare(a.d))},
};
App.views.memories={title:'Anılar',render(arg){
  arg=arg||'';const tab=arg.split('-')[0],x=arg.slice(tab.length+1);
  let h=`<div class="row"><h1 class="sp">Anılar</h1><button class="btn pri sm" data-act="new" data-type="memory">${ic('plus')} Anı</button></div><div style="margin:12px 0">${seg('memories',tab||'',[['','Albüm'],['timeline','Zaman çizelgesi'],['month','Aylık özet'],['birthday','Doğum günü sunumu']])}</div>`;
  if(tab==='timeline')return h+this.timeline();if(tab==='month')return h+Month.view(x);if(tab==='birthday')return h+Bday.view();
  const cat=MEM_CATS[+x]&&x!==''?MEM_CATS[+x]:'';const all=Store.all('memory').filter(m=>!cat||m.cat===cat).sort(by('date',-1));const favs=Store.all('memory').filter(m=>m.fav).sort(by('date',-1));
  h+=`<div class="tabs"><button class="chip ${!cat?'on':''}" data-act="go" data-r="memories">Tümü</button>${MEM_CATS.filter(c=>Store.all('memory').some(m=>m.cat===c)).map(c=>`<button class="chip ${cat===c?'on':''}" data-act="go" data-r="memories--${MEM_CATS.indexOf(c)}">${esc(c)}</button>`).join('')}</div>`;
  if(favs.length&&!cat)h+=`<div class="hd"><h2>Öne çıkanlar</h2></div><div class="slides">${favs.map(m=>`<div>${memCard(m).replace('class="mem','style="width:100%;aspect-ratio:16/10" class="mem')}</div>`).join('')}</div>`;
  const byY={};for(const m of all)(byY[m.date.slice(0,4)]??=[]).push(m);
  h+=Object.keys(byY).length?Object.entries(byY).sort((a,b)=>b[0]-a[0]).map(([y,l])=>`<div class="hd"><h2>${y}</h2><span class="pill">${l.length} anı</span></div><div class="mgrid">${l.map(memCard).join('')}</div>`).join(''):`<div class="empty" style="margin-top:12px">Henüz anı yok. İlk gülümseme, ilk adım, ilk kelime… Fotoğrafları ve notlarıyla burada saklayın.</div>`;
  return h},
  timeline(){const it=Timeline.items();const c=App.child;let y='',h='<div class="tl">';
    for(const e of it){const ag=diffYMD(c.birth,e.d);const yl=e.d<c.birth?'':ag.y?`${ag.y} yaş`:'İlk yıl';if(yl!==y){y=yl;h+=`<div class="yr">${esc(yl)}</div>`}
      h+=`<div class="ti"><button class="card" style="width:100%;text-align:left;margin:0;display:flex;gap:12px;align-items:center" ${e.r?`data-act="open" data-type="${e.r.type}" data-id="${esc(e.r.id)}"`:e.bday?`data-act="go" data-r="memories-birthday"`:''}>${e.ph&&e.ph.k!=='v'?`<img src="${esc(Media.url(e.ph))}" style="width:64px;height:64px;border-radius:14px;object-fit:cover" alt="">`:''}<span class="sp"><small class="muted">${esc(fD(e.d))} · ${esc(ageShort(c.birth,e.d)||'')}</small><b style="display:block">${esc(e.t)}</b>${e.s?`<small class="muted">${esc(e.s)}</small>`:''}</span></button></div>`}
    return h+'</div>'}};

// ---------- Aylık gelişim özeti ----------
const Month={
  build(mk){const c=App.child;const inM=d=>monthKey(d)===mk;const pm=monthKey(addDays(mk+'-01',-1));const inP=d=>monthKey(d)===pm;
    const ms=Store.all('ms').filter(r=>inM(r.date));const words=Store.all('word').filter(r=>inM(r.date));const obs=Store.all('obs').filter(r=>inM(r.at));
    const acts=Store.all('act').filter(r=>inM(r.at));const ac={};for(const a of acts)ac[a.title]=(ac[a.title]||0)+(a.rating==='Çok sevdi'?3:a.rating==='Sevdi'?2:1);
    const meals=Store.all('meal').filter(r=>inM(r.at)),pmeals=Store.all('meal').filter(r=>inP(r.at));
    const fu=uniq(meals.flatMap(m=>m.foods||[])),pfu=uniq(pmeals.flatMap(m=>m.foods||[]));const newF=uniq(meals.flatMap(m=>m.newFoods||[]));const firstSeen=fu.filter(f=>!Store.all('meal').some(m=>monthKey(m.at)<mk&&(m.foods||[]).includes(f)));
    const daysIn=d=>{const out=[];for(let x=d+'-01';monthKey(x)===d&&x<=today();x=addDays(x,1))out.push(x);return out};
    const sl=Sleep.stats(daysIn(mk)),psl=Sleep.stats(daysIn(pm));
    const mems=Store.all('memory').filter(r=>inM(r.date));const best=mems.find(m=>m.fav)||mems.find(m=>(m.photos||[]).length)||mems[0]||null;
    const meas=Store.all('measure').filter(r=>inM(r.at)).sort(by('at'));const prevMeas=Store.all('measure').filter(r=>monthKey(r.at)<mk).sort(by('at',-1))[0];
    return{mk,c,ms,words,obs,acts,ac:Object.entries(ac).sort((a,b)=>b[1]-a[1]),meals,fu,pfu,newF:uniq([...newF,...firstSeen]),sl,psl,mems,best,meas,prevMeas,ill:Store.all('illness').filter(r=>inM(r.start)),care:Store.all('care').filter(r=>inM(r.at)).length}},
  html(s){const n=s.c.name;const lm=s.meas.at(-1);const grow=lm&&s.prevMeas?['height','weight'].filter(k=>lm[k]!=null&&s.prevMeas[k]!=null).map(k=>`${k==='height'?'Boy':'Kilo'} ${fN(lm[k]-s.prevMeas[k],k==='weight'?2:1)} ${k==='height'?'cm':'kg'} arttı`).join(', '):'';
    const Q=[
    ['Bu ay neler öğrendi?',[s.ms.length?`${s.ms.length} yeni kazanım kaydedildi.`:'',s.words.length?`${s.words.length} yeni kelime: ${s.words.map(w=>'“'+w.word+'”').join(', ')}.`:'',s.obs.length?`${s.obs.length} gelişim gözlemi not edildi.`:''].filter(Boolean).join(' ')||'Bu ay için kazanım veya gözlem kaydı yok.'],
    ['Hangi yeni becerileri kazandı?',s.ms.length?s.ms.map(m=>`${m.title} (${MS_AREAS[m.area]||''}, ${fDs(m.date)})`).join('; '):'Kayıtlı yeni beceri yok.'],
    ['En sevdiği oyunlar nelerdi?',s.ac.length?s.ac.slice(0,4).map(e=>e[0]).join(', ')+`. Toplam ${s.acts.length} aktivite yapıldı.`:'Aktivite kaydı yok.'],
    ['Beslenmesinde neler değişti?',s.meals.length?`${s.meals.length} öğün, ${s.fu.length} farklı yiyecek kaydedildi${s.pfu.length?` (geçen ay ${s.pfu.length})`:''}.${s.newF.length?` İlk kez denenenler: ${s.newF.slice(0,8).join(', ')}.`:''}`:'Beslenme kaydı yok.'],
    ['Uyku düzeni nasıldı?',s.sl.n?`Günde ortalama ${fDur(s.sl.avg)} uyudu (gece ${fDur(s.sl.avgN)}, gündüz ${fDur(s.sl.avgD)}).${s.sl.bed?` Ortalama yatış ${s.sl.bed}.`:''}${s.psl.avg?` Geçen aya göre ${s.sl.avg>=s.psl.avg?'+':'-'}${fDur(Math.abs(s.sl.avg-s.psl.avg))}.`:''}`:'Uyku kaydı yok.'],
    ['Bu ayın en güzel anısı neydi?',s.best?`${s.best.title} (${fD(s.best.date)})`:'Bu ay anı eklenmedi.']];
    return `<div class="card" id="monthCard"><h2>${esc(gen(n))} ${esc(fMonth(s.mk))} özeti</h2><p class="small muted">${esc(ageShort(s.c.birth,s.mk+'-28'))}${grow?' · '+esc(grow):''}${s.ill.length?` · ${s.ill.length} hastalık dönemi`:''}</p>
      ${s.best&&(s.best.photos||[])[0]?`<div style="margin:10px 0;border-radius:16px;overflow:hidden;max-height:280px">${Media.html(s.best.photos[0])}</div>`:''}
      ${Q.map(([q,a])=>`<div style="margin-top:12px"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}<div id="monthAi"></div></div>`},
  view(mk){mk=/^\d{4}-\d{2}$/.test(mk||'')?mk:monthKey(today());const c=App.child;const months=[];for(let k=monthKey(today());k>=monthKey(c.birth);k=monthKey(addDays(k+'-01',-1)))months.push(k);
    return `<div class="row"><select class="inp" style="flex:1" id="monthSel" aria-label="Ay seçin">${months.map(k=>`<option value="${k}" ${k===mk?'selected':''}>${esc(fMonth(k))}</option>`).join('')}</select><button class="btn" data-act="monthAi" data-mk="${mk}">${ic('sparkle')} Mektup yaz</button></div><div style="margin-top:12px">${this.html(this.build(mk))}</div>
    <p class="small muted" style="margin-top:8px">Özet, o ay girilen kayıtlardan otomatik hazırlanır. Ay sonunda ana ekranda hatırlatılır.</p>`}};
ACT.monthAi=async d=>{const box=$('#monthAi');const s=Month.build(d.mk);const txt=$('#monthCard')?.innerText||'';box.innerHTML='<p class="muted">Yazılıyor…</p>';
  const r=await Ai.ask([{role:'user',content:`Aşağıdaki aylık gelişim özetinden, ebeveynin ağzından ${s.c.name}'a hitap eden, sıcak, 120-180 kelimelik Türkçe bir mektup yaz. Abartma, tıbbi yorum yapma, kıyaslama yapma, yalnızca verilen bilgileri kullan.\n\n${txt}`}],{onText:t=>{box.innerHTML=`<div class="note" style="margin-top:12px;white-space:pre-wrap">${esc(t)}</div>`}});
  if(r==null)box.innerHTML='<p class="small muted">Asistan bu görünümde kullanılamıyor.</p>'};

// ---------- Doğum günü anı sunumu ----------
const Bday={view(){const c=App.child;const b=pd(c.birth);const age=diffYMD(c.birth,today()).y;const slides=[];
  const near=(d)=>{const ms=Store.all('measure');let best=null;for(const r of ms){const g=Math.abs(daysBetween(r.at,d));if(g<=60&&(!best||g<best.g))best={...r,g}}return best};
  const meas0={height:c.bh,weight:c.bw};
  for(let y=0;y<=age;y++){const from=ymd(new Date(b.getFullYear()+y,b.getMonth(),b.getDate()));const to=ymd(new Date(b.getFullYear()+y+1,b.getMonth(),b.getDate()));const inR=d=>d>=from&&d<to&&d<=today();
    const mems=Store.all('memory').filter(m=>inR(m.date));const phs=mems.flatMap(m=>(m.photos||[]).filter(p=>p.k!=='v')).slice(0,6);
    const ms=Store.all('ms').filter(m=>inR(m.date));const words=Store.all('word').filter(w=>inR(w.date));const acts={};for(const a of Store.all('act').filter(a=>inR(dOf(a.at))))acts[a.title]=(acts[a.title]||0)+1;
    const m=y===0?(near(c.birth)||meas0):near(from);
    slides.push(`<div><div class="card c-play" style="border:0;min-height:360px"><small>${y===0?esc(fD(c.birth)):esc(fD(from))}</small><h1>${y===0?'Merhaba dünya!':`${ordTR(y).replace(/^./,x=>x.toLocaleUpperCase('tr-TR'))} yaş`}</h1>
      <p>${y===age?`${esc(c.name)} şu an ${esc(ageShort(c.birth))}.`:`${y}–${y+1} yaş arası`}</p>
      ${m&&(m.height||m.weight)?`<p><b>${y===0?'Doğduğunda':'Yaş gününde'}:</b> ${[m.height&&fN(m.height)+' cm',m.weight&&fN(m.weight,2)+' kg'].filter(Boolean).join(' · ')}</p>`:''}
      ${phs.length?`<div class="ph-grid" style="margin:10px 0">${phs.map(p=>`<img src="${esc(Media.url(p))}" alt="">`).join('')}</div>`:''}
      ${ms.length?`<p><b>${ms.length} yeni beceri:</b> ${esc(ms.slice(0,5).map(x=>x.title).join(', '))}${ms.length>5?'…':''}</p>`:''}
      ${words.length?`<p><b>${words.length} yeni kelime</b>${words[0]?': '+esc(words.slice(0,6).map(w=>w.word).join(', ')):''}</p>`:''}
      ${Object.keys(acts).length?`<p><b>En çok oynadığı:</b> ${esc(Object.entries(acts).sort((a,b)=>b[1]-a[1]).slice(0,3).map(e=>e[0]).join(', '))}</p>`:''}
      ${mems.length?`<p class="small">${mems.length} anı · ${esc(mems.slice(0,3).map(x=>x.title).join(', '))}</p>`:''}</div></div>`)}
  const rows=[];for(let y=0;y<=age;y++){const d=ymd(new Date(b.getFullYear()+y,b.getMonth(),b.getDate()));const m=y===0?(near(c.birth)||meas0):near(d);rows.push(`<tr><td>${y===0?'Doğum':y+'. yaş günü'}</td><td>${m?.height?fN(m.height)+' cm':'—'}</td><td>${m?.weight?fN(m.weight,2)+' kg':'—'}</td><td>${Store.all('ms').filter(x=>x.date<d).length}</td><td>${Store.all('word').filter(x=>x.date<d).length}</td></tr>`)}
  return `<p class="muted">Her yaşın fotoğrafları, ölçümleri ve kazanımları yan yana. Kaydırarak gezin.</p>
  <div class="row" style="margin:10px 0"><button class="btn sm" data-act="slide" data-d="-1" aria-label="Önceki">${ic('back')}</button><span class="sp"></span><button class="btn sm" data-act="slide" data-d="1" aria-label="Sonraki" style="transform:scaleX(-1)">${ic('back')}</button></div>
  <div class="slides" id="bslides" tabindex="0">${slides.join('')}</div>
  <div class="hd"><h2>Yıllar içinde</h2></div><div class="card scroll"><table><thead><tr><th>Zaman</th><th>Boy</th><th>Kilo</th><th>Kazanım</th><th>Kelime</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`}};
ACT.slide=d=>{const s=$('#bslides');if(s)s.scrollBy({left:+d.d*s.clientWidth,behavior:'smooth'})};
addEventListener('keydown',e=>{const s=$('#bslides');if(!s||Sheet.stack.length||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))return;if(e.key==='ArrowRight')s.scrollBy({left:s.clientWidth,behavior:'smooth'});if(e.key==='ArrowLeft')s.scrollBy({left:-s.clientWidth,behavior:'smooth'})});

// ---------- Gardırop ----------
const Wardrobe={
  season(){const m=new Date().getMonth()+1;return m>=3&&m<=8?'İlkbahar/Yaz':'Sonbahar/Kış'},
  nextSeason(){return this.season()==='İlkbahar/Yaz'?'Sonbahar/Kış':'İlkbahar/Yaz'},
  sizeWarn(){const h=Calc.lastMeasure('height')?.height;if(!h)return[];return Store.all('cloth').filter(r=>r.status==='Kullanımda'||r.status==='Yeni/etiketli').map(r=>{const ns=String(r.size||'').match(/\d{2,3}/g)?.map(Number).filter(n=>n>=44&&n<=176);if(!ns?.length)return null;const mx=Math.max(...ns);return h>=mx-2?{r,mx,h}:null}).filter(Boolean)},
  essentials:{'Sonbahar/Kış':['Mont ve kaban','Bot','Pijama','Pantolon','Çorap','İç giyim'],'İlkbahar/Yaz':['Tişört','Şort','Ayakkabı','Pijama','Çorap','İç giyim']},
};
App.views.wardrobe={title:'Gardırop',render(arg){
  arg=arg||'';const tab=arg.split('-')[0],x=arg.slice(tab.length+1);
  let h=`<div class="row"><h1 class="sp">Gardırop</h1><button class="btn pri sm" data-act="new" data-type="cloth">${ic('plus')} Kıyafet</button></div><div style="margin:12px 0">${seg('wardrobe',tab||'',[['','Dolap'],['needs','İhtiyaç listesi'],['spend','Harcamalar']])}</div>`;
  if(tab==='needs'){const s=Wardrobe.nextSeason(),cur=Wardrobe.season();const usable=Store.all('cloth').filter(r=>['Kullanımda','Yeni/etiketli','Depoda'].includes(r.status));
    const miss=[cur,s].map(se=>[se,Wardrobe.essentials[se].filter(cat=>!usable.some(r=>r.cat===cat&&(r.season===se||r.season==='Tüm yıl'||!r.season)))]);
    return h+`${miss.map(([se,l])=>`<div class="card"><h3>${esc(se)} ${se===cur?'(şimdiki mevsim)':'(yaklaşan mevsim)'}</h3>${l.length?`<p class="small muted">Dolapta bu mevsim için kullanılabilir ürün görünmeyen kategoriler:</p><div class="chips" style="margin-top:6px">${l.map(cat=>`<button class="chip" data-act="new" data-type="shop" data-pre='${esc(JSON.stringify({kind:'Giyim',cat,season:se,text:cat}))}'>+ ${esc(cat)}</button>`).join('')}</div>`:'<p class="small muted">Temel kategoriler dolapta mevcut görünüyor.</p>'}</div>`).join('')}<div class="hd"><h2>Alınacaklar</h2></div>${Shop.html('Giyim')}`}
  if(tab==='spend'){const cl=Store.all('cloth').filter(r=>r.price&&r.buy);const sh=Store.all('shop').filter(r=>r.kind==='Giyim'&&r.done&&r.price&&r.doneAt);const months=[];for(let i=11;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);months.push(ymd(d).slice(0,7))}
    const per=months.map(k=>sum(cl.filter(r=>monthKey(r.buy)===k).map(r=>r.price))+sum(sh.filter(r=>monthKey(r.doneAt)===k).map(r=>r.price)));const y=String(new Date().getFullYear());const yt=sum(cl.filter(r=>r.buy.startsWith(y)).map(r=>r.price))+sum(sh.filter(r=>r.doneAt.startsWith(y)).map(r=>r.price));
    const byCat={};for(const r of cl)byCat[r.cat]=(byCat[r.cat]||0)+r.price;
    return h+`<div class="g2"><div class="card stat" style="margin:0"><small>${y} toplam</small><b>${fN(yt,0)} ₺</b></div><div class="card stat" style="margin:0"><small>Son 12 ay</small><b>${fN(sum(per),0)} ₺</b></div></div>
    <div class="hd"><h2>Aylık harcama</h2></div><div class="card">${Charts.set('spend',{kind:'bar',h:180,yFmt:v=>fN(v,0)+'₺',bars:months.map((k,i)=>({label:TRM[+k.slice(5)-1].slice(0,3),v:[{v:per[i],c:'var(--beige-i)'}]}))})}</div>
    <div class="hd"><h2>Kategoriye göre</h2></div><div class="card">${Object.entries(byCat).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="row" style="margin-bottom:6px"><span class="small" style="width:120px">${esc(k)}</span><div class="bar sp"><i style="width:${v/Math.max(...Object.values(byCat))*100}%;background:var(--beige-i)"></i></div><span class="small" style="width:80px;text-align:right">${fN(v,0)} ₺</span></div>`).join('')||'<div class="empty">Fiyat girilmiş ürün yok.</div>'}</div>
    <div class="hd"><h2>Harcama geçmişi</h2></div><div class="card">${listHtml([...cl,...sh].sort((a,b)=>(b.buy||b.doneAt).localeCompare(a.buy||a.doneAt)).slice(0,40),{date:true})}</div>`}
  const cat=x!==undefined&&x!==''&&CLOTH_CATS[+x]?CLOTH_CATS[+x]:'';const all=Store.all('cloth');const show=all.filter(r=>(!cat||r.cat===cat)&&r.status!=='Bağışlandı/verildi').sort(by('ca',-1));const warn=Wardrobe.sizeWarn();const small=all.filter(r=>r.status==='Küçüldü');
  h+=`${warn.length?`<div class="note warn" style="margin-bottom:10px">Son boy ölçümü ${fN(warn[0].h)} cm. Beden değişimi yaklaşıyor olabilir: ${esc(warn.slice(0,5).map(w=>`${w.r.name} (${w.r.size})`).join(', '))}.</div>`:''}
  ${small.length?`<div class="note" style="margin-bottom:10px">${small.length} ürün “Küçüldü” olarak işaretli. Bağışlayabilir ya da saklayabilirsiniz.</div>`:''}
  <div class="tabs"><button class="chip ${!cat?'on':''}" data-act="go" data-r="wardrobe">Tümü (${all.length})</button>${CLOTH_CATS.filter(c=>all.some(r=>r.cat===c)).map(c=>`<button class="chip ${cat===c?'on':''}" data-act="go" data-r="wardrobe--${CLOTH_CATS.indexOf(c)}">${esc(c)} (${all.filter(r=>r.cat===c).length})</button>`).join('')}</div>
  ${show.length?`<div class="mgrid" style="margin-top:12px">${show.map(r=>{const ph=(r.photos||[])[0];return `<button class="mem ${ph?'':'np'}" style="aspect-ratio:1" data-act="open" data-type="cloth" data-id="${esc(r.id)}">${ph?Media.html(ph):`<span style="position:absolute;inset:0;display:grid;place-items:center;color:var(--muted)">${ic('shirt')}</span>`}<span class="cap" ${ph?'':'style="position:absolute"'}><b>${esc(r.name)}</b><small>${esc([r.size,r.status!=='Kullanımda'?r.status:''].filter(Boolean).join(' · '))}</small></span></button>`}).join('')}</div>`:`<div class="empty" style="margin-top:12px">Dolap boş. Kıyafetleri fotoğraflarıyla ekleyin; küçülenleri işaretleyin, eksikleri listeye alın.</div>`}`;
  return h}};
