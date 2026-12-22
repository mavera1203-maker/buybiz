// Büyüyoruz 2. sürüm: akıllı ana ekran, Gelişim Merkezi, Ebeveyn Akademisi, Etkinlik kütüphanesi, Profil,
// belirti günlüğü, diş hekimi, sağlık belgeleri, veri kontrolü ve örnek profil.
'use strict';

// ---------- Yeni kayıt türleri ----------
Object.assign(TYPES,{
  skst:{label:'Beceri durumu',ic:'star',c:'c-play',
    fields:()=>[{k:'st',l:'Durum',t:'chip1',o:Object.entries(SK_STATUS).map(([k,v])=>[k,v[0]]),req:1},{k:'date',l:'Tarih',t:'date',req:1},{k:'note',l:'Gözlem notu',t:'textarea'},{k:'sk',t:'text',l:'',when:()=>false}],
    def:()=>({date:today()}),
    row:r=>({t:`${SKILLS.find(s=>s.id===r.sk)?.t||'Beceri'}: ${SK_STATUS[r.st]?.[0]||''}`,s:r.note||'',rt:fD(r.date)})},
  tooth:{label:'Diş',ic:'tooth',c:'c-care',
    fields:()=>[{k:'date',l:'Çıktığı tarih',t:'date',req:1},{k:'note',l:'Not',t:'text',ph:'Huzursuzluk, ateş vb.'},{k:'t',t:'text',l:'',when:()=>false}],
    def:()=>({date:today()}),
    row:r=>({t:`${toothName(r.t)} çıktı`,s:r.note||'',rt:fD(r.date)})},
  symptom:{label:'Belirti',ic:'therm',c:'c-health',
    fields:()=>[{k:'at',l:'Zaman',t:'dt',req:1},{k:'symptoms',l:'Belirtiler',t:'chips',o:SYMPTOMS,req:1},{k:'level',l:'Şiddet',t:'chip1',o:['Hafif','Orta','Belirgin']},{k:'ill',l:'İlgili hastalık kaydı',t:'sel',o:illOpts()},{k:'note',l:'Not',t:'textarea'},{k:'i',t:'info',l:EMERGENCY}],
    def:()=>({at:nowDT()}),
    row:r=>({t:(r.symptoms||[]).join(', '),s:[r.level,r.note].filter(Boolean).join(' · '),rt:fT(r.at)})},
  doc:{label:'Sağlık belgesi',ic:'book',c:'c-health',
    fields:()=>[{k:'photos',l:'Belge fotoğrafları',t:'photos',req:1},{k:'title',l:'Başlık',t:'text',req:1,ph:'Örn. Kan tahlili sonucu'},{k:'kind',l:'Tür',t:'chip1',o:['Rapor','Tahlil','Reçete','Aşı kartı','Görüntüleme','Epikriz','Diğer']},{k:'date',l:'Tarih',t:'date',req:1},{k:'note',l:'Not',t:'textarea'}],
    def:()=>({date:today()}),
    row:r=>({t:r.title,s:r.kind||'',rt:fD(r.date)})},
  actdef:{label:'Kendi etkinliğiniz',ic:'play',c:'c-play',
    fields:()=>[{k:'t',l:'Etkinlik adı',t:'text',req:1},{k:'c',l:'Kategori',t:'sel',o:Object.entries(ACT_CATS),req:1},{k:'min',l:'En küçük yaş',unit:'ay',t:'num',min:0,max:144,half:1,req:1},{k:'max',l:'En büyük yaş',unit:'ay',t:'num',min:0,max:144,half:1,req:1},{k:'dur',l:'Tahmini süre',t:'text',ph:'15 dk'},{k:'mat',l:'Gerekli malzemeler',t:'text'},{k:'stepsTxt',l:'Uygulama adımları (her satıra bir adım)',t:'textarea',req:1},{k:'skill',l:'Geliştirdiği beceriler',t:'text'},{k:'role',l:'Ebeveynin rolü',t:'text'},{k:'safe',l:'Güvenlik uyarısı',t:'text'}],
    pre:o=>{if(o.min>o.max)throw new Error('En küçük yaş, en büyük yaştan büyük olamaz.');return o},
    def:()=>({min:12,max:72,dur:'15 dk'}),
    row:r=>({t:r.t,s:`${ACT_CATS[r.c]||''} · ${r.min}–${r.max} ay`,rt:''})},
});
const toothName=t=>{for(const row of [...TEETH.ust,...TEETH.alt])if(row[0]===t)return (t[0]==='U'?'Üst ':'Alt ')+row[1].toLocaleLowerCase('tr-TR');return 'Diş'};
// Kelime türü ve ebeveyn bilgileri gibi alan eklemeleri
{const wf=TYPES.word.fields;TYPES.word.fields=()=>{const f=wf();f.splice(1,0,{k:'kind',l:'Tür',t:'chip1',o:['Kelime','İki kelime','Cümle']});return f};
 TYPES.word.row=r=>({t:`“${r.word}”`,s:[r.kind,r.note].filter(Boolean).join(' · '),rt:fD(r.date)});
 const cf=TYPES.child.fields;TYPES.child.fields=()=>[...cf(),{k:'ped',l:'Çocuk doktoru / aile hekimi',t:'text'},{k:'mother',l:'Anne adı',t:'text',half:1},{k:'father',l:'Baba adı',t:'text',half:1},{k:'parentNote',l:'Ebeveyn notu (isteğe bağlı)',t:'textarea'},{k:'pinfo',t:'info',l:'Yalnızca ihtiyaç duyduğunuz bilgileri girin. Tüm alanlar isteğe bağlıdır (ad, doğum tarihi ve cinsiyet hariç).'}];
 const of=TYPES.obs.fields;TYPES.obs.fields=()=>{const f=of();f.splice(2,0,{k:'sk',l:'İlgili beceri',t:'sel',o:SKILLS.map(s=>[s.id,`${DEV_AREAS[s.a].t}: ${s.t}`])});return f};
}
// Tarih doğrulama: gelecek tarih ve doğumdan önceki tarih engellenir
const PAST={sleep:['start','end'],meal:['at'],water:['at'],care:['at'],act:['at'],fever:['at'],med:['at'],obs:['at'],measure:['at'],vaccine:['date'],visit:[],illness:['start','end'],ms:['date'],word:['date'],tooth:['date'],skst:['date'],symptom:['at'],memory:['date:nobirth'],cloth:['buy:nobirth'],doc:['date:nobirth'],child:['birth:nobirth'],pnote:['at:nobirth']};
for(const [t,ks] of Object.entries(PAST)){const T=TYPES[t];if(!T?.fields)continue;const f0=T.fields;T.fields=v=>f0(v).map(f=>{const m=ks.find(k=>k.split(':')[0]===f.k);return m?{...f,past:m.includes('nobirth')?'nobirth':1}:f})}

// ---------- Bakım türleri ----------
Object.assign(CARE_KINDS,{sacbakim:{label:'Saç bakımı (tarama, yağ)',every:0,ic:'scissors'},cilt:{label:'Cilt bakımı (nemlendirme)',every:0,ic:'drop'},kiyafet:{label:'Kıyafet değişimi',every:0,ic:'shirt'}});

