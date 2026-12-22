// Raporlar, arama, ebeveyn asistanı, aile paylaşımı, ayarlar ve veri yönetimi
'use strict';
// ---------- Dışa aktarma ----------
const Export={
  rows(type){const T=TYPES[type];const fl=T.fields?T.fields({}).filter(f=>f.t!=='info'&&f.when?.toString()!=='()=>false'):[];
    return Store.all(type).sort((a,b)=>recDate(a).localeCompare(recDate(b))).map(r=>{const o={'Tarih':recDate(r).replace('T',' ')};for(const f of fl){let v=r[f.k];if(f.t==='photos')v=(v||[]).length?`${v.length} medya`:'';else if(f.t==='sel'&&f.o){const op=f.o.find(x=>Array.isArray(x)&&String(x[0])===String(v));if(op)v=op[1]}else if(f.t==='check')v=v?'Evet':'';o[f.l]=Array.isArray(v)?v.join(', '):v??''}if(Store.mode==='cloud')o['Ekleyen']=Names.name(r.by);return o})},
  types(){return Object.keys(TYPES).filter(t=>!['done','member','settings','routine','child'].includes(t))},
  async csv(type){const rows=this.rows(type);if(!rows.length)return toast('Bu türde kayıt yok.');await saveFile(`${App.child.name}-${TYPES[type].label}-${today()}.csv`.replace(/\s+/g,'_'),toCSV(rows))},
  async xlsx(){toast('Excel dosyası hazırlanıyor…');await loadLib('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',()=>window.XLSX);const wb=XLSX.utils.book_new();let n=0;
    for(const t of this.types()){const rows=this.rows(t);if(!rows.length)continue;XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),TYPES[t].label.slice(0,31));n++}
    if(!n)return toast('Dışa aktarılacak kayıt yok.');const buf=XLSX.write(wb,{type:'array',bookType:'xlsx'});await saveFile(`${App.child.name}-kayitlar-${today()}.xlsx`.replace(/\s+/g,'_'),new Blob([buf]))},
  async backup(){const all=[...Store.recs.values()].filter(r=>!r._del);const data=JSON.stringify({app:'buyuyorum',v:1,at:new Date().toISOString(),records:all});await saveFile(`buyuyorum-yedek-${today()}.json`,data)},
};
ACT.exportType=d=>Export.csv(d.type);ACT.xlsx=()=>Export.xlsx();ACT.backup=()=>Export.backup();
ACT.pdf=async d=>{const el=$('#report');if(!el)return;try{await makePdf(el,`${App.child.name}-${d.n||'rapor'}-${today()}.pdf`.replace(/\s+/g,'_'))}catch(e){toast('PDF oluşturulamadı: '+e.message)}};

