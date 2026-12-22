// Uyku, beslenme, temizlik ve bakım modülleri
'use strict';
function seg(base,cur,items){return `<div class="seg" role="tablist">${items.map(([k,l])=>`<button role="tab" class="${cur===k?'on':''}" data-act="go" data-r="${base}${k?'-'+k:''}">${l}</button>`).join('')}</div>`}
const lastNDays=n=>Array.from({length:n},(_,i)=>addDays(today(),i-n+1));
const hm2m=s=>{const [h,m]=s.split(':').map(Number);return h*60+m};
const m2hm=m=>{m=((Math.round(m)%1440)+1440)%1440;return `${pad(Math.floor(m/60))}:${pad(m%60)}`};

// ---------- Uyku ----------
const Sleep={
  async toggle(){const a=Calc.activeSleep();
    if(a){const end=nowDT();if(end<=a.start){toast('Uyku başlangıcından sonra bitirilebilir.');return}const r=await Store.save('sleep',{...a,end,min:mins(a.start,end)});toast(`Uyku bitti: ${fDur(r.min)}`);openRec('sleep',r.id)}
    else{const h=new Date().getHours();await Store.save('sleep',{start:nowDT(),at:nowDT(),kind:(h>=19||h<6)?'Gece':'Gündüz'});toast('Uyku başladı. İyi uykular!')}},
  stats(days){const per=days.map(d=>({d,...Calc.sleepSplit(d)}));const withData=per.filter(p=>p.night+p.day>0);
    const nights=Store.all('sleep').filter(r=>r.kind==='Gece'&&r.end&&days.includes(dOf(r.end)));
    const bed=nights.map(r=>{let m=hm2m(fT(r.start));if(m<12*60)m+=1440;return m});const wake=nights.map(r=>hm2m(fT(r.end)));
    return{per,avg:avg(withData.map(p=>p.night+p.day)),avgN:avg(withData.map(p=>p.night)),avgD:avg(withData.map(p=>p.day)),wake:avg(withData.map(p=>p.wake)),bed:bed.length?m2hm(avg(bed)):null,up:wake.length?m2hm(avg(wake)):null,n:withData.length}},
};
App.views.sleep={title:'Uyku',timer:null,render(arg){
  const tab=arg||'';const a=Calc.activeSleep();const c=App.child;const m=ageMonths(c.birth);const norm=Calc.sleepNorm(m);const t=today();const sp=Calc.sleepSplit(t);
  let h=`<h1>Uyku</h1><section class="card c-sleep" style="margin-top:12px;border:0"><div class="row"><div class="sp">${a?`<small>${esc(a.kind||'')} uykusu sürüyor · ${fT(a.start)}'dan beri</small><div class="timer" id="sleeptimer">${fDur(mins(a.start,nowDT()))}</div>`:`<small>${esc(c.name)} şu an uyanık</small><div class="timer" style="font-size:28px">Uyku başlat</div>`}</div>
    <button class="btn pri" style="min-height:64px;min-width:64px;border-radius:50%" data-act="quick" data-q="sleepToggle" aria-label="${a?'Uykuyu bitir':'Uyku başlat'}">${ic(a?'sun':'moon')}</button></div>
    <p class="small" style="margin-top:8px">Tek dokunuşla başlatın ve bitirin. Ayrıntıları sonra ekleyebilirsiniz. <button class="btn ghost sm" data-act="new" data-type="sleep">Elle ekle</button></p></section>
  <div class="g3" style="margin-top:12px"><div class="card stat"><small>Bugün toplam</small><b>${fDur(sp.night+sp.day)}</b></div><div class="card stat" style="margin:0"><small>Gece</small><b>${fDur(sp.night)}</b></div><div class="card stat" style="margin:0"><small>Gündüz</small><b>${fDur(sp.day)}</b></div></div>
  ${norm?`<div class="note" style="margin-top:10px"><b>${esc(norm[4])}</b> için önerilen toplam uyku (gündüz uykuları dahil): <b>${norm[2]}–${norm[3]} saat</b>. ${esc(SLEEP_SOURCE)}</div>`:''}
  <div class="hd"><h2>Uyku grafiği</h2></div>${seg('sleep',tab,[['','7 gün'],['30','30 gün'],['90','3 ay']])}`;
  const n=tab==='30'?30:tab==='90'?90:7;const days=lastNDays(n);const st=Sleep.stats(days);const prev=Sleep.stats(days.map(d=>addDays(d,-n)));
  h+=`<div class="card" style="margin-top:10px">${Charts.set('sleep'+n,{kind:'bar',title:'Günlük uyku',band:norm?[norm[2]*60,norm[3]*60]:null,yFmt:v=>Math.round(v/60)+' sa',bars:st.per.map(p=>({label:n>30?(p.d.slice(8)==='01'?fDs(p.d):''):fDs(p.d).split(' ')[0],v:[{v:p.night,c:'var(--blue-i)'},{v:p.day,c:'color-mix(in srgb,var(--blue-i) 45%,transparent)'}]}))})}
  <div class="legend"><span><i style="background:var(--blue-i)"></i>Gece</span><span><i style="background:color-mix(in srgb,var(--blue-i) 45%,transparent)"></i>Gündüz</span>${norm?'<span><i style="background:var(--green)"></i>Önerilen aralık</span>':''}</div></div>
  <div class="hd"><h2>Analiz</h2></div><div class="card">${st.n?`<dl class="kv"><dt>Ortalama toplam</dt><dd>${fDur(st.avg)} ${trend(st.avg,prev.avg)}</dd><dt>Ortalama gece</dt><dd>${fDur(st.avgN)}</dd><dt>Ortalama gündüz</dt><dd>${fDur(st.avgD)}</dd><dt>Ortalama yatış</dt><dd>${st.bed||'—'}</dd><dt>Ortalama uyanış</dt><dd>${st.up||'—'}</dd><dt>Gecelik uyanma</dt><dd>${st.wake!=null?fN(st.wake):'—'}</dd><dt>Kayıtlı gün</dt><dd>${st.n} / ${n}</dd></dl>
    <p style="margin-top:10px">${esc(sleepInsight(st,prev,norm))}</p>`:'<div class="empty">Analiz için birkaç gün uyku kaydı girin.</div>'}</div>`;
  const rt=Store.all('routine')[0];
  h+=`<div class="hd"><h2>Uyku rutini</h2><button class="btn ghost sm" data-act="${rt?'open':'new'}" data-type="routine" ${rt?`data-id="${esc(rt.id)}"`:''}>${rt?'Düzenle':'Oluştur'}</button></div><div class="card">${rt?`<p>Hedef yatış: <b>${esc(rt.bedtime)}</b>${rt.nap?` · Gündüz uykusu: <b>${esc(rt.nap)}</b>`:''}${rt.lead!=='-1'?` · Hatırlatma ${esc(rt.lead)} dk önce`:''}</p><ol class="ol" style="margin-top:10px">${(rt.steps||[]).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:'<div class="empty">Her akşam aynı sırayla tekrarlanan sakin bir rutin uykuya geçişi kolaylaştırır. Rutin oluşturun, yatış saatinden önce hatırlatalım.</div>'}</div>`;
  const recent=Store.all('sleep').sort(by('start',-1)).slice(0,20);
  h+=`<div class="hd"><h2>Son kayıtlar</h2><button class="btn ghost sm" data-act="go" data-r="search-sleep">Tümü</button></div><div class="card">${listHtml(recent,{date:true,empty:'Henüz uyku kaydı yok.'})}</div>`;
  return h},
  after(){clearInterval(this.timer);this.timer=setInterval(()=>{const el=$('#sleeptimer');const a=Calc.activeSleep();if(!el||!a||App.route!=='sleep'){clearInterval(this.timer);return}el.textContent=fDur(mins(a.start,nowDT()))},30000)}};
function trend(a,b){if(a==null||b==null||!b)return '';const d=(a-b)/b*100;if(Math.abs(d)<3)return '<span class="pill">sabit</span>';return `<span class="pill ${d>0?'g':'s'}">${d>0?'+':''}${Math.round(d)}%</span>`}
function sleepInsight(st,prev,norm){const p=[];if(norm&&st.avg!=null){const hrs=st.avg/60;p.push(hrs<norm[2]?`Ortalama uyku önerilen aralığın biraz altında görünüyor (${fN(hrs)} saat).`:hrs>norm[3]?`Ortalama uyku önerilen aralığın üzerinde (${fN(hrs)} saat).`:`Ortalama uyku önerilen aralıkta (${fN(hrs)} saat).`)}
  if(prev.avg){const d=st.avg-prev.avg;if(Math.abs(d)>=20)p.push(`Önceki döneme göre günde ortalama ${fDur(Math.abs(d))} ${d>0?'daha fazla':'daha az'} uyuyor.`)}
  if(st.wake!=null&&prev.wake!=null&&Math.abs(st.wake-prev.wake)>=.5)p.push(`Gece uyanmaları ${st.wake>prev.wake?'artmış':'azalmış'}.`);
  p.push('Uyku düzeninde belirgin, uzun süreli değişiklikler, horlama veya nefes durması fark ederseniz çocuk doktorunuza danışın.');return p.join(' ')}

// ---------- Beslenme ----------
App.views.food={title:'Beslenme',render(arg){
  const tab=arg||'';let h=`<h1>Beslenme</h1><div style="margin:12px 0">${seg('food',tab,[['','Bugün'],['water','Su'],['report','Haftalık rapor'],['menu','Menü ve tarifler'],['guide','Rehber'],['shop','Alışveriş']])}</div>`;
  if(tab==='water')return h+this.water();if(tab==='report')return h+this.report();if(tab==='menu')return h+this.menu();if(tab==='shop')return h+Shop.html('Gıda');if(tab==='guide')return h+FoodGuide();
  const t=today();const meals=Calc.logsOn('meal',t).sort(by('at'));
  h+=`<div class="row"><button class="btn pri" data-act="new" data-type="meal">${ic('plus')} Öğün ekle</button><button class="btn" data-act="quick" data-q="water200">${ic('drop')} +200 ml su</button></div>`;
  for(const ml of MEALS){const l=meals.filter(m=>m.meal===ml);if(!l.length&&ml==='Gece')continue;h+=`<div class="hd"><h2>${ml}</h2><button class="btn ghost sm" data-act="new" data-type="meal" data-pre='${esc(JSON.stringify({meal:ml,at:nowDT()}))}'>Ekle</button></div><div class="card">${listHtml(l,{empty:'Kayıt yok.'})}</div>`}
  const g=uniq(meals.flatMap(m=>m.groups||[]));
  h+=`<div class="hd"><h2>Bugünün besin çeşitliliği</h2></div><div class="card"><div class="chips">${FOOD_GROUPS.filter(x=>x!=='Diğer').map(x=>`<span class="chip ${g.includes(x)?'on':''}">${esc(x)}</span>`).join('')}</div><p class="small muted" style="margin-top:8px">${g.length} besin grubu. ${esc(NUTRITION_NOTE)}</p></div>`;
  const allergies=[...(App.child.allergies||[]),...Store.all('meal').filter(m=>m.reaction).map(m=>(m.foods||[]).join(', ')+': '+m.reaction)];
  if(allergies.length)h+=`<div class="hd"><h2>Alerji ve reaksiyon notları</h2></div><div class="card"><ul>${allergies.slice(0,10).map(a=>`<li>${esc(a)}</li>`).join('')}</ul></div>`;
  return h},
  water(){const t=today();const tg=Calc.waterTarget();const wt=Calc.water(t),wo=Calc.waterOnly(t);const l=Calc.logsOn('water',t).sort(by('at',-1));
    return `<section class="card c-sleep" style="border:0"><div class="row"><div class="sp"><small>Bugün toplam sıvı</small><div class="timer">${fN(wt,0)} ml</div><small>Bunun ${fN(wo,0)} ml'si su${tg?` · Hedef ${tg} ml`:''}</small></div></div>${tg?`<div class="bar" style="margin-top:10px;background:var(--card)"><i style="width:${Math.min(100,wt/tg*100)}%"></i></div>`:''}
      <div class="row" style="margin-top:12px">${[100,150,200,250].map(v=>`<button class="btn sm" data-act="water" data-ml="${v}">+${v} ml</button>`).join('')}<button class="btn sm" data-act="new" data-type="water">Diğer</button></div></section>
      <p class="small muted" style="margin-top:8px">Günlük hedefi Ayarlar'dan değiştirebilirsiniz. Su ihtiyacı yaşa, havaya ve aktiviteye göre değişir; 6 aydan küçük bebeklere doktor önermedikçe su verilmez.</p>
      <div class="hd"><h2>Son 14 gün</h2></div><div class="card">${Charts.set('water14',{kind:'bar',h:180,band:tg?[tg,tg*1.02]:null,yFmt:v=>v+' ml',bars:lastNDays(14).map(d=>({label:fDs(d).split(' ')[0],v:[{v:Calc.waterOnly(d),c:'var(--blue-i)'},{v:Calc.water(d)-Calc.waterOnly(d),c:'var(--beige-i)'}]}))})}<div class="legend"><span><i style="background:var(--blue-i)"></i>Su</span><span><i style="background:var(--beige-i)"></i>Diğer içecekler</span></div></div>
      <div class="hd"><h2>Bugünün kayıtları</h2></div><div class="card">${listHtml(l,{empty:'Henüz içecek kaydı yok.'})}</div>`},
  report(){const days=lastNDays(7);const prevDays=days.map(d=>addDays(d,-7));const inR=(r,ds)=>ds.includes(dOf(r.at));
    const meals=Store.all('meal').filter(r=>inR(r,days)),pm=Store.all('meal').filter(r=>inR(r,prevDays));
    const cnt={};for(const m of meals)for(const f of m.foods||[])cnt[f]=(cnt[f]||0)+1;const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);
    const gDays=FOOD_GROUPS.map(g=>[g,days.filter(d=>meals.some(m=>dOf(m.at)===d&&(m.groups||[]).includes(g))).length]);
    const missing=gDays.filter(x=>!x[1]&&!['Diğer','Kuruyemiş','Anne sütü/Mama'].includes(x[0])).map(x=>x[0]);
    const newF=uniq(meals.flatMap(m=>m.newFoods||[]));const liked=uniq(meals.flatMap(m=>m.liked||[]));const dis=uniq(meals.flatMap(m=>m.disliked||[]));
    const app={};for(const m of meals)if(m.appetite)app[m.appetite]=(app[m.appetite]||0)+1;
    const uniqNow=Object.keys(cnt).length,uniqPrev=uniq(pm.flatMap(m=>m.foods||[])).length;
    return `<div class="card"><div class="g3"><div class="stat"><small>Öğün</small><b>${meals.length}</b></div><div class="stat"><small>Farklı yiyecek</small><b>${uniqNow} ${trend(uniqNow,uniqPrev)}</b></div><div class="stat"><small>Ort. sıvı / gün</small><b>${fN(avg(days.map(d=>Calc.water(d))),0)} ml</b></div></div></div>
    <div class="hd"><h2>Günlük öğün sayısı</h2></div><div class="card">${Charts.set('meals7',{kind:'bar',h:160,bars:days.map(d=>({label:fDs(d).split(' ')[0],v:[{v:meals.filter(m=>dOf(m.at)===d).length,c:'var(--beige-i)'}]}))})}</div>
    <div class="hd"><h2>Besin grubu çeşitliliği</h2></div><div class="card">${gDays.map(([g,n])=>`<div class="row" style="margin-bottom:6px"><span style="width:130px" class="small">${esc(g)}</span><div class="bar sp"><i style="width:${n/7*100}%;background:var(--beige-i)"></i></div><span class="small muted" style="width:56px;text-align:right;white-space:nowrap">${n}/7 gün</span></div>`).join('')}
    ${missing.length?`<p class="small" style="margin-top:8px">Bu hafta kaydedilmeyen gruplar: <b>${esc(missing.join(', '))}</b>.</p>`:''}</div>
    <div class="hd"><h2>Alışkanlıklar</h2></div><div class="card"><dl class="kv"><dt>En sık yenenler</dt><dd>${esc(top.slice(0,6).map(([f,n])=>`${f} (${n})`).join(', ')||'—')}</dd><dt>Yeni denenenler</dt><dd>${esc(newF.join(', ')||'—')}</dd><dt>Sevdikleri</dt><dd>${esc(liked.join(', ')||'—')}</dd><dt>Sevmedikleri</dt><dd>${esc(dis.join(', ')||'—')}</dd><dt>İştah</dt><dd>${esc(Object.entries(app).map(([k,v])=>`${k}: ${v}`).join(', ')||'—')}</dd></dl>
    ${top.length&&top[0][1]>=5?`<p class="small" style="margin-top:8px">“${esc(top[0][0])}” bu hafta ${top[0][1]} kez tüketildi. Çeşitliliği artırmak için benzer besin grubundan farklı seçenekler deneyebilirsiniz.</p>`:''}</div>
    <p class="note" style="margin-top:12px">${esc(NUTRITION_NOTE)}</p>`},
  menu(){const m=ageMonths(App.child.birth);const menus=MENUS.filter(x=>m>=x.min-1&&m<x.max+6);const recs=RECIPES.filter(r=>m>=r.min);
    return `<p class="note">${esc(NUTRITION_NOTE)}</p>${(menus.length?menus:MENUS).map(x=>`<div class="card" style="margin-top:12px"><h2>${esc(x.title)}</h2><ul>${x.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul><p class="small muted">${esc(x.tip)}</p></div>`).join('')}
    <div class="hd"><h2>Sağlıklı tarifler</h2></div>${recs.map((r,i)=>`<div class="card"><div class="row"><h3 class="sp">${esc(r.t)}</h3><span class="pill s">${r.min}+ ay</span></div><p class="small muted">${esc(r.ing.join(' · '))}</p><ol class="ol" style="margin-top:8px">${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><button class="btn sm" data-act="recipeShop" data-i="${RECIPES.indexOf(r)}">${ic('cart')} Malzemeleri listeye ekle</button></div>`).join('')}`},
};
ACT.water=async d=>{await Store.save('water',{at:nowDT(),drink:'Su',ml:+d.ml});toast(`${d.ml} ml su eklendi`)};
ACT.recipeShop=async d=>{const r=RECIPES[+d.i];for(const x of r.ing)await Store.save('shop',{text:x,kind:'Gıda',done:false});toast(`${r.ing.length} malzeme alışveriş listesine eklendi`)};

// ---------- Alışveriş listesi (gıda ve giyim ortak) ----------
const Shop={
  html(kind){const all=Store.all('shop').filter(r=>!kind||r.kind===kind);const open=all.filter(r=>!r.done).sort(by('ca'));const done=all.filter(r=>r.done).sort(by('doneAt',-1)).slice(0,30);
    return `<div class="row" style="margin-bottom:10px"><button class="btn pri" data-act="new" data-type="shop" data-pre='${esc(JSON.stringify({kind:kind||'Gıda'}))}'>${ic('plus')} Ekle</button>${done.length?`<button class="btn" data-act="shopClear" data-k="${esc(kind||'')}">Alınanları temizle</button>`:''}</div>
    <div class="card">${open.length?open.map(r=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><button class="task" style="background:none;padding:0;min-height:44px;width:auto" data-act="shopToggle" data-id="${esc(r.id)}" aria-label="Alındı"><span class="ck"></span></button><button class="it" style="border:0;padding:6px 0" data-act="open" data-type="shop" data-id="${esc(r.id)}"><span class="tx"><b>${esc(r.text)}</b><small>${esc([r.kind,r.cat,r.size,r.qty].filter(Boolean).join(' · '))}</small></span></button></div>`).join(''):'<div class="empty">Liste boş.</div>'}</div>
    ${done.length?`<div class="hd"><h2>Alınanlar</h2></div><div class="card">${done.map(r=>`<div class="row" style="padding:6px 0"><button class="task done" style="background:none;padding:0;min-height:44px;width:auto" data-act="shopToggle" data-id="${esc(r.id)}" aria-label="Geri al"><span class="ck">${ic('check')}</span></button><span class="sp" style="text-decoration:line-through;color:var(--muted)">${esc(r.text)}</span><span class="small muted">${r.price?fN(r.price,2)+' ₺ · ':''}${esc(fDs(r.doneAt))}</span></div>`).join('')}</div>`:''}`}};
ACT.shopToggle=async d=>{const r=Store.get(d.id);if(r)await Store.save('shop',{...r,done:!r.done,doneAt:r.done?null:today()})};
ACT.shopClear=async d=>{if(!await confirmBox('Alınan ürünler listeden kaldırılsın mı? (Harcama geçmişi için fiyat girilmiş olanlar saklanır.)','Temizle'))return;for(const r of Store.all('shop').filter(r=>r.done&&(!d.k||r.kind===d.k)&&!r.price))await Store.del(r)};

// ---------- Temizlik ve kişisel bakım ----------
App.views.care={title:'Temizlik ve bakım',render(arg){
  if(arg&&CARE_KINDS[arg])return this.kind(arg);const t=today();
  let h=`<h1>Temizlik ve bakım</h1><p class="muted">Son işlem tarihleri ve hatırlatmalar. Bir karta dokunarak kaydedin, geçmişini görün.</p><div class="grid" style="margin-top:12px">`;
  for(const [k,v] of Object.entries(CARE_KINDS)){const l=Calc.lastCare(k);const ev=Calc.careEvery(k);const ago=l?daysBetween(dOf(l.at),t):null;const due=l&&ev?addDays(dOf(l.at),ev):null;const st=!l?'':due<t?`<span class="pill r">${-daysBetween(t,due)} gün gecikti</span>`:due===t?'<span class="pill s">Bugün</span>':ev?`<span class="pill g">${daysBetween(t,due)} gün sonra</span>`:'';
    const todayN=Calc.logsOn('care',t).filter(r=>r.kind===k).length;
    h+=`<div class="card" style="margin:0"><div class="row"><span class="ic c-care" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center">${ic(v.ic)}</span><button class="sp" style="background:none;border:0;text-align:left;padding:0" data-act="go" data-r="care-${k}"><b>${esc(v.label)}</b><br><small class="muted">${l?`Son: ${esc(relDay(dOf(l.at)))} ${fT(l.at)}`:'Henüz kayıt yok'}${todayN>1?` · bugün ${todayN} kez`:''}</small></button><button class="btn sm pri" data-act="quick" data-q="care:${k}" aria-label="${esc(v.label)} ekle">${ic('plus')}</button></div>${st?`<div style="margin-top:8px">${st}</div>`:''}</div>`}
  h+=`</div><div class="note" style="margin-top:12px">${esc(EAR_NOTE)}</div>`;
  const dia=lastNDays(7).map(d=>({d,b:Calc.logsOn('care',d).filter(r=>r.kind==='bez').length,t:Calc.logsOn('care',d).filter(r=>r.kind==='tuvalet'&&r.toilet==='Başarılı').length,k:Calc.logsOn('care',d).filter(r=>r.kind==='tuvalet'&&r.toilet==='Kaza').length}));
  if(dia.some(x=>x.b||x.t||x.k))h+=`<div class="hd"><h2>Bez ve tuvalet (7 gün)</h2></div><div class="card">${Charts.set('diaper',{kind:'bar',h:160,bars:dia.map(x=>({label:fDs(x.d).split(' ')[0],v:[{v:x.b,c:'var(--beige-i)'},{v:x.t,c:'var(--green-i)'},{v:x.k,c:'var(--rose-i)'}]}))})}<div class="legend"><span><i style="background:var(--beige-i)"></i>Bez değişimi</span><span><i style="background:var(--green-i)"></i>Tuvalette başarılı</span><span><i style="background:var(--rose-i)"></i>Kaza</span></div></div>`;
  const teeth=lastNDays(14).map(d=>Calc.logsOn('care',d).filter(r=>r.kind==='dis').length);
  h+=`<div class="hd"><h2>Diş fırçalama (14 gün)</h2></div><div class="card"><div class="row" style="gap:4px">${teeth.map((n,i)=>`<span title="${esc(fD(lastNDays(14)[i]))}: ${n}" style="flex:1;height:28px;border-radius:8px;background:${n>=2?'var(--green-i)':n===1?'var(--green)':'var(--card2)'}"></span>`).join('')}</div><p class="small muted" style="margin-top:6px">Koyu: günde 2 kez, açık: 1 kez. Diş hekimleri ilk dişle birlikte günde iki kez fırçalamayı önerir.</p></div>`;
  h+=`<div class="hd"><h2>Son bakım kayıtları</h2><button class="btn ghost sm" data-act="go" data-r="search-care">Tümü</button></div><div class="card">${listHtml(Store.all('care').sort(by('at',-1)).slice(0,15),{date:true})}</div>`;
  return h},
  kind(k){const v=CARE_KINDS[k];const l=Store.all('care').filter(r=>r.kind===k).sort(by('at',-1));const ev=Calc.careEvery(k);
    const gaps=l.slice(0,-1).map((r,i)=>daysBetween(dOf(l[i+1].at),dOf(r.at))).filter(x=>x>0);
    return `<div class="row"><button class="ib" data-act="go" data-r="care">${ic('back')}</button><h1 class="sp">${esc(v.label)}</h1><button class="btn pri sm" data-act="quick" data-q="care:${k}">${ic('plus')} Kaydet</button></div>
    ${k==='kulak'?`<div class="note warn" style="margin-top:10px">${esc(EAR_NOTE)}</div>`:''}
    <div class="card" style="margin-top:12px"><dl class="kv"><dt>Son işlem</dt><dd>${l[0]?esc(fDT(l[0].at)):'—'}</dd><dt>Toplam kayıt</dt><dd>${l.length}</dd><dt>Ortalama sıklık</dt><dd>${gaps.length?fN(avg(gaps))+' günde bir':'—'}</dd><dt>Hatırlatma</dt><dd>${ev?ev+' günde bir':'Kapalı'}</dd></dl>
    <div class="row" style="margin-top:10px"><label class="small muted" for="every">Hatırlatma aralığı (gün, 0 = kapalı)</label><input class="inp" id="every" type="number" min="0" max="365" value="${ev}" style="width:100px"><button class="btn sm" data-act="careEvery" data-k="${k}">Kaydet</button></div></div>
    <div class="hd"><h2>Geçmiş</h2></div><div class="card">${listHtml(l,{date:true})}</div>`}};
ACT.careEvery=async d=>{const v=Math.max(0,Math.min(365,parseInt($('#every').value)||0));const s=App.settings();await App.setSettings({careEvery:{...(s.careEvery||{}),[d.k]:v}});toast('Hatırlatma aralığı kaydedildi')};