// ---------- Beceri durumu ----------
const Skill={
  hist(id){return [...Store.all('skst').filter(r=>r.sk===id),...Store.all('obs').filter(r=>r.sk===id)].sort((a,b)=>(recDate(b)+(b.ca||'')).localeCompare(recDate(a)+(a.ca||'')))},
  cur(id){const l=Store.all('skst').filter(r=>r.sk===id).sort((a,b)=>(b.date+(b.ca||'')).localeCompare(a.date+(a.ca||'')));return l[0]||null},
  st(id){return this.cur(id)?.st||'yok'},
  expect(s,m){return s.e.find(e=>m>=e[0]&&m<e[1])||null},
  pill(st){const v=SK_STATUS[st]||SK_STATUS.yok;return `<span class="pill ${v[1]}">${esc(v[0])}</span>`},
};
ACT.skSet=async d=>{if(Skill.st(d.sk)===d.st&&Skill.cur(d.sk)?.date===today())return;await Store.save('skst',{sk:d.sk,st:d.st,date:today()});toast('Durum kaydedildi: '+SK_STATUS[d.st][0])};

// ---------- Gelişim Merkezi ----------
App.views.dev={title:'Gelişim Merkezi',render(arg){
  arg=arg||'';if(arg.startsWith('sk-'))return this.skill(arg.slice(3));if(arg==='teeth')return this.teeth();if(DEV_AREAS[arg])return this.area(arg);
  const c=App.child;const lm=Store.all('measure').sort(by('at',-1))[0];
  return `<h1>Gelişim Merkezi</h1><p class="muted">${esc(c.name)} · ${esc(ageLong(c.birth))}. Becerileri “Kazanıldı”, “Gelişiyor” ya da “Henüz gözlemlenmedi” olarak izleyin.</p>
  <div class="grid" style="margin-top:14px">${Object.entries(DEV_AREAS).map(([k,a])=>{const l=SKILLS.filter(s=>s.a===k);const kaz=l.filter(s=>Skill.st(s.id)==='kaz').length,gel=l.filter(s=>Skill.st(s.id)==='gel').length;
    return `<button class="tile ${a.c}" data-act="go" data-r="dev-${k}"><span class="ic">${ic(a.ic)}</span><b>${esc(a.t)}</b><small>${l.length} beceri · ${kaz} kazanıldı · ${gel} gelişiyor</small><span class="bar" style="background:var(--card)"><i style="width:${l.length?(kaz+gel*.5)/l.length*100:0}%"></i></span></button>`}).join('')}</div>
  <div class="hd"><h2>Ölçüm ve kayıtlar</h2></div><div class="menu-grid">${[['growth','Boy, kilo, baş çevresi','ruler'],['dev-teeth','Diş gelişimi','tooth'],['milestones','Yaşa göre kontrol listesi','list'],['milestones','Kelime dağarcığı','word'],['memories-timeline','Zaman çizelgesi','clock'],['memories-month','Aylık gelişim özeti','book'],['reports','Gelişim raporları','chart'],['health','Sağlık ve aşılar','heart']].map(([r,l,i])=>`<button class="tile c-mem" data-act="go" data-r="${r}"><span class="ic">${ic(i)}</span><b>${l}</b></button>`).join('')}</div>
  <div class="hd"><h2>Son ölçüm</h2></div><div class="card">${lm?Growth.summary(lm):'<div class="empty">Henüz ölçüm yok. <button class="btn ghost sm" data-act="new" data-type="measure">Ölçüm ekle</button></div>'}</div>
  <div class="hd"><h2>Son güncellenen beceriler</h2></div><div class="card">${listHtml(Store.all('skst').sort((a,b)=>(b.date+(b.ca||'')).localeCompare(a.date+(a.ca||''))).slice(0,6),{empty:'Henüz beceri durumu girilmedi. Bir alan seçerek başlayın.'})}</div>
  <p class="note" style="margin-top:12px">Bu sınıflandırmalar ebeveyn gözlemidir; tıbbi değerlendirme ya da gelişim tanısı değildir. Endişeniz varsa çocuk doktorunuzla konuşun.</p>`},
  area(k){const a=DEV_AREAS[k];const m=ageMonths(App.child.birth);const l=SKILLS.filter(s=>s.a===k);
    return `<div class="row"><button class="ib" data-act="go" data-r="dev" aria-label="Geri">${ic('back')}</button><h1 class="sp">${esc(a.t)}</h1></div>
    <div class="tabs" style="margin:10px 0">${Object.entries(DEV_AREAS).map(([x,v])=>`<button class="chip ${x===k?'on':''}" data-act="go" data-r="dev-${x}">${esc(v.t)}</button>`).join('')}</div>
    <div class="list card">${l.map(s=>{const e=Skill.expect(s,m);const st=Skill.st(s.id);return `<button class="it" data-act="go" data-r="dev-sk-${s.id}"><span class="ic ${a.c}">${ic(st==='kaz'?'check':a.ic)}</span><span class="tx"><b>${esc(s.t)}</b><small>${esc(e?e[2]:s.d)}</small></span><span class="rt">${Skill.pill(st)}</span></button>`}).join('')}</div>
    <p class="note" style="margin-top:12px">Yaş beklentileri CDC/AAP gelişim basamakları ve WHO verilerinden derlenmiş genel aralıklardır; her çocuğun hızı farklıdır.</p>`},
  skill(id){const s=SKILLS.find(x=>x.id===id);if(!s)return '<div class="empty">Beceri bulunamadı.</div>';const a=DEV_AREAS[s.a];const m=ageMonths(App.child.birth);const cur=Skill.cur(id);const st=cur?.st||'yok';const art=ACADEMY.find(x=>x.id===s.art);const h=Skill.hist(id);
    return `<div class="row"><button class="ib" data-act="go" data-r="dev-${s.a}" aria-label="Geri">${ic('back')}</button><div class="sp"><small class="muted">${esc(a.t)}</small><h1 style="font-size:26px">${esc(s.t)}</h1></div></div>
    <div class="card" style="margin-top:12px"><p>${esc(s.d)}</p><div class="hd" style="margin-top:12px"><h3 class="sp">Şu anki durum</h3>${Skill.pill(st)}</div>
    <div class="seg wrap">${Object.entries(SK_STATUS).map(([k,v])=>`<button class="${st===k?'on':''}" data-act="skSet" data-sk="${id}" data-st="${k}">${esc(v[0])}</button>`).join('')}</div>
    <p class="small muted" style="margin-top:6px">${cur?`Son güncelleme ${esc(fD(cur.date))} · ${esc(Names.name(cur.by))}`:'Henüz durum girilmedi.'}</p></div>
    <div class="hd"><h2>Yaşa göre gelişim beklentisi</h2></div><div class="card">${s.e.map(e=>`<div class="row" style="padding:6px 0;${m>=e[0]&&m<e[1]?'font-weight:700':''}"><span class="pill ${m>=e[0]&&m<e[1]?'b':''}" style="min-width:86px;text-align:center">${e[0]}–${e[1]} ay</span><span class="sp">${esc(e[2])}</span></div>`).join('')}
      <p class="small muted" style="margin-top:6px">${esc(App.child.name)} şu an ${fN(m,0)} aylık. Aralıklar genel bilgidir; tanı amacı taşımaz.</p></div>
    <div class="hd"><h2>Nasıl desteklenebilir?</h2></div><div class="card"><p>${esc(s.s)}</p><p style="margin-top:8px"><b>Evde örnek:</b> ${esc(s.x)}</p><div class="row" style="margin-top:10px">${s.m?`<button class="btn sm" data-act="go" data-r="${s.m}">${ic('chart')} İlgili kayıtlar</button>`:''}${art?`<button class="btn sm" data-act="go" data-r="guide-${art.id}">${ic('book')} Rehber: ${esc(art.t)}</button>`:''}<button class="btn sm" data-act="go" data-r="play">${ic('play')} Etkinlikler</button></div></div>
    <div class="hd"><h2>Gözlem kaydı ve geçmiş</h2><button class="btn ghost sm" data-act="new" data-type="obs" data-pre='${esc(JSON.stringify({sk:id,area:{fiz:'motor',dil:'dil',bil:'bilissel',sos:'sosyal',mot:'motor',oz:'motor'}[s.a],at:nowDT()}))}'>${ic('plus')} Gözlem</button></div><div class="card">${listHtml(h,{date:true,empty:'Henüz gözlem yok. Gördüğünüz her küçük ilerlemeyi not edin.'})}</div>`},
  teeth(){const got={};for(const r of Store.all('tooth'))got[r.t]=r;const m=ageMonths(App.child.birth);const n=Object.keys(got).length;
    const cell=([k,nm,a,b])=>{const r=got[k];const due=m>=a&&!r;return `<button class="tooth ${r?'on':''} ${due?'due':''}" ${r?`data-act="open" data-type="tooth" data-id="${esc(r.id)}"`:`data-act="new" data-type="tooth" data-pre='${esc(JSON.stringify({t:k,date:today()}))}'`} title="${esc(nm)}: ${a}-${b} ay" aria-label="${esc((k[0]==='U'?'Üst ':'Alt ')+nm)}${r?', çıktı '+esc(fD(r.date)):''}">${ic('tooth')}<small>${a}-${b}</small></button>`};
    return `<div class="row"><button class="ib" data-act="go" data-r="dev" aria-label="Geri">${ic('back')}</button><h1 class="sp">Diş gelişimi</h1><span class="pill g">${n}/20 süt dişi</span></div>
    <div class="card" style="margin-top:12px"><p class="small muted">Üst çene</p><div class="teeth">${TEETH.ust.map(cell).join('')}</div><div style="height:12px"></div><div class="teeth">${TEETH.alt.map(cell).join('')}</div><p class="small muted">Alt çene · Dişlerin altındaki sayılar olağan çıkış aralığıdır (ay). Çıkan dişe dokunup tarihini girin.</p></div>
    <p class="note" style="margin-top:12px">${esc(TEETH_SOURCE)} 18 aylık olduğu halde hiç diş çıkmadıysa diş hekiminize danışın.</p>
    <div class="hd"><h2>Diş kayıtları</h2></div><div class="card">${listHtml(Store.all('tooth').sort(by('date',-1)),{empty:'Henüz diş kaydı yok.'})}</div>
    <div class="row" style="margin-top:12px"><button class="btn" data-act="go" data-r="guide-dis">${ic('book')} Diş sağlığı rehberi</button><button class="btn" data-act="go" data-r="health-dental">${ic('steth')} Diş hekimi kontrolleri</button></div>`}};