// ---------- Raporlar ----------
App.views.reports={title:'Raporlar',render(arg){
  arg=arg||'';const tab=arg.split('-')[0],x=arg.slice(tab.length+1);const c=App.child;
  let h=`<div class="row"><h1 class="sp">Gelişim raporları</h1></div><div style="margin:12px 0">${seg('reports',tab,[['','Günlük'],['week','Haftalık'],['month','Aylık']])}</div>`;
  let body='',sel='',name='';
  if(tab==='week'){const ws=/^\d{4}-\d{2}-\d{2}$/.test(x)?weekStart(x):weekStart(today());const days=Array.from({length:7},(_,i)=>addDays(ws,i)).filter(d=>d<=today());
    sel=`<div class="row"><button class="ib" data-act="go" data-r="reports-week-${addDays(ws,-7)}">${ic('back')}</button><b class="sp" style="text-align:center">${esc(fD(ws))} – ${esc(fD(addDays(ws,6)))}</b><button class="ib" data-act="go" data-r="reports-week-${addDays(ws,7)}" style="transform:scaleX(-1)">${ic('back')}</button></div>`;
    body=this.week(days,ws);name='haftalik-rapor'}
  else if(tab==='month'){const mk=/^\d{4}-\d{2}$/.test(x)?x:monthKey(today());const ms=[];for(let k=monthKey(today());k>=monthKey(c.birth);k=monthKey(addDays(k+'-01',-1)))ms.push(k);
    sel=`<select class="inp" id="repMonth" aria-label="Ay">${ms.map(k=>`<option value="${k}" ${k===mk?'selected':''}>${esc(fMonth(k))}</option>`).join('')}</select>`;body=this.month(mk);name='aylik-rapor'}
  else{const d=/^\d{4}-\d{2}-\d{2}$/.test(x)?x:today();sel=`<input class="inp" type="date" id="repDay" value="${d}" max="${today()}" aria-label="Gün">`;body=this.day(d);name='gunluk-rapor'}
  return h+sel+`<div class="row" style="margin:12px 0"><button class="btn pri" data-act="pdf" data-n="${name}">${ic('download')} PDF</button><button class="btn" data-act="xlsx">${ic('download')} Excel (tüm kayıtlar)</button><button class="btn" data-act="go" data-r="settings-data">CSV ve yedek</button></div>
  <div id="report" style="padding:4px">${body}</div>`},
  head(t){const c=App.child;return `<div class="row" style="margin-bottom:12px">${avatar(c,48)}<div class="sp"><h2>${esc(c.name)} ${esc(c.surname||'')} · ${esc(t)}</h2><small class="muted">${esc(ageLong(c.birth))} · Rapor tarihi ${esc(fD(today()))}</small></div></div>`},
  day(d){const sp=Calc.sleepSplit(d);const meals=Calc.logsOn('meal',d).sort(by('at'));const care=Calc.logsOn('care',d);const acts=Calc.logsOn('act',d);const obs=Calc.logsOn('obs',d);const fev=Calc.logsOn('fever',d);const med=Calc.logsOn('med',d);
    return this.head('Günlük rapor · '+fD(d))+`<div class="g3"><div class="card stat" style="margin:0"><small>Uyku</small><b>${fDur(sp.night+sp.day)}</b><small>Gece ${fDur(sp.night)} · Gündüz ${fDur(sp.day)}</small></div><div class="card stat" style="margin:0"><small>Sıvı</small><b>${fN(Calc.water(d),0)} ml</b><small>Su ${fN(Calc.waterOnly(d),0)} ml</small></div><div class="card stat" style="margin:0"><small>Görevler</small><b>%${Tasks.pct(d)}</b><small>tamamlandı</small></div></div>
    <div class="hd"><h3>Beslenme özeti</h3></div><div class="card">${meals.length?meals.map(m=>`<p><b>${fT(m.at)} ${esc(m.meal||'')}:</b> ${esc((m.foods||[]).join(', '))}${m.amount?' · '+esc(m.amount):''}${m.appetite?' · '+esc(m.appetite):''}${m.reaction?` · <b>Reaksiyon:</b> ${esc(m.reaction)}`:''}</p>`).join(''):'<p class="muted">Kayıt yok.</p>'}</div>
    <div class="hd"><h3>Tamamlanan bakım işlemleri</h3></div><div class="card">${care.length?`<p>${esc(Object.entries(care.reduce((a,r)=>(a[CARE_KINDS[r.kind]?.label]=(a[CARE_KINDS[r.kind]?.label]||0)+1,a),{})).map(([k,v])=>v>1?`${k} (${v})`:k).join(', '))}</p>`:'<p class="muted">Kayıt yok.</p>'}</div>
    <div class="hd"><h3>Oyun ve aktiviteler</h3></div><div class="card">${acts.length?acts.map(a=>`<p>${esc(a.title)}${a.dur?' · '+a.dur+' dk':''}${a.rating?' · '+esc(a.rating):''}</p>`).join(''):'<p class="muted">Kayıt yok.</p>'}</div>
    ${obs.length?`<div class="hd"><h3>Gözlemler</h3></div><div class="card">${obs.map(o=>`<p>${esc(o.text)}</p>`).join('')}</div>`:''}
    ${fev.length||med.length?`<div class="hd"><h3>Sağlık</h3></div><div class="card">${fev.map(f=>`<p>${fT(f.at)} · Ateş ${fN(f.temp)} °C</p>`).join('')}${med.map(m=>`<p>${fT(m.at)} · ${esc(m.name)} ${esc(m.dose||'')}</p>`).join('')}</div>`:''}`},
  week(days,ws){const all=Array.from({length:7},(_,i)=>addDays(ws,i));const st=Sleep.stats(days),pst=Sleep.stats(days.map(d=>addDays(d,-7)));const inW=r=>days.includes(dOf(r.at||r.date));
    const meals=Store.all('meal').filter(inW);const fu=uniq(meals.flatMap(m=>m.foods||[]));const groups=uniq(meals.flatMap(m=>m.groups||[]));const acts=Store.all('act').filter(inW);const meas=Store.all('measure').filter(inW);const norm=Calc.sleepNorm(ageMonths(App.child.birth));
    return this.head('Haftalık rapor')+`<div class="g3"><div class="card stat" style="margin:0"><small>Ort. uyku</small><b>${fDur(st.avg)}</b><small>${trend(st.avg,pst.avg)} önceki haftaya göre</small></div><div class="card stat" style="margin:0"><small>Besin çeşitliliği</small><b>${fu.length} yiyecek</b><small>${groups.length} besin grubu</small></div><div class="card stat" style="margin:0"><small>Aktivite</small><b>${acts.length}</b><small>${fN(sum(acts.map(a=>a.dur||0)),0)} dk</small></div></div>
    <div class="hd"><h3>Uyku düzeni</h3></div><div class="card">${Charts.set('rw_sleep',{kind:'bar',h:180,band:norm?[norm[2]*60,norm[3]*60]:null,yFmt:v=>Math.round(v/60)+' sa',bars:all.map(d=>{const s=Calc.sleepSplit(d);return{label:TRD[pd(d).getDay()].slice(0,3),v:[{v:s.night,c:'#2F5A7A'},{v:s.day,c:'#9DBBD3'}]}})})}<p class="small">${esc(sleepInsight(st,pst,norm))}</p></div>
    <div class="hd"><h3>Görev tamamlanma</h3></div><div class="card">${Charts.set('rw_task',{kind:'bar',h:150,yMax:100,yFmt:v=>'%'+v,bars:all.map(d=>({label:TRD[pd(d).getDay()].slice(0,3),v:[{v:d<=today()?Tasks.pct(d):0,c:'#3F6E55'}]}))})}</div>
    <div class="hd"><h3>Beslenme</h3></div><div class="card"><p><b>Besin grupları:</b> ${esc(groups.join(', ')||'—')}</p><p><b>Yiyecekler:</b> ${esc(fu.join(', ')||'—')}</p><p><b>Ortalama sıvı:</b> ${fN(avg(days.map(d=>Calc.water(d))),0)} ml/gün</p></div>
    <div class="hd"><h3>Aktivite sıklığı</h3></div><div class="card">${Object.entries(ACT_AREAS_ALL).map(([k,l])=>`<p>${esc(l)}: <b>${acts.filter(a=>a.area===k).length}</b></p>`).join('')}</div>
    <div class="hd"><h3>Boy ve kilo kayıtları</h3></div><div class="card">${meas.length?meas.map(m=>`<p>${esc(fD(m.at))}: ${esc(TYPES.measure.row(m).t)}</p>`).join(''):'<p class="muted">Bu hafta ölçüm yok.</p>'}</div>`},
  month(mk){const s=Month.build(mk);const days=[];for(let x=mk+'-01';monthKey(x)===mk&&x<=today();x=addDays(x,1))days.push(x);const norm=Calc.sleepNorm(ageMonths(App.child.birth,mk+'-15'));const inM=d=>monthKey(d)===mk;
    const visits=Store.all('visit').filter(r=>inM(r.date)),vacc=Store.all('vaccine').filter(r=>inM(r.date));const care={};for(const r of Store.all('care').filter(r=>inM(r.at)))care[CARE_KINDS[r.kind]?.label]=(care[CARE_KINDS[r.kind]?.label]||0)+1;
    const groups={};for(const m of s.meals)for(const g of m.groups||[])groups[g]=(groups[g]||0)+1;
    return this.head('Aylık rapor · '+fMonth(mk))+Month.html(s)+`
    <div class="hd"><h3>Uyku düzeni</h3></div><div class="card">${Charts.set('rm_sleep',{kind:'bar',h:180,band:norm?[norm[2]*60,norm[3]*60]:null,yFmt:v=>Math.round(v/60)+' sa',bars:days.map(d=>{const x=Calc.sleepSplit(d);return{label:String(+d.slice(8)),v:[{v:x.night,c:'#2F5A7A'},{v:x.day,c:'#9DBBD3'}]}})})}</div>
    <div class="hd"><h3>Fiziksel gelişim</h3></div><div class="card">${s.meas.length?s.meas.map(m=>`<p>${esc(fD(m.at))}: ${esc(TYPES.measure.row(m).t)} ${m.weight!=null?`<small class="muted">(kilo ${esc(Growth.pctTxt(Growth.pct('w',Growth.mAt(m),m.weight)))})</small>`:''}</p>`).join(''):'<p class="muted">Bu ay ölçüm yok.</p>'}</div>
    <div class="hd"><h3>Beslenme alışkanlıkları</h3></div><div class="card">${Object.keys(groups).length?Object.entries(groups).sort((a,b)=>b[1]-a[1]).map(([g,n])=>`<div class="row" style="margin-bottom:4px"><span class="small" style="width:130px">${esc(g)}</span><div class="bar sp"><i style="width:${n/Math.max(...Object.values(groups))*100}%;background:#7A5A2E"></i></div><span class="small" style="width:30px;text-align:right">${n}</span></div>`).join(''):'<p class="muted">Kayıt yok.</p>'}</div>
    <div class="hd"><h3>Sağlık ve bakım geçmişi</h3></div><div class="card">${vacc.map(v=>`<p>${esc(fD(v.date))} · Aşı: ${esc(v.name)} ${esc(v.dose||'')}</p>`).join('')}${visits.map(v=>`<p>${esc(fD(v.date))} · Muayene: ${esc(v.reason)}${v.doctor?' ('+esc(v.doctor)+')':''}</p>`).join('')}${s.ill.map(i=>`<p>${esc(fD(i.start))} · ${esc(i.title)}${i.end?' – '+esc(fD(i.end)):''}</p>`).join('')}<p>${esc(Object.entries(care).map(([k,v])=>`${k}: ${v}`).join(' · ')||'Bakım kaydı yok.')}</p></div>
    ${s.mems.length?`<div class="hd"><h3>Öne çıkan anılar</h3></div><div class="mgrid">${s.mems.slice(0,6).map(memCard).join('')}</div>`:''}`}};