// ---------- Ebeveyn Akademisi ----------
App.views.guide={title:'Ebeveyn Akademisi',cat:'',all:false,q:'',render(arg){
  if(arg&&ACADEMY.find(a=>a.id===arg))return this.article(ACADEMY.find(a=>a.id===arg));
  const m=ageMonths(App.child.birth);const list=this.filter();
  return `<h1>Ebeveyn Akademisi</h1><p class="muted">Güvenilir kaynaklara dayanan, uygulanabilir rehberler. Kanıta dayalı bilgiler ile uygulama önerileri ayrı gösterilir.</p>
  <div class="f" style="margin-top:12px"><input class="inp" id="gq" type="search" placeholder="Konu ara: uyku, diş, öfke…" value="${esc(this.q)}" aria-label="Rehberde ara"></div>
  <div class="row"><button class="chip ${this.all?'':'on'}" data-act="gAge" data-v="0">${esc(gen(App.child.name))} yaşına uygun (${fN(m,0)} ay)</button><button class="chip ${this.all?'on':''}" data-act="gAge" data-v="1">Tüm yaşlar</button></div>
  <div class="tabs" style="margin-top:10px"><button class="chip ${!this.cat?'on':''}" data-act="gCat" data-v="">Tümü</button>${Object.entries(ACAD_CATS).map(([k,l])=>`<button class="chip ${this.cat===k?'on':''}" data-act="gCat" data-v="${k}">${esc(l)}</button>`).join('')}</div>
  <div id="glist" style="margin-top:12px">${this.listHtml(list)}</div>`},
  filter(){const m=ageMonths(App.child.birth);const q=trLower(this.q).trim();return ACADEMY.filter(a=>(this.all||(m>=a.min&&m<=a.max))&&(!this.cat||a.c===this.cat)&&(!q||trLower(a.t+' '+a.s+' '+a.why+' '+a.todo.join(' ')).includes(q)))},
  listHtml(l){return l.length?`<div class="grid">${l.map(a=>`<button class="card art" data-act="go" data-r="guide-${a.id}"><span class="pill b">${esc(ACAD_CATS[a.c])}</span><h3 style="margin-top:8px">${esc(a.t)}</h3><p class="small muted">${esc(a.s)}</p></button>`).join('')}</div>`:'<div class="empty">Bu filtreyle makale bulunamadı. “Tüm yaşlar”ı deneyin.</div>'},
  article(a){const m=ageMonths(App.child.birth);const sec=(t,b,cls='')=>`<section class="card ${cls}" style="margin-top:12px"><h3>${t}</h3>${b}</section>`;const ul=l=>`<ul style="margin:6px 0 0;padding-left:20px">${l.map(x=>`<li style="margin-bottom:4px">${esc(x)}</li>`).join('')}</ul>`;
    const rel=SKILLS.filter(s=>s.art===a.id).slice(0,4);
    return `<div class="row"><button class="ib" data-act="go" data-r="guide" aria-label="Geri">${ic('back')}</button><span class="pill b">${esc(ACAD_CATS[a.c])}</span></div>
    <h1 style="margin-top:10px">${esc(a.t)}</h1><p style="font-size:18px;margin-top:8px">${esc(a.s)}</p>
    ${sec('Neden önemli? <span class="pill g">Kanıta dayalı bilgi</span>',`<p>${esc(a.why)}</p>`)}
    ${sec('Yaşa göre değerlendirme <span class="pill g">Kanıta dayalı bilgi</span>',a.ages.map(g=>`<div class="row" style="padding:6px 0;${m>=g[0]&&m<g[1]?'font-weight:700':''}"><span class="pill ${m>=g[0]&&m<g[1]?'b':''}" style="min-width:86px;text-align:center">${g[0]}–${g[1]} ay</span><span class="sp">${esc(g[2])}</span></div>`).join('')+`<p class="small muted" style="margin-top:6px">Vurgulanan satır ${esc(gen(App.child.name))} yaş dönemidir.</p>`)}
    ${sec('Ebeveyn ne yapmalı? <span class="pill s">Uygulama önerisi</span>',ul(a.todo))}
    ${sec('Evde uygulanabilecek örnekler <span class="pill s">Uygulama önerisi</span>',ul(a.ex))}
    ${sec('Dikkat edilmesi gerekenler',ul(a.warn))}
    ${sec('Ne zaman uzmana başvurulmalı?',ul(a.exp),'c-health')}
    ${rel.length?sec('İlgili beceriler',`<div class="chips" style="margin-top:6px">${rel.map(s=>`<button class="chip" data-act="go" data-r="dev-sk-${s.id}">${esc(s.t)}</button>`).join('')}</div>`):''}
    ${sec('Kaynaklar',ul(a.src)+`<p class="small muted" style="margin-top:8px">İçerik güncelleme: ${CONTENT_UPDATED}. Bu rehber genel bilgilendirme amaçlıdır; çocuğunuza özel tıbbi değerlendirmenin yerini tutmaz.</p>`)}`},
  after(m){const q=$('#gq',m);q?.addEventListener('input',()=>{this.q=q.value;$('#glist').innerHTML=this.listHtml(this.filter())})}};