// ---------- Arama ----------
App.views.search={title:'Arama',q:'',type:'',from:'',to:'',render(arg){if(arg&&TYPES[arg]){this.type=arg}
  const types=Object.keys(TYPES).filter(t=>!['done','member','settings','routine'].includes(t));
  return `<h1>Arama ve kayıtlar</h1><div class="card" style="margin-top:12px"><div class="f"><label for="sq">Ara</label><input id="sq" class="inp" type="search" value="${esc(this.q)}" placeholder="Örn. yoğurt, ateş, ilk adım, Dr. Ayşe" autocomplete="off"></div>
  <div class="fr"><div class="f"><label for="st">Kategori</label><select id="st" class="inp"><option value="">Tümü</option>${types.map(t=>`<option value="${t}" ${this.type===t?'selected':''}>${esc(TYPES[t].label)}</option>`).join('')}</select></div><div class="f"><label for="sf">Başlangıç</label><input id="sf" class="inp" type="date" value="${this.from}"></div></div>
  <div class="fr"><div class="f"><label for="sto">Bitiş</label><input id="sto" class="inp" type="date" value="${this.to}"></div><div class="f"><label>&nbsp;</label><button class="btn" data-act="sclear">Filtreleri temizle</button></div></div></div><div id="sres" style="margin-top:12px">${this.results()}</div>`},
  results(){const q=trLower(this.q).trim();const types=this.type?[this.type]:Object.keys(TYPES).filter(t=>!['done','member','settings','routine'].includes(t));
    let r=types.flatMap(t=>Store.all(t));if(this.from)r=r.filter(x=>dOf(recDate(x))>=this.from);if(this.to)r=r.filter(x=>dOf(recDate(x))<=this.to);
    if(q){const words=q.split(/\s+/);r=r.filter(x=>{const hay=trLower(Object.entries(x).filter(([k])=>!['id','by','eb','cid','ca','ua','photos'].includes(k)).map(([k,v])=>k==='kind'&&CARE_KINDS[v]?CARE_KINDS[v].label:k==='area'?(MS_AREAS[v]||ACT_AREAS_ALL[v]||v):Array.isArray(v)?v.join(' '):String(v??'')).join(' ')+' '+TYPES[x.type].label);return words.every(w=>hay.includes(w))})}
    r.sort((a,b)=>recDate(b).localeCompare(recDate(a)));const total=r.length;r=r.slice(0,200);
    return `<div class="row"><b class="sp">${total} kayıt</b>${this.type?`<button class="btn sm" data-act="exportType" data-type="${this.type}">${ic('download')} CSV</button>`:''}</div><div class="card" style="margin-top:8px">${listHtml(r,{date:true,empty:'Sonuç bulunamadı.'})}</div>${total>200?'<p class="small muted">İlk 200 sonuç gösteriliyor; aramayı daraltın.</p>':''}`},
  after(m){const v=this;const upd=()=>{v.q=$('#sq').value;v.type=$('#st').value;v.from=$('#sf').value;v.to=$('#sto').value;$('#sres').innerHTML=v.results()};$('#sq').addEventListener('input',upd);for(const id of ['#st','#sf','#sto'])$(id).addEventListener('change',upd)}};
ACT.sclear=()=>{Object.assign(App.views.search,{q:'',type:'',from:'',to:''});App.go('search')};

// ---------- Ebeveyn asistanı ----------
const Ai={
  async ask(messages,{onText,tools,webSearch,signal}={}){const s=await App.cap('sample');if(!s)return null;
    try{const opt={onText:onText?({text})=>onText(text):undefined,cache:false,signal};if(tools&&!webSearch)opt.tools=tools;if(webSearch)opt.webSearch=true;const r=await s(messages,opt);return r}
    catch(e){if(e?.code==='not_granted')return null;if(e?.code==='rate_limited')throw new Error('Asistan şu an yoğun; biraz sonra tekrar deneyin.');throw new Error(e?.message||'Asistan yanıt veremedi')}},
  context(anon){const c=App.child;const t=today();const nm=anon?'Çocuk':c.name;const m=ageMonths(c.birth);
    const st=Sleep.stats(lastNDays(7));const lm=Store.all('measure').sort(by('at',-1))[0];
    const meals=Store.all('meal').filter(r=>dOf(r.at)>=addDays(t,-6));const fu={};for(const x of meals)for(const f of x.foods||[])fu[f]=(fu[f]||0)+1;
    const plan=Calc.vaccinePlan().filter(v=>!v.rec).slice(0,3);const ill=Store.all('illness').filter(i=>!i.end);const fev=Store.all('fever').filter(r=>dOf(r.at)>=addDays(t,-3));
    const ms=Store.all('ms').sort(by('date',-1)).slice(0,8);const words=Store.all('word').length;const acts=Store.all('act').filter(r=>dOf(r.at)>=addDays(t,-13));
    return [`Bugün: ${fD(t)} (${TRD[new Date().getDay()]})`,`Çocuk: ${nm}${anon?'':' '+(c.surname||'')}, ${c.sex||''}, ${ageLong(c.birth)} (${fN(m)} ay)`,
      c.allergies?.length?`Bilinen alerjiler: ${c.allergies.join(', ')}`:'',c.chronic?`Özel durumlar: ${c.chronic}`:'',
      lm?`Son ölçüm (${fD(lm.at)}): ${TYPES.measure.row(lm).t}`:'Ölçüm kaydı yok',
      st.n?`Son 7 gün uyku: ortalama ${fDur(st.avg)}/gün (gece ${fDur(st.avgN)}, gündüz ${fDur(st.avgD)}), ortalama yatış ${st.bed||'?'}, gece uyanma ort. ${st.wake!=null?fN(st.wake):'?'}`:'Son 7 gün uyku kaydı yok',
      meals.length?`Son 7 gün ${meals.length} öğün; sık yenenler: ${Object.entries(fu).sort((a,b)=>b[1]-a[1]).slice(0,10).map(e=>e[0]).join(', ')}`:'Son 7 gün öğün kaydı yok',
      `Bugün sıvı: ${Calc.water(t)} ml`,
      ill.length?`Devam eden hastalık: ${ill.map(i=>`${i.title} (${fD(i.start)}'den beri; belirtiler: ${(i.symptoms||[]).join(', ')})`).join('; ')}`:'',
      fev.length?`Son 3 gün ateş ölçümleri: ${fev.map(f=>`${fDT(f.at)} ${f.temp}°C`).join(', ')}`:'',
      plan.length?`Kaydı olmayan sıradaki aşılar: ${plan.map(v=>`${v.name} ${v.dose} (önerilen ${fD(v.due)})`).join('; ')}`:'',
      Rem.upcoming(5).length?`Yaklaşanlar: ${Rem.upcoming(5).map(r=>`${r.title} ${fD(r.d)}`).join('; ')}`:'',
      ms.length?`Son kazanımlar: ${ms.map(x=>`${x.title} (${fD(x.date)})`).join('; ')}`:'',`Kelime dağarcığında ${words} kelime kayıtlı.`,
      acts.length?`Son 2 hafta aktiviteler: ${uniq(acts.map(a=>a.title)).slice(0,10).join(', ')}`:'',
      `Yaşa uygun aktivite kütüphanesi: ${Play.forAge(m).map(a=>a.t).join(', ')}`].filter(Boolean).join('\n')},
  system(anon){return `Sen "Büyüyoruz" uygulamasının ebeveyn asistanısın. Türkçe, sıcak, kısa ve uygulanabilir yanıtlar ver.
Kurallar:
- Tıbbi teşhis koyma. İlaç ya da doz önerme, reçete etme; ilaç ve doz sorularında hekime veya eczacıya yönlendir.
- Acil belirtilerde (nefes darlığı, morarma, bilinç değişikliği, havale, 3 aydan küçük bebekte ateş, zehirlenme şüphesi, ciddi yaralanma) hemen 112'yi aramayı ya da acil servise gitmeyi öner. Zehirlenmede 114 Ulusal Zehir Danışma Merkezi.
- Çocuğu diğer çocuklarla kıyaslama; tek bir gözlemden gelişim yorumu çıkarma. Endişe varsa çocuk doktoruna danışmayı öner.
- Sağlık bilgilerinde WHO, AAP, CDC ve T.C. Sağlık Bakanlığı gibi güvenilir kaynaklara dayan; emin olmadığında söyle.
- Kulak kanalına cisim sokmayı asla önerme.
- Çocuğun kayıtlarını dikkate al; gerektiğinde kayit_getir aracıyla ayrıntıya bak. Kayıtta olmayan bilgiyi uydurma.
- Yanıtı düz metin olarak, gerekirse kısa maddelerle ver; başlık işaretleri kullanma.
Çocuğun güncel durumu:
${this.context(anon)}`},
  tools(){return [{name:'kayit_getir',description:'Çocuğun uygulamadaki kayıtlarını getirir. type: sleep (uyku), meal (öğün), water (sıvı), care (bakım), act (aktivite), fever (ateş), med (ilaç), obs (gözlem), measure (ölçüm), vaccine (aşı), visit (doktor), illness (hastalık), ms (kazanım), word (kelime), memory (anı), cloth (kıyafet), event (etkinlik). days: kaç gün geriye (varsayılan 14).',inputSchema:{type:'object',properties:{type:{type:'string'},days:{type:'number'}},required:['type']},
    execute:({type,days=14})=>{if(!TYPES[type])throw new Error('Bilinmeyen tür');const from=addDays(today(),-Math.min(3650,days||14));return Store.all(type).filter(r=>dOf(recDate(r))>=from).sort((a,b)=>recDate(b).localeCompare(recDate(a))).slice(0,60).map(r=>{const o={};for(const [k,v] of Object.entries(r))if(!['id','by','eb','cid','ca','ua','photos','type','sk','mk','aid'].includes(k)&&v!=null&&v!=='')o[k]=v;return o})}}]},
};
const QUICK=[['plan','Bugün için günlük aktivite planı hazırla'],['books','Yaşına uygun kitap ve etkinlik öner'],['sleep','Uyku rutini oluşturmama yardım et'],['food','Bu haftaki beslenmesini özetle ve genel öneriler ver'],['sum','Son haftanın kayıtlarını özetle'],['dev','Gelişim geçmişini açıkla'],['up','Yaklaşan bakım ve kontrolleri hatırlat']];
App.views.assistant={title:'Ebeveyn asistanı',msgs:null,busy:false,web:false,
  load(){if(!this.msgs){try{this.msgs=JSON.parse(sessionStorage.getItem('by_chat')||'[]')}catch{this.msgs=[]}}return this.msgs},
  store(){try{sessionStorage.setItem('by_chat',JSON.stringify(this.msgs.slice(-30)))}catch{}},
  render(arg){const msgs=this.load();
    return `<div class="row"><h1 class="sp">Ebeveyn asistanı</h1>${msgs.length?`<button class="btn ghost sm" data-act="chatClear">Yeni sohbet</button>`:''}</div>
    <p class="note" style="margin-top:10px">Asistan ${esc(App.child.name)} için girdiğiniz kayıtları dikkate alır. Tıbbi teşhis koymaz, ilaç veya doz önermez. ${esc(EMERGENCY)}</p>
    <div class="tabs" style="margin:12px 0">${QUICK.map(([k,l])=>`<button class="chip" data-act="chatQuick" data-k="${k}">${esc(l)}</button>`).join('')}</div>
    <div class="chat" id="chat">${msgs.map(m=>`<div class="msg ${m.role==='user'?'u':'a'}">${esc(m.content)}${m.sources?.length?`<div class="small" style="margin-top:6px">${m.sources.map(s=>/^https?:\/\//.test(s.url)?`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title||s.url)}</a>`:'').join(' · ')}</div>`:''}</div>`).join('')||`<div class="empty">Merhaba! ${esc(gen(App.child.name))} günlük planı, oyun önerileri, uyku rutini ya da kayıtlarının özeti için bana sorabilirsiniz.</div>`}</div>
    <div id="emerg"></div>
    <div class="chatbar"><textarea id="cin" placeholder="Sorunuzu yazın…" aria-label="Mesaj" rows="1"></textarea><button class="btn pri" data-act="chatSend" aria-label="Gönder" ${this.busy?'disabled':''}>${ic('chat')}</button></div>
    <label class="row small muted"><input type="checkbox" id="cweb" ${this.web?'checked':''} style="width:20px;height:20px"> Güncel kaynaklarda ara (adı ve kimlik bilgileri gönderilmez)</label>`},
  after(m,arg){$('#cweb')?.addEventListener('change',e=>this.web=e.target.checked);$('#cin')?.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ACT.chatSend()}});const ch=$('#chat');ch?.lastElementChild?.scrollIntoView({block:'end'});
    if(arg&&!this._did){this._did=arg;const q=QUICK.find(x=>x[0]===arg);if(q)setTimeout(()=>this.send(q[1]),100)}else if(!arg)this._did=null},
  async send(text){text=String(text||'').trim();if(!text||this.busy)return;const msgs=this.load();msgs.push({role:'user',content:text});
    if(EMERGENCY_RE.test(text))msgs.push({role:'assistant',content:'Önemli: '+EMERGENCY});
    this.busy=true;App.renderView();const box=document.createElement('div');box.className='msg a';box.textContent='Düşünüyorum…';$('#chat')?.append(box);box.scrollIntoView({block:'end'});
    const conv=msgs.filter(m=>!m.content.startsWith('Önemli: ')).slice(-12);const first={role:'user',content:this.web?Ai.system(true)+'\n\nSoru: '+conv[0].content:Ai.system(false)+'\n\nEbeveynin ilk mesajı: '+conv[0].content};
    try{const r=await Ai.ask([first,...conv.slice(1)],{webSearch:this.web,tools:Ai.tools(),onText:t=>{const b=$('#chat .msg.a:last-child');if(b)b.textContent=t}});
      if(r==null)msgs.push({role:'assistant',content:'Asistan bu görünümde kullanılamıyor. Uygulamayı Claude içinde açtığınızdan emin olun.'});
      else msgs.push({role:'assistant',content:r.text||'(boş yanıt)',sources:r.sources||[]})}
    catch(e){msgs.push({role:'assistant',content:e.message})}
    this.busy=false;this.store();if(App.route==='assistant')App.renderView()}};