ACT.gAge=d=>{App.views.guide.all=d.v==='1';App.renderView()};ACT.gCat=d=>{App.views.guide.cat=d.v;App.renderView()};
const Tip={today(){const m=ageMonths(App.child.birth);const l=ACADEMY.filter(a=>m>=a.min&&m<=a.max);if(!l.length)return null;return l[daysBetween('2024-01-01',today())%l.length]}};

// ---------- Etkinlik kütüphanesi ----------
Play.all=function(){const base=ACTIVITIES.map(a=>({...a,c:ACT_CAT_MAP[a.id]||'zeka'}));const own=Store.all('actdef').map(r=>({id:'u:'+r.id,rid:r.id,c:r.c,t:r.t,min:+r.min||0,max:+r.max||144,skill:r.skill||'',mat:r.mat||'—',dur:r.dur||'',steps:String(r.stepsTxt||'').split('\n').map(s=>s.trim()).filter(Boolean),role:r.role||'',safe:r.safe||'',own:1}));return [...base,...ACTIVITIES2,...own]};
Play.forAge=function(m){return this.all().filter(a=>m>=a.min&&m<=a.max)};
Play.daily=function(d=today()){const m=ageMonths(App.child.birth,d);const l=this.forAge(m);if(!l.length)return null;const n=daysBetween('2024-01-01',d);return l[((n*7)%l.length+l.length)%l.length]};
Play.doneCount=function(id){return Store.all('act').filter(r=>r.aid===id).length};
Play.doneToday=function(id){return Store.all('act').some(r=>r.aid===id&&dOf(r.at)===today())};
Play.card=function(a,compact){const n=this.doneCount(a.id);const dt=this.doneToday(a.id);return `<div class="card actc"><div class="row"><span class="pill b">${esc(ACT_CATS[a.c]||'')}</span><span class="pill">${a.min}–${a.max} ay</span>${a.dur?`<span class="pill">${esc(a.dur)}</span>`:''}${a.own?'<span class="pill s">Sizin eklediğiniz</span>':''}${dt?'<span class="pill g">Bugün yapıldı</span>':''}</div>
  <h3 style="margin-top:8px;font-size:18px">${esc(a.t)}</h3>${a.skill?`<p class="small"><b>Geliştirdiği beceriler:</b> ${esc(a.skill)}</p>`:''}
  ${compact?`<details><summary>Uygulama adımları ve malzemeler</summary>`:''}<p class="small" style="margin-top:6px"><b>Gerekli malzemeler:</b> ${esc(a.mat)}</p><ol class="ol" style="margin:8px 0">${a.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${a.role?`<p class="small"><b>Ebeveynin rolü:</b> ${esc(a.role)}</p>`:''}${a.safe&&a.safe!=='—'?`<p class="small warnline"><b>Güvenlik:</b> ${esc(a.safe)}</p>`:''}${compact?'</details>':''}
  <div class="row" style="margin-top:10px"><button class="btn ${dt?'':'pri'} sm" data-act="actDone" data-id="${esc(a.id)}">${ic('check')} ${dt?'Tekrar yaptık':'Tamamlandı'}</button>${n?`<span class="small muted">${n} kez yapıldı</span>`:''}${a.own?`<button class="btn ghost sm" data-act="open" data-type="actdef" data-id="${esc(a.rid)}">Düzenle</button>`:''}</div></div>`};
ACT.actDone=d=>{const a=Play.all().find(x=>x.id===d.id);if(!a)return;openRec('act',null,{title:a.t,area:CAT_TO_AREA[a.c]||'zihinsel',cat:a.c,aid:a.id,at:nowDT(),dur:parseInt(a.dur)||null})};
App.views.play={title:'Etkinlikler',cat:'',all:false,render(){
  const m=ageMonths(App.child.birth);const d=Play.daily();const src=this.all?Play.all():Play.forAge(m);const list=src.filter(a=>!this.cat||a.c===this.cat);
  const hist=Store.all('act').sort(by('at',-1));const wk=lastNDays(7);const wkn=hist.filter(r=>wk.includes(dOf(r.at))).length;
  const loved={};for(const r of hist)if(r.rating==='Çok sevdi'||r.rating==='Sevdi')loved[r.title]=(loved[r.title]||0)+(r.rating==='Çok sevdi'?2:1);
  return `<div class="row"><h1 class="sp">Etkinlikler</h1><button class="btn sm" data-act="new" data-type="actdef">${ic('plus')} Etkinlik ekle</button></div><p class="muted">${esc(App.child.name)} için yaşına uygun ${Play.forAge(m).length} etkinlik. Amaç birlikte kaliteli zaman.</p>
  <div class="hd"><h2>Günün etkinliği</h2><button class="btn ghost sm" data-act="go" data-r="assistant-plan">${ic('sparkle')} Günlük plan</button></div>${d?Play.card(d):'<div class="empty">Bu yaş için öneri bulunamadı.</div>'}
  <div class="g3" style="margin-top:12px"><div class="card stat"><small>Bu hafta</small><b>${wkn}</b><small>etkinlik</small></div><div class="card stat"><small>Toplam</small><b>${hist.length}</b><small>tamamlandı</small></div><div class="card stat"><small>En sevdiği</small><b style="font-size:15px">${esc(Object.entries(loved).sort((a,b)=>b[1]-a[1])[0]?.[0]||'—')}</b></div></div>
  <div class="hd"><h2>Kütüphane</h2><label class="row small"><input type="checkbox" id="pall" ${this.all?'checked':''} style="width:20px;height:20px"> Tüm yaşlar</label></div>
  <div class="tabs"><button class="chip ${!this.cat?'on':''}" data-act="pCat" data-v="">Tümü</button>${Object.entries(ACT_CATS).map(([k,l])=>`<button class="chip ${this.cat===k?'on':''}" data-act="pCat" data-v="${k}">${esc(l)} (${src.filter(a=>a.c===k).length})</button>`).join('')}</div>
  <div class="grid" style="margin-top:12px">${list.map(a=>Play.card(a,true)).join('')||'<div class="empty">Bu kategoride yaşa uygun etkinlik yok. “Tüm yaşlar”ı açın ya da kendi etkinliğinizi ekleyin.</div>'}</div>
  <div class="hd"><h2>Etkinlik geçmişi</h2></div><div class="card">${listHtml(hist.slice(0,25),{date:true,empty:'Henüz tamamlanan etkinlik yok.'})}</div>`},
  after(m){$('#pall',m)?.addEventListener('change',e=>{this.all=e.target.checked;App.renderView()})}};
ACT.pCat=d=>{App.views.play.cat=d.v;App.renderView()};

// ---------- Akıllı ana ekran ----------
const SUGGEST=m=>[
 ['read','Birlikte kitap okuyun (10 dk)','book',d=>Calc.logsOn('act',d).some(r=>r.area==='kitap'||/kitap|okuma|hikâye/i.test(r.title||''))],
 ['move','15 dakika hareket oyunu oynayın','play',d=>Calc.logsOn('act',d).some(r=>['fiziksel','disari'].includes(r.area)||['hareket','dis'].includes(r.cat))],
 ['teeth',m<6?'Diş etlerini nemli bezle silin':'Diş fırçalama rutinini uygulayın','tooth',d=>Calc.logsOn('care',d).some(r=>r.kind==='dis')],
 ['word',m<12?'Yüz yüze “sohbet” edin, seslerine karşılık verin':'Yeni bir kelime öğretin','word',d=>Store.all('word').some(r=>r.date===d)],
 ['sleep','Günlük uyku kaydını tamamlayın','moon',d=>Store.all('sleep').some(r=>r.end&&dOf(r.end)===d)],
 ['out','Dışarıda zaman geçirin','sun',d=>Calc.logsOn('act',d).some(r=>r.area==='disari'||r.cat==='dis')]];