ACT.chatSend=()=>{const t=$('#cin');if(t){const v=t.value;t.value='';App.views.assistant.send(v)}};
ACT.chatQuick=d=>App.views.assistant.send(QUICK.find(x=>x[0]===d.k)[1]);
ACT.chatClear=()=>{App.views.assistant.msgs=[];App.views.assistant.store();App.renderView()};

// ---------- Aile paylaşımı ----------
const ROLES={ebeveyn:'Ebeveyn (tam yetki)','aile-yazar':'Aile üyesi (anı, gözlem, aktivite ekler)','aile-okur':'Aile üyesi (yalnızca görüntüler)'};
App.views.family={title:'Aile paylaşımı',render(){
  const me=Store.me;const mems=Store.all('member');const seen=uniq([...Store.recs.values()].map(r=>r.by).filter(x=>x&&x!=='local'));const ids=uniq([...mems.map(m=>m.uid),...seen]);Names.want(ids);
  const mine=mems.find(m=>m.uid===me);const isP=App.role()==='ebeveyn';
  const feed=[...Store.recs.values()].filter(r=>!r._del&&r.by&&!['done','settings','member'].includes(r.type)&&(!r.cid||r.cid===App.cid)).sort(by('ua',-1)).slice(0,20);
  return `<h1>Aile paylaşımı</h1>
  ${Store.mode==='local'?'<div class="note warn" style="margin-top:12px">Bu görünümde paylaşılan veritabanı kapalı; kayıtlar yalnızca bu cihazda. Aile paylaşımı için uygulamayı Claude içinde açın.</div>':''}
  <div class="card" style="margin-top:12px"><h2>Nasıl paylaşılır?</h2><ol class="ol" style="margin-top:10px"><li>Sayfanın üstündeki <b>Paylaş</b> menüsünü açın.</li><li>Eşinizi <b>Düzenleyici</b> olarak ekleyin: tüm kayıtları görür, ekler, fotoğraf yükler.</li><li>Büyükanne ve büyükbabayı <b>Görüntüleyici</b> olarak ekleyin: yalnızca görür, hiçbir şeyi değiştiremez. Anı eklemelerini istiyorsanız <b>Katılımcı</b> verin ve aşağıdan rollerini “Aile üyesi” yapın.</li><li>Her kayıt, ekleyen kişinin adıyla saklanır ve tüm cihazlarda anında eşitlenir.</li></ol>
  <p class="small muted" style="margin-top:8px">Kesin erişim sınırı paylaşım menüsündeki seviyedir; uygulama içi roller ek olarak hangi bölümlerin düzenlenebileceğini sınırlar.</p></div>
  ${Store.mode==='cloud'?`<div class="hd"><h2>Siz</h2></div><div class="card"><p>Rolünüz: <b>${esc(ROLES[App.role()])}</b></p><div class="row" style="margin-top:10px"><input class="inp" id="mylabel" style="flex:1" placeholder="Görünen adınız (Anne, Baba, Babaanne…)" value="${esc(mine?.label||'')}"><button class="btn pri" data-act="saveMe">Kaydet</button></div></div>`:''}
  <div class="hd"><h2>Aile üyeleri</h2></div><div class="card">${ids.length?`<div class="list">${ids.map(id=>{const m=mems.find(x=>x.uid===id);const r=m?.role||'ebeveyn';const n=Store.all('done').length;return `<div class="it" style="cursor:default"><span class="ic c-care">${ic('users')}</span><span class="tx"><b>${esc(Names.name(id))}${id===me?' (siz)':''}</b><small>${[...Store.recs.values()].filter(x=>x.by===id&&!x._del).length} kayıt ekledi</small></span>${isP&&id!==me?`<select class="inp" style="width:auto;max-width:52%" data-role="${esc(id)}" aria-label="Rol">${Object.entries(ROLES).map(([k,l])=>`<option value="${k}" ${r===k?'selected':''}>${esc(l)}</option>`).join('')}</select>`:`<span class="pill">${esc(ROLES[r].split(' (')[0])}</span>`}</div>`}).join('')}</div>`:'<div class="empty">Henüz başka aile üyesi kayıt eklemedi.</div>'}</div>
  <div class="hd"><h2>Ortak görev listesi</h2><button class="btn ghost sm" data-act="go" data-r="tasks">Düzenle</button></div><div class="card">${Tasks.html(today())}</div>
  <div class="hd"><h2>Ebeveyn notları</h2><button class="btn ghost sm" data-act="new" data-type="pnote">${ic('plus')} Not</button></div><div class="card">${listHtml(Store.all('pnote').sort(by('at',-1)).slice(0,20),{empty:'Her ebeveyn kendi notlarını buraya ekleyebilir.'})}</div>
  <div class="hd"><h2>Son eklenenler</h2></div><div class="card">${feed.length?`<div class="list">${feed.map(r=>`<button class="it" data-act="open" data-type="${r.type}" data-id="${esc(r.id)}"><span class="ic ${TYPES[r.type]?.c||'c-mem'}">${ic(TYPES[r.type]?.ic)}</span><span class="tx"><b>${esc(TYPES[r.type]?.label)}: ${esc(TYPES[r.type]?.row?.(r).t||'')}</b><small>${esc(Names.name(r.eb||r.by))} · ${esc(fDT(ldt(new Date(r.ua||r.ca))))}</small></span></button>`).join('')}</div>`:'<div class="empty">Henüz kayıt yok.</div>'}</div>`},
  after(m){for(const s of $$('[data-role]',m))s.addEventListener('change',async()=>{const uid=s.dataset.role;const ex=Store.all('member').find(x=>x.uid===uid);await Store.save('member',{...(ex||{}),uid,role:s.value});toast('Rol güncellendi')})}};
ACT.saveMe=async()=>{const me=Store.me;if(!me)return toast('Kimliğiniz alınamadı.');const ex=Store.all('member').find(x=>x.uid===me);const label=$('#mylabel').value.trim();await Store.save('member',{...(ex||{}),uid:me,label,role:ex?.role||(App.owner?'ebeveyn':'ebeveyn')});toast('Kaydedildi')};

// ---------- Ayarlar ----------
App.views.settings={title:'Ayarlar',render(arg){const S=App.settings();const N=S.notif||{};const c=App.child;const order=(S.home||Object.keys(HOME_CARDS)).filter(k=>HOME_CARDS[k]);for(const k of Object.keys(HOME_CARDS))if(!order.includes(k))order.push(k);const off=S.homeOff||[];
  return `<h1>Ayarlar</h1>
  ${c?`<div class="hd"><h2>Çocuk profili</h2></div><div class="card"><div class="row">${avatar(c,56)}<div class="sp"><b>${esc(c.name)} ${esc(c.surname||'')}</b><br><small class="muted">${esc(fD(c.birth))} · ${esc(c.sex||'')}</small></div><button class="btn sm" data-act="open" data-type="child" data-id="${esc(c.id)}">${ic('edit')} Düzenle</button></div><div class="row" style="margin-top:10px">${App.children().map(x=>`<button class="chip ${x.id===App.cid?'on':''}" data-act="setChild" data-id="${esc(x.id)}">${esc(x.name)}</button>`).join('')}<button class="chip" data-act="newChild">+ Çocuk ekle</button></div></div>`:''}
  <div class="hd" id="home-s"><h2>Ana ekranı kişiselleştir</h2></div><div class="card"><div class="list">${order.map((k,i)=>`<div class="it" style="cursor:default;align-items:center"><input type="checkbox" data-homeon="${k}" ${off.includes(k)?'':'checked'} style="width:22px;height:22px" aria-label="${esc(HOME_CARDS[k])} göster"><span class="tx"><b>${esc(HOME_CARDS[k])}</b></span><button class="ib" data-act="homeMove" data-k="${k}" data-d="-1" aria-label="Yukarı" ${i?'':'disabled'} style="transform:rotate(90deg)">${ic('back')}</button><button class="ib" data-act="homeMove" data-k="${k}" data-d="1" aria-label="Aşağı" style="transform:rotate(-90deg)" ${i===order.length-1?'disabled':''}>${ic('back')}</button></div>`).join('')}</div></div>
  <div class="hd" id="notif-s"><h2>Bildirimler ve hatırlatmalar</h2></div><div class="card">${[['vaccine','Aşı tarihleri'],['visit','Doktor kontrolleri'],['event','Takvim etkinlikleri'],['care','Bakım hatırlatmaları'],['measure','Ölçüm hatırlatmaları'],['sleep','Uyku rutini'],['teeth','Diş fırçalama'],['activity','Günlük etkinlik'],['task','Saatli görevler']].map(([k,l])=>`<label class="row" style="min-height:44px"><input type="checkbox" data-notif="${k}" ${N[k]===false?'':'checked'} style="width:22px;height:22px"> ${esc(l)}</label>`).join('')}
    <div class="fr" style="margin-top:10px"><div class="f"><label for="ntime">Günlük hatırlatma saati</label><input class="inp" id="ntime" type="time" value="${esc(N.careTime||'09:00')}"></div><div class="f"><label for="nlead">Aşı/kontrol için kaç gün önce</label><input class="inp" id="nlead" type="number" min="0" max="30" value="${esc(N.lead??3)}"></div></div><div class="fr"><div class="f"><label for="nteeth">Diş fırçalama saatleri</label><input class="inp" id="nteeth" placeholder="08:00, 20:00" value="${esc(N.teethTimes||'08:00, 20:00')}"></div><div class="f"><label for="nact">Günlük etkinlik saati</label><input class="inp" id="nact" type="time" value="${esc(N.actTime||'17:00')}"></div></div>
    <button class="btn sm" data-act="saveNotif">Kaydet</button> <button class="btn sm" data-act="askNotif">Tarayıcı bildirimlerine izin ver</button>
    <p class="note" style="margin-top:10px"><b>Bildirim durumu:</b> ${esc(notifState())}</p></div>
  <div class="hd"><h2>Günlük hedefler</h2></div><div class="card"><div class="row"><label for="wt" class="sp">Günlük sıvı hedefi (ml, 0 = kapalı)</label><input class="inp" id="wt" type="number" min="0" max="4000" style="width:120px" value="${esc(S.waterTarget??Calc.waterTarget())}"><button class="btn sm" data-act="saveWater">Kaydet</button></div></div>
  <div class="hd" id="data-s"><h2>Veri yönetimi</h2></div><div class="card"><p class="muted small">Tüm kayıtlar tarih ve saatle saklanır; geçmiş kayıtlar düzenlenebilir ve silinebilir.</p>
    <div class="row" style="margin-top:10px"><button class="btn" data-act="backup">${ic('download')} Yedek al (JSON)</button><label class="btn">${ic('upload')} Yedekten geri yükle<input type="file" id="restore" accept="application/json,.json" hidden></label><button class="btn" data-act="xlsx">${ic('download')} Excel</button></div>
    <div class="f" style="margin-top:12px"><label for="csvT">CSV olarak dışa aktar</label><div class="row"><select class="inp" id="csvT" style="flex:1">${Export.types().map(t=>`<option value="${t}">${esc(TYPES[t].label)}</option>`).join('')}</select><button class="btn" data-act="csvSel">CSV</button></div></div>
    <p class="small muted">Yedek dosyası fotoğrafların kendisini değil, bağlantılarını içerir. Fotoğraflar bu uygulamanın güvenli deposunda kalır.</p></div>
  <div class="hd"><h2>Güvenlik ve gizlilik</h2></div><div class="card"><ul style="margin:0;padding-left:20px"><li>Giriş Claude hesabınızla yapılır; sayfa yalnızca sizin paylaştığınız kişilere açıktır.</li><li>Veriler şifreli bağlantı (HTTPS) üzerinden aktarılır ve bu uygulamaya özel veritabanında saklanır.</li><li>Fotoğraf ve videolar uygulamanın deposunda tutulur; paylaşmadığınız kişiler göremez.</li><li>Kişisel veriler üçüncü taraflarla paylaşılmaz, reklam veya analiz için kullanılmaz. Asistan kullanıldığında yalnızca sorunuz ve kayıt özeti yanıt üretmek için Claude'a gönderilir.</li><li>KVKK kapsamındaki haklarınız için verilerinizi istediğiniz an dışa aktarabilir veya silebilirsiniz.</li></ul>
    <p class="small muted" style="margin-top:8px">Depolama: ${Store.mode==='cloud'?'paylaşılan bulut veritabanı (çevrimdışıyken kayıtlar cihazda bekler, bağlantı gelince eşitlenir)':'yalnızca bu cihaz (tarayıcı belleği)'}. Toplam ${[...Store.recs.values()].filter(r=>!r._del).length} kayıt.</p>
    ${c&&App.role()==='ebeveyn'?`<button class="btn dan" style="margin-top:10px" data-act="wipe">${esc(gen(c.name))} tüm verilerini sil</button>`:''}</div>
  <p class="small muted" style="text-align:center;margin-top:20px">Büyüyoruz · Sadece büyümesini takip etme, büyürken yanında ol.</p>`},
  after(m,arg){if(arg){const el=$('#'+arg+'-s');el?.scrollIntoView()}
    for(const cb of $$('[data-homeon]',m))cb.addEventListener('change',async()=>{const off=new Set(App.settings().homeOff||[]);cb.checked?off.delete(cb.dataset.homeon):off.add(cb.dataset.homeon);await App.setSettings({homeOff:[...off]})});
    $('#restore')?.addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const j=JSON.parse(await f.text());const recs=Array.isArray(j)?j:j.records;if(!Array.isArray(recs)||j.app&&j.app!=='buyuyorum')throw new Error('Geçersiz yedek dosyası');if(!await confirmBox(`${recs.length} kayıt geri yüklenecek. Aynı kimlikli kayıtlar yedekteki haliyle değiştirilir; diğer kayıtlarınız korunur.`,'Geri yükle'))return;const n=await Store.importMany(recs);toast(`${n} kayıt geri yüklendi`)}catch(err){toast('Yüklenemedi: '+err.message,4000)}})}};