ACT.sug=async d=>{const ex=Store.all('done').find(r=>r.task==='sug:'+d.k&&r.d===d.d);if(ex)return Store.del(ex);await Store.save('done',{task:'sug:'+d.k,d:d.d,at:nowDT()})};
const HOME_V2={summary:'Bugünkü gelişim özeti',growth:'Son boy ve kilo',sleep:'Uyku özeti',food:'Beslenme özeti',activity:'Günün etkinliği',tip:'Günün ebeveyn bilgisi',upcoming:'Yaklaşan aşı ve randevular',care:'Bekleyen bakım görevleri',suggest:'Günlük öneriler',shortcuts:'Kısayollar',memories:'Son anılar'};
for(const k of Object.keys(HOME_CARDS))delete HOME_CARDS[k];Object.assign(HOME_CARDS,HOME_V2);
const STALE_H=16;
const staleSleep=()=>{const a=Calc.activeSleep();return a&&mins(a.start,nowDT())>STALE_H*60?a:null};
App.views.home={title:'Ana sayfa',render(){
  const c=App.child,t=today();const S=App.settings();let order=(S.home||[]).filter(k=>HOME_CARDS[k]);for(const k of Object.keys(HOME_CARDS))if(!order.includes(k))order.push(k);order=order.filter(k=>!(S.homeOff||[]).includes(k));
  const m=ageMonths(c.birth);const h=new Date().getHours();const me=Store.all('member').find(x=>x.uid===Store.me)?.label;const greet=(h<6?'İyi geceler':h<11?'Günaydın':h<17?'İyi günler':h<22?'İyi akşamlar':'İyi geceler')+(me?', '+me:'');
  const ph=(c.photos||[]).find(x=>x.k!=='v');const ag=diffYMD(c.birth,t);const isB=c.birth.slice(5)===t.slice(5)&&c.birth<t;
  let o=`${c.sample?sampleBanner():''}<section class="hero2"><div class="row" style="gap:16px;align-items:center"><div class="ph">${ph?`<img src="${esc(Media.url(ph))}" alt="">`:esc(c.name[0])}</div><div class="sp"><p class="small">${esc(greet)} · ${esc(TRD[new Date().getDay()])}, ${esc(fD(t))}</p><h1>${esc(c.name)}</h1><p class="age">${ag.y?`<b>${ag.y}</b> yıl `:''}<b>${ag.m}</b> ay <b>${ag.d}</b> gün</p></div></div>
  <p style="margin-top:10px">${esc(c.name)} bugün ${esc(ageShort(c.birth))}. ${esc(CHEERS[daysBetween(c.birth,t)%CHEERS.length])}</p></section>`;
  if(isB)o+=`<section class="card c-play" style="margin-top:12px"><div class="row">${ic('gift')}<b class="sp">İyi ki doğdun ${esc(c.name)}! Bugün ${ag.y}. yaş günü.</b><button class="btn pri sm" data-act="go" data-r="memories-birthday">Anı sunumu</button></div></section>`;
  const ss=staleSleep();if(ss)o+=`<button class="note warn" style="border:0;width:100%;text-align:left;margin-top:12px" data-act="open" data-type="sleep" data-id="${esc(ss.id)}">${esc(fDT(ss.start))} tarihinde başlayan uyku kaydı hâlâ açık görünüyor. Uyanma saatini girmek için dokunun.</button>`;
  const W=Rem.missing();
  for(const k of order){
    if(k==='summary'){const obs=Calc.logsOn('obs',t),sk=Store.all('skst').filter(r=>r.date===t),wd=Store.all('word').filter(r=>r.date===t),ms=Store.all('ms').filter(r=>r.date===t),ac=Calc.logsOn('act',t);const items=[...ms.map(x=>'Kazanım: '+x.title),...sk.map(x=>TYPES.skst.row(x).t),...wd.map(x=>'Yeni kelime: “'+x.word+'”'),...obs.map(x=>'Gözlem: '+x.text),...ac.map(x=>'Etkinlik: '+x.title)];
      o+=`<div class="hd"><h2>Bugünkü gelişim özeti</h2><button class="btn ghost sm" data-act="go" data-r="dev">Gelişim</button></div><div class="card">${items.length?`<ul style="margin:0;padding-left:20px">${items.slice(0,6).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p class="muted">Bugün henüz gelişim kaydı yok.</p>`}<div class="row" style="margin-top:10px"><button class="btn sm" data-act="new" data-type="obs">${ic('eye')} Gözlem</button><button class="btn sm" data-act="new" data-type="word">${ic('word')} Kelime</button><button class="btn sm" data-act="go" data-r="dev">${ic('star')} Beceri güncelle</button></div>${W.length?W.map(([x,r])=>`<button class="note warn" data-act="go" data-r="${r}" style="border:0;text-align:left;margin-top:8px;width:100%">${esc(x)}</button>`).join(''):''}</div>`}
    if(k==='growth'){const lm=Store.all('measure').sort(by('at',-1))[0];o+=`<div class="hd"><h2>Son boy ve kilo</h2><button class="btn ghost sm" data-act="go" data-r="growth">Grafikler</button></div><div class="card">${lm?Growth.summary(lm):`<div class="empty">Henüz ölçüm yok. <button class="btn ghost sm" data-act="new" data-type="measure">Ölçüm ekle</button></div>`}</div>`}
    if(k==='sleep'){const sp=Calc.sleepSplit(t);const a=Calc.activeSleep();const ls=Calc.lastSleep();const norm=Calc.sleepNorm(m);
      o+=`<div class="hd"><h2>Uyku</h2><button class="btn ghost sm" data-act="go" data-r="sleep">Uyku merkezi</button></div><div class="card"><div class="row"><div class="sp"><div class="big-n">${fDur(sp.night+sp.day)}</div><small class="muted">Bugün toplam · gece ${fDur(sp.night)} · gündüz ${fDur(sp.day)}${norm?` · önerilen ${norm[2]}–${norm[3]} sa`:''}</small><br><small class="muted">${a&&!ss?`Şu an uyuyor (${fT(a.start)}'dan beri)`:ls?`Son uyanış: ${esc(relDay(ls.end))} ${fT(ls.end)}`:'Henüz uyku kaydı yok'}</small></div><button class="btn pri" data-act="quick" data-q="sleepToggle">${ic(a?'sun':'moon')} ${a?'Uyandı':'Uyudu'}</button></div></div>`}
    if(k==='food'){const meals=Calc.logsOn('meal',t);const g=uniq(meals.flatMap(x=>x.groups||[]));const wt=Calc.water(t),tg=Calc.waterTarget();
      o+=`<div class="hd"><h2>Beslenme</h2><button class="btn ghost sm" data-act="go" data-r="food">Beslenme merkezi</button></div><div class="card"><div class="row"><div class="sp"><b>${meals.length} öğün</b> · <b>${fN(wt,0)} ml</b> sıvı${tg?` / ${tg} ml`:''}<br><small class="muted">${meals.length?esc(meals.map(x=>`${x.meal}: ${(x.foods||[]).slice(0,3).join(', ')}`).join(' · ')):'Henüz öğün kaydı yok'}</small>${g.length?`<br><small class="muted">${g.length} besin grubu: ${esc(g.join(', '))}</small>`:''}</div></div>${tg?`<div class="bar" style="margin:10px 0"><i style="width:${Math.min(100,wt/tg*100)}%"></i></div>`:''}<div class="row" style="margin-top:8px"><button class="btn sm" data-act="new" data-type="meal">${ic('food')} Öğün</button><button class="btn sm" data-act="quick" data-q="water200">${ic('drop')} +200 ml su</button></div></div>`}
    if(k==='activity'){const a=Play.daily();if(a)o+=`<div class="hd"><h2>Günün etkinliği</h2><button class="btn ghost sm" data-act="go" data-r="play">Etkinlikler</button></div>${Play.card(a,true)}`}
    if(k==='tip'){const a=Tip.today();if(a)o+=`<div class="hd"><h2>Günün ebeveyn bilgisi</h2></div><button class="card tipc" data-act="go" data-r="guide-${a.id}"><span class="pill b">${esc(ACAD_CATS[a.c])}</span><p style="font-size:17px;font-weight:600;margin-top:8px">${esc(a.tip)}</p><small class="muted">Devamını oku: ${esc(a.t)} →</small></button>`}
    if(k==='upcoming'){const l=Rem.upcoming(20).filter(r=>['vaccine','visit','event','birthday'].includes(r.cat)).slice(0,5);o+=`<div class="hd"><h2>Yaklaşan aşı ve randevular</h2><button class="btn ghost sm" data-act="go" data-r="calendar">Takvim</button></div><div class="card">${remHtml(l,'Yaklaşan aşı veya randevu yok.')}</div>`}
    if(k==='care'){const due=[];for(const [ck,v] of Object.entries(CARE_KINDS)){const ev=Calc.careEvery(ck);if(!ev)continue;const l=Calc.lastCare(ck);const d=l?addDays(dOf(l.at),ev):null;if(d&&d<=t)due.push([ck,v.label,d<t?`${-daysBetween(t,d)} gün gecikti`:'Bugün'])}const tk=Tasks.forDay(t).filter(x=>!x.done);
      o+=`<div class="hd"><h2>Bekleyen bakım görevleri</h2><button class="btn ghost sm" data-act="go" data-r="care">Bakım</button></div><div class="card">${due.length?`<div class="list">${due.map(([ck,l,s])=>`<button class="it" data-act="quick" data-q="care:${ck}"><span class="ic c-care">${ic(CARE_KINDS[ck].ic)}</span><span class="tx"><b>${esc(l)}</b><small>${esc(s)} · kaydetmek için dokunun</small></span></button>`).join('')}</div>`:'<p class="muted">Zamanı gelen bakım işlemi yok.</p>'}${tk.length?`<button class="btn ghost sm" data-act="go" data-r="today" style="margin-top:6px">${tk.length} günlük görev bekliyor →</button>`:''}</div>`}
    if(k==='suggest'){const sg=SUGGEST(m);const dn=sg.map(([key,,,f])=>f(t)||Store.all('done').some(r=>r.task==='sug:'+key&&r.d===t));
      o+=`<div class="hd"><h2>Bugün için öneriler</h2><span class="pill">${dn.filter(Boolean).length}/${sg.length}</span></div><p class="small muted" style="margin:-4px 0 8px">Zorunlu değil; yalnızca fikir. Yaptıklarınızı işaretleyebilirsiniz.</p><div class="tasks compact">${sg.map(([key,l,i],j)=>`<button class="task ${dn[j]?'done':''}" data-act="sug" data-k="${key}" data-d="${t}" aria-pressed="${dn[j]}"><span class="ck">${dn[j]?ic('check'):''}</span><span class="t">${esc(l)}</span></button>`).join('')}</div>`}
    if(k==='shortcuts')o+=`<div class="hd"><h2>Kısayollar</h2></div><div class="menu-grid sc">${[['today','Günlük takip','list','c-mem'],['calendar','Takvim','cal','c-sleep'],['sleep','Uyku','moon','c-sleep'],['food','Beslenme','food','c-food'],['care','Bakım','bath','c-care'],['health','Sağlık','heart','c-health'],['memories','Anılar','camera','c-mem'],['reports','Raporlar','chart','c-care']].map(([r,l,i,cl])=>`<button class="tile ${cl}" data-act="go" data-r="${r}"><span class="ic">${ic(i)}</span><b>${l}</b></button>`).join('')}</div>`;
    if(k==='memories'){const ms=Store.all('memory').sort(by('date',-1)).slice(0,4);o+=`<div class="hd"><h2>Son anılar</h2><button class="btn ghost sm" data-act="go" data-r="memories">Albüm</button></div>${ms.length?`<div class="mgrid">${ms.map(memCard).join('')}</div>`:`<div class="empty">İlk anınızı ekleyin. <button class="btn ghost sm" data-act="new" data-type="memory">Anı ekle</button></div>`}`}
  }
  return o+`<p style="margin-top:22px;text-align:center"><button class="btn ghost sm" data-act="go" data-r="settings-home">Ana ekranı düzenle</button></p>`}};

// ---------- Profil ----------
App.views.profile={title:'Profil',render(){
  const c=App.child;const lh=Calc.lastMeasure('height'),lw=Calc.lastMeasure('weight');const vp=Calc.vaccinePlan();const done=vp.filter(v=>v.rec).length;const ag=diffYMD(c.birth,today());const issues=DataCheck.run();
  return `${c.sample?sampleBanner():''}<div class="card profile"><div class="row" style="gap:16px">${avatar(c,84)}<div class="sp"><h1 style="font-size:26px">${esc(c.name)} ${esc(c.surname||'')}</h1><p class="muted">${ag.y} yıl ${ag.m} ay ${ag.d} gün · ${esc(c.sex||'')}</p></div><button class="btn sm" data-act="open" data-type="child" data-id="${esc(c.id)}">${ic('edit')} Düzenle</button></div>
  <dl class="kv" style="margin-top:14px"><dt>Doğum</dt><dd>${esc(fD(c.birth))}${c.btime?' · '+esc(c.btime):''}</dd><dt>Doğum ölçüleri</dt><dd>${esc([c.bh&&fN(c.bh)+' cm',c.bw&&fN(c.bw,2)+' kg'].filter(Boolean).join(' · ')||'—')}</dd><dt>Güncel boy</dt><dd>${lh?`${fN(lh.height)} cm <small class="muted">(${esc(fDs(lh.at))})</small>`:'—'}</dd><dt>Güncel kilo</dt><dd>${lw?`${fN(lw.weight,2)} kg <small class="muted">(${esc(fDs(lw.at))})</small>`:'—'}</dd><dt>Kan grubu</dt><dd>${esc(c.blood||'—')}</dd><dt>Alerjiler</dt><dd>${esc((c.allergies||[]).join(', ')||'Belirtilmedi')}</dd><dt>Sağlık bilgileri</dt><dd>${esc(c.chronic||'—')}</dd><dt>Aşılar</dt><dd><button class="btn ghost sm" style="padding:0;min-height:0" data-act="go" data-r="health-vaccines">${done}/${vp.length} takvim aşısı kayıtlı →</button></dd><dt>Çocuk doktoru</dt><dd>${esc(c.ped||'—')}</dd><dt>Ebeveynler</dt><dd>${esc([c.mother,c.father].filter(Boolean).join(', ')||'—')}</dd></dl></div>
  <div class="hd"><h2>Çocuklar</h2><button class="btn ghost sm" data-act="newChild">${ic('plus')} Çocuk ekle</button></div><div class="card"><div class="list">${App.children().map(x=>`<button class="it" data-act="setChild" data-id="${esc(x.id)}">${avatar(x,40)}<span class="tx"><b>${esc(x.name)} ${esc(x.surname||'')}${x.sample?' · örnek':''}</b><small>${esc(ageShort(x.birth))}</small></span><span class="rt">${x.id===App.cid?'<span class="pill g">Seçili</span>':''}</span></button>`).join('')}</div>
   ${App.children().some(x=>x.sample)?'':`<button class="btn ghost sm" style="margin-top:8px" data-act="sampleCreate">Örnek profille dene</button><small class="muted"> Gerçek kayıtlarınızdan ayrı bir “Örnek Çocuk” profili oluşturur; tek dokunuşla silinebilir.</small>`}</div>
  <div class="hd"><h2>Veri kontrolü</h2><span class="pill ${issues.length?'r':'g'}">${issues.length?issues.length+' uyarı':'Sorun yok'}</span></div><div class="card">${issues.length?`<div class="list">${issues.map(i=>`<button class="it" ${i.rec?`data-act="open" data-type="${i.rec.type}" data-id="${esc(i.rec.id)}"`:''}><span class="ic c-health">${ic('bell')}</span><span class="tx"><b>${esc(i.t)}</b><small>${esc(i.s)}</small></span></button>`).join('')}</div>`:'<p class="muted">Kayıtlarda tarih veya ölçüm tutarsızlığı bulunmadı.</p>'}</div>
  <div class="hd"><h2>Tüm bölümler</h2></div><div class="menu-grid">${[['today','Günlük takip','list','c-mem'],['calendar','Takvim','cal','c-sleep'],['sleep','Uyku','moon','c-sleep'],['food','Beslenme','food','c-food'],['care','Hijyen ve bakım','bath','c-care'],['health','Sağlık ve aşılar','heart','c-health'],['growth','Boy ve kilo','ruler','c-health'],['memories','Anılar ve albüm','camera','c-mem'],['wardrobe','Gardırop','shirt','c-food'],['reports','Raporlar','chart','c-care'],['assistant','Ebeveyn asistanı','sparkle','c-play'],['search','Arama','search','c-mem'],['family','Aile paylaşımı','users','c-care'],['settings','Ayarlar ve yedek','gear','c-mem']].map(([r,l,i,cl])=>`<button class="tile ${cl}" data-act="go" data-r="${r}"><span class="ic">${ic(i)}</span><b>${l}</b></button>`).join('')}</div>`}};
App.views.menu=App.views.profile;

// ---------- Veri kontrolü ----------
const DataCheck={run(){const c=App.child;const o=[];const t=today();
  const ss=staleSleep();if(ss)o.push({t:'Açık kalmış uyku kaydı',s:`${fDT(ss.start)} başlangıçlı uyku bitirilmemiş.`,rec:ss});
  for(const v of Calc.vaccinePlan())if(v.rec){if(v.rec.date<c.birth)o.push({t:`${v.name} (${v.dose}) tarihi doğumdan önce`,s:fD(v.rec.date),rec:v.rec});else if(daysBetween(v.due,v.rec.date)>365)o.push({t:`${v.name} (${v.dose}) tarihi kontrol edilmeli`,s:`Kayıt ${fD(v.rec.date)}, önerilen ${fD(v.due)}. Yıl yanlış girilmiş olabilir.`,rec:v.rec})}
  for(const ty of ['measure','ms','word','tooth','skst','vaccine'])for(const r of Store.all(ty)){const d=dOf(recDate(r));if(d&&d<c.birth&&ty!=='vaccine')o.push({t:`${TYPES[ty].label} tarihi doğumdan önce`,s:fD(d),rec:r});if(d>t)o.push({t:`${TYPES[ty].label} tarihi ileri bir tarih`,s:fD(d),rec:r})}
  const ms=Store.all('measure').sort(by('at'));for(let i=1;i<ms.length;i++){const a=ms[i-1],b=ms[i];if(a.height!=null&&b.height!=null&&b.height<a.height-1.5)o.push({t:'Boy ölçümü öncekinden kısa',s:`${fD(a.at)}: ${a.height} cm → ${fD(b.at)}: ${b.height} cm`,rec:b});if(a.weight!=null&&b.weight!=null&&b.weight<a.weight*.85)o.push({t:'Kiloda belirgin düşüş',s:`${a.weight} kg → ${b.weight} kg. Ölçüm doğruysa doktorunuza danışın.`,rec:b})}
  return o}};

// ---------- Örnek profil ----------
function sampleBanner(){return `<div class="note" style="margin-bottom:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b class="sp">Bu bir örnek profildir. Kayıtları gerçek verilerinizden ayrı tutulur.</b><button class="btn sm dan" data-act="sampleDelete">Örnek profili sil</button></div>`}
ACT.sampleCreate=async()=>{if(!App.can('write','child'))return toast('Yetkiniz yok.');toast('Örnek profil hazırlanıyor…',4000);const t=today();const birth=addDays(t,-610);
  const c=await Store.save('child',{name:'Örnek Çocuk',birth,sex:'Kız',bw:3.2,bh:49,sample:true,allergies:[]});const cid=c.id;const S=(ty,o)=>Store.save(ty,{...o,cid});
  for(const [d,h,w,hc] of [[birth,49,3.2,34],[addDays(birth,61),57.5,5.4,38.5],[addDays(birth,183),66,7.4,42.5],[addDays(birth,365),74.5,9.1,45.5],[addDays(birth,550),81,10.6,47]])await S('measure',{at:d,height:h,weight:w,head:hc,note:'Örnek veri'});
  for(let i=0;i<10;i++){const d=addDays(t,-i);await S('sleep',{start:addDays(d,-1)+'T20:4'+(i%5),end:d+'T07:0'+(i%6),at:addDays(d,-1)+'T20:4'+(i%5),kind:'Gece',wakeups:i%3,quality:'İyi'});await S('sleep',{start:d+'T13:00',end:d+'T14:3'+(i%5),at:d+'T13:00',kind:'Gündüz'});
    await S('meal',{at:d+'T08:30',meal:'Kahvaltı',foods:['Yumurta','Peynir','Domates'],groups:['Yumurta','Süt ürünleri','Sebze'],amount:'Çoğunu'});await S('meal',{at:d+'T12:30',meal:'Öğle yemeği',foods:['Mercimek çorbası','Ekmek'],groups:['Baklagil','Tahıl'],amount:'Yarısını'});
    await S('water',{at:d+'T11:00',drink:'Su',ml:300});await S('care',{at:d+'T20:00',kind:'dis'});if(i%2===0)await S('care',{at:d+'T19:30',kind:'banyo'});}
  await S('act',{at:t+'T10:00',title:'Top yuvarlama',area:'fiziksel',cat:'hareket',aid:'a8',dur:15,rating:'Çok sevdi'});
  await S('skst',{sk:'fiz-hareket',st:'kaz',date:addDays(t,-60)});await S('skst',{sk:'dil-kelime',st:'gel',date:addDays(t,-5)});await S('word',{word:'top',date:addDays(t,-30),kind:'Kelime'});
  await S('memory',{title:'Parkta ilk kaydırak',date:addDays(t,-12),cat:'Günlük an',desc:'Örnek anı'});
  for(const x of DEFAULT_TASKS)await S('task',{...x,freq:'Günlük'});
  App.setChild(cid);App.go('home');toast('Örnek profil oluşturuldu')};
ACT.sampleDelete=async()=>{const c=App.child;if(!c?.sample)return;if(!await confirmBox('Örnek profil ve tüm örnek kayıtları silinecek. Gerçek kayıtlarınız etkilenmez.','Sil',true))return;const recs=[...Store.recs.values()].filter(r=>r.cid===c.id);for(const r of recs)await Store.del(r);await Store.del(c);LS.set('by_cid','');App.cid=null;App.pickChild();App.go('home');toast('Örnek profil silindi')};

// ---------- Sağlık eklemeleri ----------
Object.assign(App.views.health,{
  symptoms(){const l=Store.all('symptom').sort(by('at',-1));const since=addDays(today(),-13);const cnt={};for(const r of l.filter(x=>dOf(x.at)>=since))for(const s of r.symptoms||[])cnt[s]=(cnt[s]||0)+1;
    return `<div class="row"><button class="btn pri" data-act="new" data-type="symptom">${ic('plus')} Belirti kaydet</button><button class="btn" data-act="new" data-type="fever">${ic('therm')} Ateş ölçümü</button></div>
    <p class="note" style="margin-top:12px">Belirti günlüğü, doktorunuza seyri anlatmanızı kolaylaştırır; teşhis aracı değildir. ${esc(EMERGENCY)}</p>
    <div class="hd"><h2>Son 14 gün</h2></div><div class="card">${Object.keys(cnt).length?`<div class="chips">${Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([s,n])=>`<span class="chip on">${esc(s)} · ${n}</span>`).join('')}</div>`:'<p class="muted">Son 14 günde belirti kaydı yok.</p>'}</div>
    <div class="hd"><h2>Tüm belirti kayıtları</h2></div><div class="card">${listHtml(l.slice(0,40),{date:true,empty:'Henüz belirti kaydı yok.'})}</div>`},
  dental(){const v=Store.all('visit').filter(r=>/diş/i.test((r.spec||'')+' '+(r.reason||''))).sort(by('date',-1));const ev=Store.all('event').filter(e=>e.kind==='Diş kontrolü').sort(by('date',-1));const n=Store.all('tooth').length;const m=ageMonths(App.child.birth);
    return `<div class="row"><button class="btn pri" data-act="new" data-type="visit" data-pre='${esc(JSON.stringify({spec:'Diş Hekimi',reason:'Diş kontrolü',date:nowDT()}))}'>${ic('plus')} Diş hekimi muayenesi</button><button class="btn" data-act="new" data-type="event" data-pre='${esc(JSON.stringify({kind:'Diş kontrolü',title:'Diş hekimi kontrolü',date:today()}))}'>${ic('cal')} Kontrol planla</button><button class="btn" data-act="go" data-r="dev-teeth">${ic('tooth')} Diş tablosu (${n}/20)</button></div>
    <p class="note" style="margin-top:12px">${m<12?'İlk diş hekimi ziyareti ilk diş çıktığında ya da en geç 1 yaşında önerilir (AAPD, AAP).':'Süt dişi döneminde genellikle 6 ayda bir diş hekimi kontrolü önerilir (AAPD). Florürlü macun miktarı: 3 yaşa kadar pirinç tanesi, 3–6 yaş bezelye tanesi kadar (AAP, ADA).'}</p>
    <div class="hd"><h2>Planlanan kontroller</h2></div><div class="card">${ev.length?`<div class="list">${ev.map(e=>`<button class="it" data-act="open" data-type="event" data-id="${esc(e.id)}"><span class="ic c-care">${ic('cal')}</span><span class="tx"><b>${esc(e.title)}</b><small>${esc(fD(e.date))}${e.time?' · '+esc(e.time):''}</small></span><span class="rt">${esc(relDay(e.date))}</span></button>`).join('')}</div>`:'<p class="muted">Planlanmış diş kontrolü yok.</p>'}</div>
    <div class="hd"><h2>Diş hekimi muayeneleri</h2></div><div class="card">${listHtml(v,{empty:'Henüz diş hekimi kaydı yok.'})}</div>`},
  docs(){const l=Store.all('doc').sort(by('date',-1));const vp=Store.all('vaccine').filter(r=>(r.photos||[]).length),vs=Store.all('visit').filter(r=>(r.photos||[]).length);
    return `<div class="row"><button class="btn pri" data-act="new" data-type="doc">${ic('plus')} Belge ekle</button></div><p class="note" style="margin-top:12px">Belgeler yalnızca bu profile erişimi olan aile üyelerince görülebilir. Gereksiz kişisel bilgi içeren belgeleri yüklemeyin.</p>
    <div class="hd"><h2>Sağlık belgeleri</h2></div><div class="card">${listHtml(l,{empty:'Henüz belge yok. Tahlil, rapor, reçete veya aşı kartı fotoğrafı ekleyebilirsiniz.'})}</div>
    ${vp.length+vs.length?`<div class="hd"><h2>Aşı ve muayene kayıtlarındaki ekler</h2></div><div class="card">${listHtml([...vp,...vs],{})}</div>`:''}`},
});

// ---------- Beslenme ve uyku rehberleri ----------
function FoodGuide(){const m=ageMonths(App.child.birth);const sn=SNACKS.filter(x=>m>=x[0]);const al=(App.child.allergies||[]);const arts=['ekgida','secici','ogun','bogulma'].map(id=>ACADEMY.find(a=>a.id===id)).filter(Boolean);
  return `${al.length?`<div class="note warn">Kayıtlı alerjiler: <b>${esc(al.join(', '))}</b>. Bu besinleri içeren öneriler kendiliğinden ayıklanmaz; menüleri bu gözle inceleyin.</div>`:''}
  <div class="note" style="margin-top:8px">Besin alerjisi, özel beslenme gereksinimi, kilo alımında durma ya da yutma güçlüğü varsa öneriler yerine çocuk doktoru ve diyetisyenin planını izleyin.</div>
  <div class="hd"><h2>Öğün düzeni ve yaklaşım</h2></div><div class="grid">${arts.map(a=>`<button class="card art" data-act="go" data-r="guide-${a.id}"><span class="pill b">${esc(ACAD_CATS[a.c])}</span><h3 style="margin-top:8px">${esc(a.t)}</h3><p class="small muted">${esc(a.s)}</p></button>`).join('')}</div>
  <div class="hd"><h2>Sağlıklı atıştırmalıklar</h2><small class="muted">${fN(m,0)} aya uygun</small></div><div class="card"><div class="list">${sn.map(x=>`<div class="it"><span class="ic c-food">${ic('food')}</span><span class="tx"><b>${esc(x[1])}</b><small>${esc(x[2])} · ${x[0]}+ ay</small></span></div>`).join('')}</div><p class="small muted" style="margin-top:8px">5 yaşın altında bütün üzüm, bütün fındık-fıstık, sert çiğ sebze ve patlamış mısır boğulma riski taşır (AAP).</p></div>
  <div class="hd"><h2>Sebze ve meyveyi sevdirmek</h2><span class="pill s">Uygulama önerisi</span></div><div class="card"><ul style="margin:0;padding-left:20px">${VEG_TIPS.map(x=>`<li style="margin-bottom:4px">${esc(x)}</li>`).join('')}</ul></div>`}
{const r0=App.views.sleep.render;App.views.sleep.render=function(arg){const h=r0.call(this,arg);const arts=['uykuihtiyac','rutin','guvenliuyku'].map(id=>ACADEMY.find(a=>a.id===id)).filter(a=>a);const ss=staleSleep();
  return (ss?`<button class="note warn" style="border:0;width:100%;text-align:left;margin-bottom:12px" data-act="open" data-type="sleep" data-id="${esc(ss.id)}">${esc(fDT(ss.start))} başlangıçlı uyku kaydı ${Math.round(mins(ss.start,nowDT())/60)} saattir açık. Uyanma saatini girmek ya da silmek için dokunun.</button>`:'')+h+`<div class="hd"><h2>Uyku rehberi</h2></div><div class="grid">${arts.map(a=>`<button class="card art" data-act="go" data-r="guide-${a.id}"><span class="pill b">${esc(ACAD_CATS[a.c])}</span><h3 style="margin-top:8px">${esc(a.t)}</h3><p class="small muted">${esc(a.s)}</p></button>`).join('')}</div>`}}