ACT.homeMove=async d=>{const S=App.settings();const o=(S.home||Object.keys(HOME_CARDS)).filter(k=>HOME_CARDS[k]);for(const k of Object.keys(HOME_CARDS))if(!o.includes(k))o.push(k);const i=o.indexOf(d.k),j=i+ +d.d;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];await App.setSettings({home:o})};
ACT.saveNotif=async()=>{const n={};for(const cb of $$('[data-notif]'))n[cb.dataset.notif]=cb.checked;n.careTime=$('#ntime').value||'09:00';n.lead=Math.max(0,Math.min(30,parseInt($('#nlead').value)||0));const tt=$('#nteeth').value.split(/[,; ]+/).filter(Boolean);if(tt.some(x=>!/^([01]?\d|2[0-3]):[0-5]\d$/.test(x)))return toast('Diş fırçalama saatlerini SS:DD biçiminde, virgülle ayırarak yazın.');n.teethTimes=tt.map(x=>x.padStart(5,'0')).join(', ');n.actTime=$('#nact').value||'17:00';await App.setSettings({notif:n});toast('Bildirim ayarları kaydedildi')};
ACT.askNotif=async()=>{try{if(!window.Notification)throw 0;const p=await Notification.requestPermission();App.renderView();toast(p==='granted'?'Bildirimlere izin verildi':'Tarayıcı bildirim izni verilmedi; hatırlatmalar uygulama içinde gösterilecek.',4000)}catch{toast('Bu ortam tarayıcı bildirimlerini desteklemiyor; hatırlatmalar uygulama içinde gösterilir.',4000)}};
ACT.saveWater=async()=>{await App.setSettings({waterTarget:Math.max(0,Math.min(4000,parseInt($('#wt').value)||0))});toast('Hedef kaydedildi')};
ACT.csvSel=()=>Export.csv($('#csvT').value);
ACT.wipe=async()=>{const c=App.child;const s=Sheet.open(`<div class="sh"><h2>Tüm verileri sil</h2></div><div class="sb"><p>${esc(gen(c.name))} profili ve tüm kayıtları (uyku, beslenme, sağlık, anılar…) kalıcı olarak silinecek. Önce yedek almanızı öneririz.</p><div class="f"><label for="wc">Onaylamak için çocuğun adını yazın: <b>${esc(c.name)}</b></label><input class="inp" id="wc" autocomplete="off"></div></div><div class="sf"><button class="btn" data-x="0">Vazgeç</button><button class="btn dan" data-x="1">Kalıcı olarak sil</button></div>`);
  s.addEventListener('click',async e=>{const b=e.target.closest('[data-x]');if(!b)return;if(b.dataset.x==='0')return Sheet.close();if($('#wc',s).value.trim()!==c.name)return toast('Ad eşleşmiyor.');Sheet.close();const recs=[...Store.recs.values()].filter(r=>r.cid===c.id);toast('Siliniyor…');for(const r of recs)await Store.del(r);await Store.del(c);LS.set('by_cid','');App.cid=null;App.go('home');toast('Veriler silindi')})};

// Ay seçicileri ve rapor tarih alanları
document.addEventListener('change',e=>{const t=e.target;if(t.id==='monthSel')App.go('memories-month-'+t.value);if(t.id==='repMonth')App.go('reports-month-'+t.value);if(t.id==='repDay'&&t.value)App.go('reports--'+t.value)});

function notifState(){const p=window.Notification?Notification.permission:'none';const base='Hatırlatmalar yalnızca uygulama açıkken gösterilir; uygulama kapalıyken telefonunuza bildirim gönderilemez. Takvimde ve ana ekranda her zaman görünür.';
  return (p==='granted'?'Tarayıcı bildirim izni verildi. ':p==='denied'?'Tarayıcı bildirim izni reddedilmiş; hatırlatmalar uygulama içinde gösterilir. ':p==='none'?'Bu ortam tarayıcı bildirimlerini desteklemiyor; hatırlatmalar uygulama içinde gösterilir. ':'Tarayıcı bildirim izni henüz istenmedi. ')+base}
