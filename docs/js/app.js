// Büyüyoruz — uygulama kabuğu, kayıt türleri, ana ekran, günlük takip, takvim, hatırlatmalar.
'use strict';
const SLEEP_ROUTINE=['Banyo','Pijama','Diş fırçalama','Kitap','Ninni','Masaj','Süt','Sessiz oyun'];
const SLEEP_ISSUES=['Uykuya dalmada zorluk','Sık uyanma','Kabus/gece korkusu','Diş çıkarma','Hastalık','Horlama','Erken uyanma','Ağlama'];
const SLEEP_Q=['Çok iyi','İyi','Orta','Huzursuz','Kötü'];
const ACT_AREAS_ALL={...ACT_AREAS,kitap:'Kitap okuma',disari:'Dışarıda zaman'};
const SYMPTOMS=['Ateş','Öksürük','Burun akıntısı','Boğaz ağrısı','Kusma','İshal','Döküntü','Kulak ağrısı','Halsizlik','İştahsızlık','Karın ağrısı','Huzursuzluk'];
const hist=(type,k)=>()=>{const c={};for(const r of Store.all(type))for(const x of [].concat(r[k]||[]))if(x)c[x]=(c[x]||0)+1;return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(e=>e[0])};
const illOpts=()=>Store.all('illness').sort(by('start',-1)).map(i=>[i.id,`${i.title||'Hastalık'} (${fDs(i.start)})`]);

// ---------- Kayıt türleri ----------
const TYPES={
  sleep:{label:'Uyku',ic:'moon',c:'c-sleep',
    fields:()=>[{k:'start',l:'Uykuya başlama',t:'dt',req:1},{k:'end',l:'Uyanma',t:'dt',help:'Uyku sürüyorsa boş bırakın.'},{k:'kind',l:'Uyku türü',t:'chip1',o:['Gece','Gündüz']},{k:'wakeups',l:'Gece uyanma sayısı',t:'num',min:0,max:30,half:1,step:1},{k:'quality',l:'Uyku kalitesi',t:'chip1',o:SLEEP_Q},{k:'routine',l:'Uyku öncesi rutin',t:'chips',o:SLEEP_ROUTINE},{k:'issues',l:'Yaşanan sorunlar',t:'chips',o:SLEEP_ISSUES},{k:'note',l:'Ebeveyn notu',t:'textarea'}],
    pre:o=>{if(o.end&&o.end<=o.start)throw new Error('Uyanma saati başlangıçtan sonra olmalı.');if(o.end&&mins(o.start,o.end)>20*60)throw new Error('Uyku süresi 20 saati geçemez; saatleri kontrol edin.');if(!o.kind){const h=+o.start.slice(11,13);o.kind=(h>=19||h<6)?'Gece':'Gündüz'}o.at=o.start;o.min=o.end?mins(o.start,o.end):null;return o},
    def:()=>({start:nowDT()}),
    row:r=>({t:`${r.kind||'Uyku'} uykusu`,s:`${fT(r.start)} – ${r.end?fT(r.end):'sürüyor'}${r.quality?' · '+r.quality:''}${r.wakeups?` · ${r.wakeups} uyanma`:''}`,rt:r.end?fDur(r.min??mins(r.start,r.end)):'Sürüyor'})},
  meal:{label:'Öğün',ic:'food',c:'c-food',
    fields:()=>[{k:'at',l:'Öğün saati',t:'dt',req:1},{k:'meal',l:'Öğün',t:'chip1',o:MEALS,req:1},{k:'foods',l:'Yiyecekler',t:'tags',o:hist('meal','foods'),req:1},{k:'groups',l:'Besin grupları',t:'chips',o:FOOD_GROUPS},{k:'amount',l:'Tüketilen miktar',t:'chip1',o:AMOUNTS},{k:'appetite',l:'İştah durumu',t:'chip1',o:APPETITE},{k:'liked',l:'Sevdikleri',t:'tags',o:hist('meal','liked')},{k:'disliked',l:'Sevmedikleri',t:'tags',o:hist('meal','disliked')},{k:'newFoods',l:'İlk kez denenen besinler',t:'tags'},{k:'reaction',l:'Alerji veya olumsuz reaksiyon',t:'textarea',ph:'Kızarıklık, kusma, ishal vb. Belirgin reaksiyonlarda doktorunuza başvurun.'},{k:'note',l:'Ebeveyn açıklaması',t:'textarea'}],
    def:()=>{const h=new Date().getHours();return{at:nowDT(),meal:h<10?'Kahvaltı':h<12?'Ara öğün':h<15?'Öğle yemeği':h<18?'Ara öğün':h<21?'Akşam yemeği':'Gece'}},
    row:r=>({t:r.meal||'Öğün',s:(r.foods||[]).join(', ')+(r.reaction?' · ⚠ reaksiyon':''),rt:`${fT(r.at)}${r.amount?'<br>'+esc(r.amount):''}`})},
  water:{label:'Sıvı',ic:'drop',c:'c-sleep',
    fields:()=>[{k:'at',l:'Saat',t:'dt',req:1},{k:'drink',l:'İçecek',t:'chip1',o:DRINKS,req:1},{k:'ml',l:'Miktar',unit:'ml',t:'num',req:1,min:1,max:3000}],
    def:()=>({at:nowDT(),drink:'Su'}),
    row:r=>({t:r.drink||'Su',s:'',rt:`${fT(r.at)} · ${fN(r.ml,0)} ml`})},
  care:{label:'Bakım',ic:'bath',c:'c-care',
    fields:()=>[{k:'at',l:'Tarih ve saat',t:'dt',req:1},{k:'kind',l:'Bakım işlemi',t:'sel',o:Object.entries(CARE_KINDS).map(([k,v])=>[k,v.label]),req:1},
      {k:'earinfo',t:'info',l:EAR_NOTE,when:o=>o.kind==='kulak'},
      {k:'diaper',l:'Bez durumu',t:'chip1',o:['Islak','Kirli','Islak + kirli','Kuru'],when:o=>o.kind==='bez'},
      {k:'toilet',l:'Tuvalet',t:'chip1',o:['Başarılı','Denedi','Kaza'],when:o=>o.kind==='tuvalet'},
      {k:'products',l:'Kullanılan ürünler',t:'tags',o:hist('care','products'),when:o=>['banyo','sacyikama','sackesim','dis'].includes(o.kind)},
      {k:'skin',l:'Gözlem (cilt, saç derisi, kulak, ağız)',t:'text',when:o=>['banyo','sacyikama','sackesim','kulak','dis','burun'].includes(o.kind),ph:'Ciltte kızarıklık, saç derisinde kepek, kulakta akıntı vb.'},
      {k:'note',l:'Ebeveyn notu',t:'textarea'}],
    def:()=>({at:nowDT()}),
    row:r=>({t:CARE_KINDS[r.kind]?.label||'Bakım',s:[r.diaper,r.toilet,(r.products||[]).join(', '),r.skin].filter(Boolean).join(' · '),rt:fT(r.at),ic:CARE_KINDS[r.kind]?.ic})},
  act:{label:'Aktivite',ic:'play',c:'c-play',
    fields:()=>[{k:'at',l:'Tarih ve saat',t:'dt',req:1},{k:'title',l:'Aktivite',t:'text',req:1,list:()=>uniq([...ACTIVITIES.map(a=>a.t),...hist('act','title')()])},{k:'area',l:'Alan',t:'sel',o:Object.entries(ACT_AREAS_ALL)},{k:'dur',l:'Süre',unit:'dk',t:'num',min:0,max:600,half:1},{k:'rating',l:'Nasıl buldu?',t:'chip1',o:['Çok sevdi','Sevdi','Kararsız','Sevmedi']},{k:'note',l:'Not',t:'textarea'}],
    def:()=>({at:nowDT()}),
    row:r=>({t:r.title,s:[ACT_AREAS_ALL[r.area],r.rating].filter(Boolean).join(' · '),rt:`${fT(r.at)}${r.dur?'<br>'+r.dur+' dk':''}`})},
  fever:{label:'Ateş ölçümü',ic:'therm',c:'c-health',
    fields:()=>[{k:'at',l:'Ölçüm zamanı',t:'dt',req:1},{k:'temp',l:'Vücut ısısı',unit:'°C',t:'num',req:1,min:34,max:43,step:.1},{k:'method',l:'Ölçüm yeri',t:'chip1',o:['Koltuk altı','Kulak','Alın','Ağız','Makat']},{k:'ill',l:'İlgili hastalık kaydı',t:'sel',o:illOpts()},{k:'note',l:'Not',t:'textarea'},{k:'i',t:'info',l:'3 aydan küçük bebekte 38°C ve üzeri ateş, nöbet, nefes darlığı, döküntü ya da uyandırmakta güçlük varsa vakit kaybetmeden acil servise başvurun (112).'}],
    def:()=>({at:nowDT()}),
    row:r=>({t:`${fN(r.temp)} °C`,s:r.method||'',rt:fT(r.at)})},
  med:{label:'İlaç kaydı',ic:'pill',c:'c-health',
    fields:()=>[{k:'at',l:'Veriliş zamanı',t:'dt',req:1},{k:'name',l:'İlaç adı',t:'text',req:1,list:hist('med','name')},{k:'dose',l:'Verilen doz',t:'text',help:'Hekiminizin önerdiği dozu yazın. Uygulama doz hesaplamaz veya önermez.'},{k:'reason',l:'Neden',t:'text'},{k:'ill',l:'İlgili hastalık kaydı',t:'sel',o:illOpts()},{k:'note',l:'Not',t:'textarea'}],
    def:()=>({at:nowDT()}),
    row:r=>({t:r.name,s:[r.dose,r.reason].filter(Boolean).join(' · '),rt:fT(r.at)})},
  obs:{label:'Gelişim gözlemi',ic:'eye',c:'c-care',
    fields:()=>[{k:'at',l:'Tarih',t:'dt',req:1},{k:'area',l:'Gelişim alanı',t:'sel',o:Object.entries(MS_AREAS)},{k:'text',l:'Bugün ne gözlemlediniz?',t:'textarea',req:1},{k:'photos',l:'Fotoğraf veya video',t:'photos'}],
    def:()=>({at:nowDT()}),
    row:r=>({t:'Gözlem'+(r.area?' · '+MS_AREAS[r.area]:''),s:r.text,rt:fT(r.at)})},
  done:{label:'Görev',ic:'check',row:r=>({t:'Görev tamamlandı',s:'',rt:''})},
  child:{label:'Çocuk profili',ic:'heart',
    fields:()=>[{k:'photos',l:'Fotoğraf',t:'photos'},{k:'name',l:'Adı',t:'text',req:1,half:1},{k:'surname',l:'Soyadı',t:'text',half:1},{k:'birth',l:'Doğum tarihi',t:'date',req:1,half:1},{k:'btime',l:'Doğum saati',t:'time',half:1},{k:'sex',l:'Cinsiyet (WHO büyüme eğrileri için)',t:'chip1',o:['Erkek','Kız'],req:1},{k:'bw',l:'Doğum kilosu',unit:'kg',t:'num',half:1,min:.3,max:7},{k:'bh',l:'Doğum boyu',unit:'cm',t:'num',half:1,min:20,max:65},{k:'blood',l:'Kan grubu',t:'sel',o:['0 Rh+','0 Rh-','A Rh+','A Rh-','B Rh+','B Rh-','AB Rh+','AB Rh-']},{k:'allergies',l:'Bilinen alerjiler',t:'tags'},{k:'chronic',l:'Süregen durumlar / özel notlar',t:'textarea'}],
    row:r=>({t:`${r.name} ${r.surname||''}`,s:fD(r.birth),rt:''})},
  measure:{label:'Ölçüm',ic:'ruler',c:'c-health',
    fields:()=>[{k:'at',l:'Ölçüm tarihi',t:'date',req:1},{k:'height',l:'Boy',unit:'cm',t:'num',min:30,max:200,step:.1,half:1},{k:'weight',l:'Kilo',unit:'kg',t:'num',min:.5,max:100,step:.01,half:1},{k:'head',l:'Baş çevresi',unit:'cm',t:'num',min:20,max:65,step:.1,half:1},{k:'where',l:'Ölçüm yeri',t:'chip1',o:['Evde','Doktorda']},{k:'note',l:'Not',t:'textarea'}],
    pre:o=>{if(o.height==null&&o.weight==null&&o.head==null)throw new Error('En az bir ölçüm girin.');return o},
    def:()=>({at:today()}),
    row:r=>({t:[r.height!=null&&fN(r.height)+' cm',r.weight!=null&&fN(r.weight,2)+' kg',r.head!=null&&'BÇ '+fN(r.head)+' cm'].filter(Boolean).join(' · '),s:ageShort(App.child?.birth,r.at),rt:fD(r.at)})},
  vaccine:{label:'Aşı',ic:'syringe',c:'c-health',
    fields:()=>[{k:'date',l:'Aşı tarihi',t:'date',req:1},{k:'name',l:'Aşı adı',t:'text',req:1,list:()=>uniq(VACCINES.map(v=>v.name))},{k:'dose',l:'Doz',t:'text',half:1},{k:'place',l:'Sağlık kuruluşu',t:'text',half:1,list:hist('vaccine','place')},{k:'nextDate',l:'Bir sonraki aşı tarihi',t:'date'},{k:'obs',l:'Aşı sonrası gözlemler',t:'textarea',ph:'Hafif ateş, aşı yerinde kızarıklık vb.'},{k:'photos',l:'Aşı kartı / belge fotoğrafı',t:'photos'},{k:'sk',t:'text',l:'Takvim kodu',when:()=>false}],
    def:()=>({date:today()}),
    row:r=>({t:r.name,s:[r.dose,r.place].filter(Boolean).join(' · '),rt:fD(r.date)})},
  visit:{label:'Doktor kontrolü',ic:'steth',c:'c-health',
    fields:()=>[{k:'date',l:'Muayene tarihi',t:'dt',req:1},{k:'doctor',l:'Doktorun adı',t:'text',half:1,list:hist('visit','doctor')},{k:'spec',l:'Uzmanlık alanı',t:'text',half:1,list:()=>['Çocuk Sağlığı ve Hastalıkları','Aile Hekimi','Diş Hekimi','KBB','Göz','Dermatoloji','Çocuk Alerji']},{k:'place',l:'Hastane / sağlık kuruluşu',t:'text',list:hist('visit','place')},{k:'reason',l:'Muayene nedeni',t:'text',req:1},{k:'advice',l:'Doktorun önerileri',t:'textarea'},{k:'meds',l:'Doktorun yazdığı ilaçlar',t:'textarea',help:'Doktorun belirttiği şekilde yazın.'},{k:'nextDate',l:'Kontrol tarihi',t:'date'},{k:'photos',l:'Rapor ve belgeler (fotoğraf)',t:'photos'}],
    def:()=>({date:nowDT()}),
    row:r=>({t:r.reason,s:[r.doctor,r.spec,r.place].filter(Boolean).join(' · '),rt:fD(r.date)})},
  illness:{label:'Hastalık',ic:'therm',c:'c-health',
    fields:()=>[{k:'title',l:'Hastalık / şikâyet',t:'text',req:1,ph:'Örn. Soğuk algınlığı'},{k:'start',l:'Başlangıç tarihi',t:'date',req:1,half:1},{k:'end',l:'İyileşme tarihi',t:'date',half:1},{k:'symptoms',l:'Belirtiler',t:'chips',o:SYMPTOMS},{k:'eval',l:'Doktor değerlendirmesi',t:'textarea'},{k:'meds',l:'İlaç bilgileri (doktorun önerdiği)',t:'textarea'},{k:'treat',l:'Tedavi süreci',t:'textarea'},{k:'note',l:'Not',t:'textarea'}],
    def:()=>({start:today()}),
    row:r=>({t:r.title,s:(r.symptoms||[]).join(', '),rt:`${fDs(r.start)}${r.end?' – '+fDs(r.end):'<br><span class="pill r">Devam ediyor</span>'}`})},
  ms:{label:'Gelişim kazanımı',ic:'star',c:'c-play',
    fields:()=>[{k:'title',l:'Kazanım',t:'text',req:1},{k:'area',l:'Gelişim alanı',t:'sel',o:Object.entries(MS_AREAS),req:1},{k:'date',l:'İlk gözlemlendiği tarih',t:'date',req:1},{k:'desc',l:'Açıklama',t:'textarea'},{k:'photos',l:'Fotoğraf veya video',t:'photos'},{k:'note',l:'Ebeveyn notu',t:'textarea'},{k:'mk',t:'text',l:'',when:()=>false}],
    def:()=>({date:today()}),
    row:r=>({t:r.title,s:MS_AREAS[r.area]||'',rt:fD(r.date)})},
  word:{label:'Kelime',ic:'word',c:'c-play',
    fields:()=>[{k:'word',l:'Kelime veya ifade',t:'text',req:1},{k:'date',l:'İlk söylediği tarih',t:'date',req:1},{k:'note',l:'Not (nasıl söylüyor?)',t:'text'}],
    def:()=>({date:today()}),
    row:r=>({t:`“${r.word}”`,s:r.note||'',rt:fD(r.date)})},
  memory:{label:'Anı',ic:'camera',c:'c-mem',
    fields:()=>[{k:'photos',l:'Fotoğraf veya video',t:'photos'},{k:'title',l:'Başlık',t:'text',req:1},{k:'date',l:'Tarih',t:'date',req:1,half:1},{k:'cat',l:'Kategori',t:'sel',o:MEM_CATS,half:1},{k:'desc',l:'Açıklama',t:'textarea'},{k:'note',l:'Ebeveyn notu',t:'textarea'},{k:'fav',l:'Öne çıkan anı',t:'check'}],
    def:()=>({date:today()}),
    row:r=>({t:r.title,s:r.cat||'',rt:fD(r.date)})},
  cloth:{label:'Kıyafet',ic:'shirt',c:'c-food',
    fields:()=>[{k:'photos',l:'Ürün fotoğrafı',t:'photos'},{k:'name',l:'Ürün adı',t:'text',req:1},{k:'cat',l:'Kategori',t:'sel',o:CLOTH_CATS,req:1,half:1},{k:'size',l:'Beden',t:'text',half:1,ph:'92 cm / 2-3 yaş / 24 no',list:hist('cloth','size')},{k:'buy',l:'Alış tarihi',t:'date',half:1},{k:'price',l:'Fiyat',unit:'₺',t:'num',min:0,half:1},{k:'status',l:'Mevcut durum',t:'chip1',o:CLOTH_STATUS},{k:'freq',l:'Kullanım sıklığı',t:'chip1',o:['Sık','Ara sıra','Nadir']},{k:'season',l:'Mevsim',t:'chip1',o:SEASONS},{k:'note',l:'Notlar',t:'textarea'}],
    def:()=>({status:'Kullanımda',buy:today()}),
    row:r=>({t:r.name,s:[r.cat,r.size,r.status].filter(Boolean).join(' · '),rt:r.price?fN(r.price,2)+' ₺':''})},
  shop:{label:'Alışveriş',ic:'cart',c:'c-food',
    fields:()=>[{k:'text',l:'Ne alınacak?',t:'text',req:1},{k:'kind',l:'Liste',t:'chip1',o:['Gıda','Giyim','Bakım','Diğer'],req:1},{k:'cat',l:'Kıyafet kategorisi',t:'sel',o:CLOTH_CATS,when:o=>o.kind==='Giyim'},{k:'size',l:'Beden',t:'text',when:o=>o.kind==='Giyim',half:1},{k:'season',l:'Mevsim',t:'sel',o:SEASONS,when:o=>o.kind==='Giyim',half:1},{k:'qty',l:'Miktar',t:'text',half:1},{k:'price',l:'Harcanan',unit:'₺',t:'num',min:0,half:1},{k:'done',l:'Alındı',t:'check'}],
    pre:(o,old)=>{if(o.done&&!old?.doneAt)o.doneAt=today();if(!o.done)o.doneAt=null;return o},
    def:()=>({kind:'Gıda'}),
    row:r=>({t:r.text,s:[r.kind,r.cat,r.size,r.qty].filter(Boolean).join(' · '),rt:r.price?fN(r.price,2)+' ₺':''})},
  event:{label:'Etkinlik',ic:'cal',c:'c-sleep',
    fields:()=>[{k:'title',l:'Başlık',t:'text',req:1},{k:'kind',l:'Tür',t:'sel',o:['Doktor randevusu','Diş kontrolü','Aşı randevusu','Ölçüm','Aile etkinliği','Doğum günü','Kreş/okul','Diğer'],req:1},{k:'date',l:'Tarih',t:'date',req:1,half:1},{k:'time',l:'Saat',t:'time',half:1},{k:'remind',l:'Hatırlat',t:'chip1',o:[['0','Aynı gün'],['1','1 gün önce'],['3','3 gün önce'],['7','1 hafta önce'],['-1','Hatırlatma yok']]},{k:'note',l:'Not',t:'textarea'}],
    def:()=>({date:today(),remind:'1'}),
    row:r=>({t:r.title,s:r.kind||'',rt:`${fD(r.date)}${r.time?'<br>'+r.time:''}`})},
  task:{label:'Görev',ic:'list',
    fields:()=>[{k:'title',l:'Görev',t:'text',req:1},{k:'freq',l:'Sıklık',t:'chip1',o:['Günlük','Haftalık','Aylık'],req:1},{k:'wd',l:'Haftanın günü',t:'sel',o:[1,2,3,4,5,6,0].map(i=>[String(i),TRD[i]]),when:o=>o.freq==='Haftalık'},{k:'md',l:'Ayın günü',t:'num',min:1,max:28,when:o=>o.freq==='Aylık'},{k:'time',l:'Hatırlatma saati',t:'time'},{k:'who',l:'Sorumlu',t:'sel',o:()=>[]},{k:'off',l:'Görevi duraklat',t:'check'}],
    def:()=>({freq:'Günlük'}),
    row:r=>({t:r.title,s:[r.freq,r.time,r.who&&Names.name(r.who)].filter(Boolean).join(' · '),rt:r.off?'Duraklatıldı':''})},
  routine:{label:'Uyku rutini',ic:'moon',
    fields:()=>[{k:'bedtime',l:'Hedef yatış saati',t:'time',req:1,half:1},{k:'nap',l:'Gündüz uykusu saati',t:'time',half:1},{k:'steps',l:'Rutin adımları (sırayla)',t:'tags',o:SLEEP_ROUTINE},{k:'lead',l:'Rutine başlama hatırlatması',t:'chip1',o:[['15','15 dk önce'],['30','30 dk önce'],['45','45 dk önce'],['60','1 sa önce'],['-1','Kapalı']]}],
    def:()=>({bedtime:'20:30',lead:'30',steps:['Banyo','Pijama','Diş fırçalama','Kitap','Ninni']})},
  pnote:{label:'Ebeveyn notu',ic:'edit',c:'c-mem',
    fields:()=>[{k:'at',l:'Tarih',t:'dt',req:1},{k:'text',l:'Not',t:'textarea',req:1},{k:'private',l:'Yalnızca ben göreyim (bu cihazda değil, sizin hesabınızda gizli değildir; yalnızca listede ayrı gösterilir)',t:'check'}],
    def:()=>({at:nowDT()}),
    row:r=>({t:r.text.slice(0,80),s:Names.name(r.by),rt:fD(r.at)})},
  member:{label:'Aile üyesi',ic:'users'},
  settings:{label:'Ayarlar',ic:'gear'},
};
TYPES.task.fields=()=>[{k:'title',l:'Görev',t:'text',req:1},{k:'freq',l:'Sıklık',t:'chip1',o:['Günlük','Haftalık','Aylık'],req:1},{k:'wd',l:'Haftanın günü',t:'sel',o:[1,2,3,4,5,6,0].map(i=>[String(i),TRD[i]]),when:o=>o.freq==='Haftalık'},{k:'md',l:'Ayın günü',t:'num',min:1,max:28,when:o=>o.freq==='Aylık'},{k:'time',l:'Hatırlatma saati',t:'time'},{k:'who',l:'Sorumlu',t:'sel',o:App_members()},{k:'off',l:'Görevi duraklat',t:'check'}];
function App_members(){return Store.all('member').map(m=>[m.uid,m.label||Names.name(m.uid)])}
const recDate=r=>r.at||r.date||r.start||r.buy||r.ca||'';

function openRec(type,id,preset){
  const T=TYPES[type];const rec=id?Store.get(id):null;
  if(id&&!rec){toast('Kayıt bulunamadı');return}
  if(!App.can('write',type)){toast('Bu kaydı değiştirme yetkiniz yok.');return}
  const vals=rec?{...rec,...(preset||{})}:{...(T.def?.()||{}),...(preset||{})};
  const intro=rec?`<p class="small muted" style="margin:0 0 12px">Ekleyen: ${esc(Names.name(rec.by))} · ${esc(fDT(ldt(new Date(rec.ca||Date.now()))))}${rec.eb&&rec.eb!==rec.by?` · Son düzenleyen: ${esc(Names.name(rec.eb))}`:''}</p>`:(T.intro||'');
  Form.open({title:(rec?'':'Yeni ')+T.label.toLocaleLowerCase('tr-TR').replace(/^./,c=>c.toLocaleUpperCase('tr-TR')),fields:T.fields(vals),values:vals,rk:`${type}:${id||''}`,intro,
    onSave:async o=>{const keep={};if(!rec&&preset){const fk=new Set(T.fields(vals).map(f=>f.k));for(const [k,v] of Object.entries(preset))if(!fk.has(k))keep[k]=v}if(T.pre)o=T.pre(o,rec);const r=await Store.save(type,{...(rec?{id:rec.id}:keep),...o});T.post?.(r,rec)},
    onDelete:rec?()=>Store.del(rec):null});
}
function itemHtml(r,{date=false,noIc=false}={}){
  const T=TYPES[r.type];const x=T.row(r);const ph=(r.photos||[]).find(m=>m.k!=='v');
  return `<button class="it" data-act="open" data-type="${r.type}" data-id="${esc(r.id)}">${ph?`<img class="th" src="${esc(Media.url(ph))}" alt="">`:noIc?'':`<span class="ic ${T.c||'c-mem'}">${ic(x.ic||T.ic)}</span>`}<span class="tx"><b>${esc(x.t)}</b>${x.s?`<small>${esc(x.s)}</small>`:''}${date?`<small>${esc(fD(recDate(r)))}</small>`:''}${Store.mode==='cloud'&&r.by?`<small>${esc(Names.name(r.by))}</small>`:''}</span><span class="rt">${x.rt||''}</span></button>`;
}
function listHtml(recs,opts){if(!recs.length)return `<div class="empty">${esc(opts?.empty||'Henüz kayıt yok.')}</div>`;Names.want(recs.map(r=>r.by));return `<div class="list">${recs.map(r=>itemHtml(r,opts)).join('')}</div>`}

// ---------- Uygulama ----------
const App={
  cid:null,child:null,route:'home',arg:'',user:null,owner:false,caps:{},hot:null,_t:0,
  views:{},
  cap(n){if(!window.claude?.use)return Promise.resolve(null);return this.caps[n]??=window.claude.use(n).catch(()=>null)},
  settings(){return Store.get('settings')||{}},
  async setSettings(p){const s=this.settings();await Store.save('settings',{...s,...p,id:'settings'})},
  role(){if(!Store.canWrite)return 'aile-okur';if(this.owner||Store.mode==='local')return 'ebeveyn';const m=Store.all('member').find(x=>x.uid===Store.me);return m?.role||'ebeveyn'},
  can(act,type){const r=this.role();if(r==='ebeveyn')return true;if(r==='aile-okur')return false;return ['memory','obs','pnote','act','word','ms','done'].includes(type)},
  children(){return Store.all('child').sort(by('ca'))},
  pickChild(){const cs=this.children();let c=cs.find(x=>x.id===this.cid)||cs.find(x=>x.id===LS.get('by_cid',''))||cs[0]||null;this.child=c;this.cid=c?.id||null},
  setChild(id){LS.set('by_cid',id);this.cid=id;this.pickChild();this.render()},
  refresh(){clearTimeout(this._t);this._t=setTimeout(()=>{this.pickChild();this.header();const a=document.activeElement;if(a&&$('main')?.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)){this._dirty=true;return}this.renderView()},80)},
  syncBadge(){const el=$('#sync');if(!el)return;if(Store.mode==='local'){el.className='sync wait';el.textContent='Yalnızca bu cihaz';return}const n=Store.outbox.length;if(!navigator.onLine||Store.err){el.className='sync off';el.textContent=n?`Çevrimdışı · ${n} bekliyor`:'Çevrimdışı'}else if(n){el.className='sync wait';el.textContent=`Eşitleniyor · ${n}`}else{el.className='sync';el.textContent=Store.stale?'Bağlanıyor':'Eşitlendi'}},
  header(){const c=this.child;const h=$('#who');if(!h)return;h.innerHTML=c?`${avatar(c,40)}<div class="who"><b>${esc(c.name)} ${esc(c.surname||'')}</b><small>${esc(ageShort(c.birth))}</small></div>`:`<img class="av" src="icons/icon-192.png" alt=""><div class="who"><b>BÜYÜYORUZ</b><small>Çocuk gelişim asistanı</small></div>`;this.syncBadge();
    for(const a of $$('nav.bot a'))a.classList.toggle('on',a.dataset.r===this.navOf(this.route))},
  navOf(r){return({home:'home',today:'home',calendar:'home',tasks:'home',sleep:'home',food:'home',care:'home',dev:'dev',growth:'dev',milestones:'dev',health:'dev',reports:'dev',memories:'dev',play:'play',guide:'guide',profile:'profile',menu:'profile',settings:'profile',family:'profile',wardrobe:'profile',search:'profile',assistant:'profile'})[r]||''},
  go(r){location.hash=r==='home'?'':r},
  onHash(){const h=decodeURIComponent(location.hash.slice(1));const [r,...a]=h.split('-');this.route=this.views[r]?r:'home';this.arg=a.join('-');this.render();scrollTo(0,0)},
  render(){this.pickChild();this.header();this.renderView()},
  renderView(){
    const m=$('main');this._dirty=false;
    if(!Store.loaded){m.innerHTML=`<div class="boot"><img src="icons/icon-192.png" alt="" width="96" height="96"><b>BÜYÜYORUZ</b><small>Kayıtlar yükleniyor…</small></div>`;return}
    if(!this.child&&this.route!=='settings'&&this.route!=='family'){m.innerHTML=Welcome();return}
    const v=this.views[this.route];let html='';
    try{html=v.render(this.arg)}catch(e){console.error(e);html=`<div class="note warn">Bu bölüm gösterilirken bir hata oluştu: ${esc(e.message)}</div>`}
    m.innerHTML=`<div class="wrap">${Store.stale?'<div class="note" style="margin-bottom:12px">Veriler henüz sunucudan alınamadı; gösterilenler güncel olmayabilir.</div>':''}${html}</div>`;
    Charts.bind(m);v.after?.(m,this.arg);document.title=(v.title?v.title+' · ':'')+'BÜYÜYORUZ';
  },
  saveHot(){},
};
addEventListener('focusout',()=>setTimeout(()=>{if(App._dirty&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))App.refresh()},50));

function avatar(c,s=40){const ph=(c?.photos||[]).find(m=>m.k!=='v');return `<span class="av" style="width:${s}px;height:${s}px">${ph?`<img src="${esc(Media.url(ph))}" alt="">`:esc((c?.name||'?')[0])}</span>`}
function Welcome(){
  return `<div class="wrap"><div class="hero" style="margin-top:8px"><img src="icons/icon-192.png" alt="BÜYÜYORUZ simgesi" width="84" height="84" style="border-radius:20px;flex:none"><div><div class="big">Hoş geldiniz</div><p class="sub">Sadece büyümesini takip etme, büyürken yanında ol.</p></div></div>
  <div class="card" style="margin-top:16px"><h2>Çocuğunuzun profilini oluşturun</h2><p class="muted">Adı, doğum tarihi ve fotoğrafıyla başlayın. Aşı takvimi, yaşa uygun aktiviteler ve gelişim basamakları buna göre hazırlanır.</p><button class="btn pri" data-act="newChild" style="margin-top:10px">${ic('plus')} Profil oluştur</button></div>
  ${Store.mode==='local'?`<div class="note" style="margin-top:12px">Bu görünümde paylaşılan veritabanına erişilemiyor; kayıtlar yalnızca bu cihazda saklanır ve hiçbir sunucuya gönderilmez.</div>`:''}
  ${App.role()==='aile-okur'?'<div class="note" style="margin-top:12px">Bu sayfayı görüntüleme yetkisiyle açtınız; kayıt ekleyemezsiniz.</div>':''}</div>`;
}

// ---------- Hesaplamalar ----------
const Calc={
  logsOn(type,d){return Store.all(type).filter(r=>dOf(r.at)===d)},
  // Uyku, uyandığı güne yazılır; sürmekte olan uyku dahil edilmez
  sleepsEnding(d){return Store.all('sleep').filter(r=>r.end&&dOf(r.end)===d)},
  sleepMin(d){return sum(this.sleepsEnding(d).map(r=>mins(r.start,r.end)))},
  sleepSplit(d){const s=this.sleepsEnding(d);return{night:sum(s.filter(r=>r.kind==='Gece').map(r=>mins(r.start,r.end))),day:sum(s.filter(r=>r.kind!=='Gece').map(r=>mins(r.start,r.end))),wake:sum(s.map(r=>r.wakeups||0))}},
  activeSleep(){return Store.all('sleep').filter(r=>!r.end).sort(by('start',-1))[0]||null},
  lastSleep(){return Store.all('sleep').filter(r=>r.end).sort(by('end',-1))[0]||null},
  water(d){return sum(this.logsOn('water',d).map(r=>r.ml))},
  waterOnly(d){return sum(this.logsOn('water',d).filter(r=>r.drink==='Su').map(r=>r.ml))},
  lastMeasure(k){return Store.all('measure').filter(r=>r[k]!=null).sort(by('at',-1))[0]||null},
  sleepNorm(m){return SLEEP_NORMS.find(n=>m>=n[0]&&m<n[1])||null},
  lastCare(kind){return Store.all('care').filter(r=>r.kind===kind).sort(by('at',-1))[0]||null},
  careEvery(kind){const s=App.settings().careEvery||{};return s[kind]!=null?+s[kind]:CARE_KINDS[kind]?.every||0},
  waterTarget(){const s=App.settings();if(s.waterTarget)return +s.waterTarget;const m=ageMonths(App.child?.birth);return m<12?0:m<48?800:1000},
  vaccinePlan(){const c=App.child;if(!c?.birth)return[];const done=Store.all('vaccine');
    return VACCINES.map(v=>{const due=ymd(new Date(pd(c.birth).getFullYear(),pd(c.birth).getMonth()+v.m,pd(c.birth).getDate()));const rec=done.find(r=>r.sk===v.k);return{...v,due,rec}})},
  monthOf(d){return monthKey(d)},
};

// ---------- Görevler ----------
const Tasks={
  defs(){return Store.all('task').filter(t=>!t.off).sort(by('ca'))},
  dueOn(t,d){const dt=pd(d);if(t.freq==='Haftalık')return String(dt.getDay())===String(t.wd??1);if(t.freq==='Aylık')return dt.getDate()===(+t.md||1);return true},
  autoDone(t,d){
    const a=t.auto||'';if(!a)return false;
    if(a==='sleep')return Store.all('sleep').some(r=>dOf(r.start)===d||dOf(r.end)===d);
    if(a==='meal')return Calc.logsOn('meal',d).length>0;
    if(a==='water')return Calc.water(d)>0;
    if(a==='obs')return Calc.logsOn('obs',d).length>0;
    if(a.startsWith('care:')){const ks=a.slice(5).split(',');return Calc.logsOn('care',d).some(r=>ks.includes(r.kind))}
    if(a.startsWith('act:')){const k=a.slice(4);return Calc.logsOn('act',d).some(r=>k==='*'||r.area===k||(k==='kitap'&&/kitap|okuma/i.test(r.title||'')))}
    return false},
  doneRec(t,d){return Store.all('done').find(r=>r.task===t.id&&r.d===d)},
  isDone(t,d){return !!this.doneRec(t,d)||this.autoDone(t,d)},
  forDay(d){return this.defs().filter(t=>this.dueOn(t,d)).map(t=>({t,done:this.isDone(t,d),auto:!this.doneRec(t,d)&&this.autoDone(t,d)}))},
  async toggle(id,d){const t=Store.get(id);if(!t)return;const r=this.doneRec(t,d);if(r)return Store.del(r);if(this.autoDone(t,d)){toast('Bu görev ilgili kayıttan otomatik tamamlandı.');return}await Store.save('done',{task:id,d,at:d+'T'+(d===today()?nowDT().slice(11):'12:00')})},
  async seed(cid){for(const x of DEFAULT_TASKS)await Store.save('task',{...x,freq:'Günlük',cid});
    await Store.save('task',{title:'Boy-kilo ölçümü',freq:'Aylık',md:1,auto:'',cid});await Store.save('task',{title:'Tırnak kontrolü',freq:'Haftalık',wd:'0',auto:'care:eltirnak,ayaktirnak',cid})},
  html(d,compact){const list=this.forDay(d);if(!list.length)return `<div class="empty">Bu gün için görev yok. <button class="btn ghost sm" data-act="go" data-r="tasks">Görevleri düzenle</button></div>`;
    return `<div class="tasks ${compact?'compact':''}">${list.map(({t,done,auto})=>`<button class="task ${done?'done':''}" data-act="task" data-id="${esc(t.id)}" data-d="${d}" aria-pressed="${done}"><span class="ck">${done?ic('check'):''}</span><span class="t">${esc(t.title)}${compact?'':`<br><small>${esc([t.freq!=='Günlük'?t.freq:'',t.time,auto?'otomatik':'' ,t.who?Names.name(t.who):''].filter(Boolean).join(' · '))}</small>`}</span></button>`).join('')}</div>`},
  pct(d){const l=this.forDay(d);return l.length?Math.round(l.filter(x=>x.done).length/l.length*100):0},
};

// ---------- Hatırlatmalar ----------
const Rem={
  list(from,to){
    const c=App.child;if(!c)return[];const out=[];const S=App.settings().notif||{};const on=k=>S[k]!==false;const t=today();
    const add=(d,title,cat,href,extra={})=>{if(d&&d>=from&&d<=to)out.push({d,title,cat,href,...extra})};
    if(on('vaccine'))for(const v of Calc.vaccinePlan())if(!v.rec)add(v.due<t?(v.due>=addDays(t,-120)?t:null):v.due,`${v.name} · ${v.dose}`,'vaccine','health-vaccines',{overdue:v.due<t,orig:v.due});
    for(const r of Store.all('vaccine'))if(r.nextDate&&on('vaccine'))add(r.nextDate,`Sonraki aşı (${r.name})`,'vaccine','health-vaccines');
    for(const r of Store.all('visit'))if(r.nextDate&&on('visit')&&!Store.all('visit').some(x=>dOf(x.date)>=r.nextDate))add(r.nextDate,`Kontrol: ${r.reason}${r.doctor?' · '+r.doctor:''}`,'visit','health-visits');
    for(const e of Store.all('event'))if(on('event'))add(e.date,e.title,e.kind==='Diş kontrolü'?'visit':'event','calendar',{time:e.time,ev:e});
    if(on('care'))for(const k of Object.keys(CARE_KINDS)){const ev=Calc.careEvery(k);if(!ev||ev<2)continue;const l=Calc.lastCare(k);if(!l)continue;const due=addDays(dOf(l.at),ev);add(due<t?t:due,`${CARE_KINDS[k].label}${due<t?` (${-daysBetween(t,due)} gün gecikti)`:''}`,'care','care',{time:S.careTime||'09:00'})}
    if(on('measure')){const l=Store.all('measure').sort(by('at',-1))[0];const m=ageMonths(c.birth);const ev=m<12?30:m<36?60:90;const due=l?addDays(l.at,ev):t;add(due<t?t:due,'Boy ve kilo ölçümü','measure','growth',{time:S.careTime||'09:00'})}
    if(on('sleep')){const r=Store.all('routine')[0];if(r?.bedtime&&r.lead!=='-1'){for(let d=from;d<=to;d=addDays(d,1)){const [h,mi]=r.bedtime.split(':').map(Number);const tt=new Date(2000,0,1,h,mi-(+r.lead||30));add(d,`Uyku rutini zamanı (yatış ${r.bedtime})`,'sleep','sleep',{time:`${pad(tt.getHours())}:${pad(tt.getMinutes())}`,daily:1})}}}
    if(S.teeth===true||(S.teeth!==false&&S.teethTimes))for(const tm of String(S.teethTimes||'08:00, 20:00').split(/[,; ]+/).filter(Boolean))for(let d=from;d<=to&&d<=addDays(from,40);d=addDays(d,1))if(d>=today())add(d,'Diş fırçalama zamanı','care','care-dis',{time:tm,daily:1});
    if(S.activity!==false&&S.actTime)for(let d=from;d<=to&&d<=addDays(from,40);d=addDays(d,1)){const a=typeof Play!=='undefined'?Play.daily(d):null;if(a&&d>=today())add(d,'Günün etkinliği: '+a.t,'task','play',{time:S.actTime,daily:1})}
    if(on('task'))for(const tk of Tasks.defs())if(tk.time)for(let d=from;d<=to&&d<=addDays(from,40);d=addDays(d,1))if(Tasks.dueOn(tk,d)&&!Tasks.isDone(tk,d))add(d,tk.title,'task','today',{time:tk.time,daily:1});
    // Doğum günü
    const b=pd(c.birth);for(let y=+from.slice(0,4);y<=+to.slice(0,4);y++){const d=ymd(new Date(y,b.getMonth(),b.getDate()));const age=y-b.getFullYear();if(age>0)add(d,`${gen(c.name)} ${age}. yaş günü`,'birthday','memories-birthday')}
    return out.sort((a,b)=>(a.d+(a.time||'')).localeCompare(b.d+(b.time||'')));
  },
  upcoming(n=6){const t=today();return this.list(t,addDays(t,45)).filter(r=>!r.daily).slice(0,n)},
  missing(){const t=today(),h=new Date().getHours(),o=[];if(!App.child)return o;
    const y=addDays(t,-1);
    if(!Store.all('sleep').some(r=>dOf(r.end||r.start)>=y))o.push(['Dün ve bugün için uyku kaydı yok.','sleep']);
    if(h>=11&&!Calc.logsOn('meal',t).length)o.push(['Bugün henüz öğün kaydı girilmedi.','food']);
    if(h>=15&&Calc.waterTarget()&&!Calc.water(t))o.push(['Bugün su tüketimi kaydedilmedi.','food']);
    const od=Calc.vaccinePlan().filter(v=>!v.rec&&v.due<t&&v.due>=addDays(t,-120));if(od.length)o.push([`${od.length} aşı tarihi geçmiş görünüyor. Yaptırıldıysa kaydedin.`,'health-vaccines']);
    return o},
  // Uygulama açıkken zamanı gelen hatırlatmayı göster
  tick(){if(!App.child)return;const S=App.settings().notif||{};const now=new Date();const t=today();const hm=`${pad(now.getHours())}:${pad(now.getMinutes())}`;const sent=LS.get('by_sent',{});let ch=false;
    for(const r of this.list(addDays(t,-1),addDays(t,7))){let fire=false;const key=r.cat+'|'+r.title+'|'+r.d;
      if(r.ev){const lead=+(r.ev.remind??1);if(lead<0)continue;const fd=addDays(r.d,-lead);fire=fd===t&&hm>=(lead===0&&r.time?r.time:(S.careTime||'09:00'))}
      else if(r.time)fire=r.d===t&&hm>=r.time;
      else{const lead=r.cat==='vaccine'||r.cat==='visit'?+(S.lead??3):0;fire=addDays(r.d,-lead)<=t&&hm>=(S.careTime||'09:00')}
      if(fire&&!sent[key]){sent[key]=1;ch=true;this.notify(r)}}
    if(ch){for(const k of Object.keys(sent))if(k.slice(-10)<addDays(t,-14))delete sent[k];LS.set('by_sent',sent)}},
  notify(r){const txt=`${r.title}${r.d!==today()?' · '+fD(r.d):''}`;toast('Hatırlatma: '+txt,6000);try{if(window.Notification&&Notification.permission==='granted')new Notification('Büyüyoruz',{body:txt})}catch{}}
};
const CAT_COL={vaccine:'var(--rose-i)',visit:'var(--acc)',event:'var(--blue-i)',care:'var(--green-i)',measure:'var(--sand-i)',sleep:'var(--blue-i)',task:'var(--muted)',birthday:'var(--acc)',ms:'var(--sand-i)',memory:'var(--pri)'};
const CAT_IC={vaccine:'syringe',visit:'steth',event:'cal',care:'bath',measure:'ruler',sleep:'moon',task:'list',birthday:'gift',ms:'star',memory:'camera'};
function remHtml(list,empty='Yaklaşan bir şey yok.'){if(!list.length)return `<div class="empty">${esc(empty)}</div>`;return `<div class="list">${list.map(r=>`<button class="it" data-act="go" data-r="${r.href}"><span class="ic c-health" style="color:${CAT_COL[r.cat]}">${ic(CAT_IC[r.cat]||'bell')}</span><span class="tx"><b>${esc(r.title)}</b><small>${r.overdue?`Önerilen tarih ${esc(fD(r.orig))} geçti`:esc(fD(r.d))+(r.time?' · '+r.time:'')}</small></span><span class="rt">${esc(r.overdue?'Gecikti':relDay(r.d))}</span></button>`).join('')}</div>`}

// ---------- Ana ekran ----------
const HOME_CARDS={tasks:'Günlük görevler',summary:'Günlük özet',upcoming:'Yaklaşan sağlık ve takvim',activity:'Günün aktivite önerisi',memories:'Son anılar',growth:'Son ölçümler',warnings:'Eksik kayıt uyarıları',quick:'Hızlı kayıt'};
const CHEERS=['Her gün yeni bir şey öğreniyor!','Bugün de birlikte büyüyoruz.','Küçük adımlar, büyük anılar.','Merakı her gün biraz daha büyüyor.','Bugün hangi yeni şeyi keşfedecek?'];
App.views.home={title:'Ana sayfa',render(){
  const c=App.child,t=today();const S=App.settings();const order=(S.home||Object.keys(HOME_CARDS)).filter(k=>HOME_CARDS[k]&&!(S.homeOff||[]).includes(k));
  const lh=Calc.lastMeasure('height'),lw=Calc.lastMeasure('weight');const ls=Calc.lastSleep();const act=Calc.activeSleep();
  const isBday=c.birth&&c.birth.slice(5)===t.slice(5)&&c.birth<t;
  const ph=(c.photos||[]).find(m=>m.k!=='v');
  let h=`<section class="hero"><div class="ph">${ph?`<img src="${esc(Media.url(ph))}" alt="">`:esc(c.name[0])}</div><div><p class="small sub">${esc(TRD[new Date().getDay()])}, ${esc(fD(t))}</p><div class="big">${esc(c.name)} bugün ${esc(ageShort(c.birth))}.</div><p class="sub">${esc(CHEERS[daysBetween(c.birth,t)%CHEERS.length])}</p><p class="small sub">${esc(c.name)} ${esc(c.surname||'')} · Doğum: ${esc(fD(c.birth))} · ${esc(ageLong(c.birth))}</p></div>
  <div class="stats"><div class="stat"><small>Boy</small><b>${lh?fN(lh.height)+' cm':'—'}</b><small>${lh?esc(fDs(lh.at)):'Ölçüm yok'}</small></div><div class="stat"><small>Kilo</small><b>${lw?fN(lw.weight,2)+' kg':'—'}</b><small>${lw?esc(fDs(lw.at)):'Ölçüm yok'}</small></div><div class="stat"><small>Son uyku</small><b>${act?'Uyuyor':ls?fDur(mins(ls.start,ls.end)):'—'}</b><small>${act?'Başlangıç '+fT(act.start):ls?esc(relDay(ls.end))+' '+fT(ls.end):'Kayıt yok'}</small></div></div></section>`;
  if(isBday)h+=`<section class="card c-play" style="margin-top:12px"><div class="row">${ic('gift')}<b class="sp">İyi ki doğdun ${esc(c.name)}! Bugün ${diffYMD(c.birth,t).y}. yaş günü.</b><button class="btn pri sm" data-act="go" data-r="memories-birthday">Anı sunumunu aç</button></div></section>`;
  for(const k of order){
    if(k==='quick')h+=`<div class="hd"><h2>Hızlı kayıt</h2></div>${quickGrid(true)}`;
    if(k==='tasks')h+=`<div class="hd"><h2>Bugünün görevleri</h2><span class="pill g">%${Tasks.pct(t)}</span><button class="btn ghost sm" data-act="go" data-r="today">Tümü</button></div><div class="bar" style="margin-bottom:10px"><i style="width:${Tasks.pct(t)}%"></i></div>${Tasks.html(t,true)}`;
    if(k==='warnings'){const w=Rem.missing();if(w.length)h+=`<div style="margin-top:14px" class="list">${w.map(([x,r])=>`<button class="note warn" data-act="go" data-r="${r}" style="border:0;text-align:left;margin-bottom:6px;width:100%">${esc(x)}</button>`).join('')}</div>`}
    if(k==='summary'){const sp=Calc.sleepSplit(t);const meals=Calc.logsOn('meal',t);const groups=uniq(meals.flatMap(m=>m.groups||[]));const care=Calc.logsOn('care',t);const wt=Calc.water(t),tg=Calc.waterTarget();const acts=Calc.logsOn('act',t);
      h+=`<div class="hd"><h2>Günlük özet</h2><button class="btn ghost sm" data-act="go" data-r="reports">Raporlar</button></div><div class="grid">
      <button class="tile c-sleep" data-act="go" data-r="sleep"><span class="ic">${ic('moon')}</span><b>Uyku ${fDur(sp.night+sp.day)}</b><small>Gece ${fDur(sp.night)} · Gündüz ${fDur(sp.day)}${sp.wake?` · ${sp.wake} uyanma`:''}</small></button>
      <button class="tile c-food" data-act="go" data-r="food"><span class="ic">${ic('food')}</span><b>${meals.length} öğün</b><small>${groups.length?esc(groups.join(', ')):'Henüz öğün kaydı yok'}</small></button>
      <button class="tile c-sleep" data-act="go" data-r="food-water"><span class="ic">${ic('drop')}</span><b>${fN(wt,0)} ml sıvı</b><small>${tg?`Hedef ${tg} ml`:'Hedef ayarlanmadı'}</small>${tg?`<span class="bar"><i style="width:${Math.min(100,wt/tg*100)}%"></i></span>`:''}</button>
      <button class="tile c-care" data-act="go" data-r="care"><span class="ic">${ic('bath')}</span><b>${care.length} bakım işlemi</b><small>${care.length?esc(uniq(care.map(r=>CARE_KINDS[r.kind]?.label)).join(', ')):'Bugün bakım kaydı yok'}</small></button>
      <button class="tile c-play" data-act="go" data-r="play"><span class="ic">${ic('play')}</span><b>${acts.length} aktivite</b><small>${acts.length?esc(acts.map(a=>a.title).join(', ')):'Birlikte oynamaya ne dersiniz?'}</small></button></div>`}
    if(k==='upcoming')h+=`<div class="hd"><h2>Yaklaşanlar</h2><button class="btn ghost sm" data-act="go" data-r="calendar">Takvim</button></div><div class="card">${remHtml(Rem.upcoming(5))}</div>`;
    if(k==='activity'){const a=Play.daily();if(a)h+=`<div class="hd"><h2>Günün aktivitesi</h2><button class="btn ghost sm" data-act="go" data-r="play">Daha fazla</button></div>${Play.card(a,true)}`}
    if(k==='growth'){const lm=Store.all('measure').sort(by('at',-1))[0];h+=`<div class="hd"><h2>Son ölçüm</h2><button class="btn ghost sm" data-act="go" data-r="growth">Grafikler</button></div><div class="card">${lm?Growth.summary(lm):`<div class="empty">Henüz ölçüm yok. <button class="btn ghost sm" data-act="new" data-type="measure">Ölçüm ekle</button></div>`}</div>`}
    if(k==='memories'){const ms=Store.all('memory').sort(by('date',-1)).slice(0,4);h+=`<div class="hd"><h2>Son anılar</h2><button class="btn ghost sm" data-act="go" data-r="memories">Albüm</button></div>${ms.length?`<div class="mgrid">${ms.map(memCard).join('')}</div>`:`<div class="empty">İlk anınızı ekleyin. <button class="btn ghost sm" data-act="new" data-type="memory">Anı ekle</button></div>`}`}
  }
  h+=`<p class="small muted" style="margin-top:22px;text-align:center"><button class="btn ghost sm" data-act="go" data-r="settings-home">Ana ekranı düzenle</button></p>`;
  return h}};

function quickGrid(compact){const act=Calc.activeSleep();const Q=[
  ['sleepToggle',act?'Uykuyu bitir':'Uyku başlat','moon','c-sleep'],['new:meal','Öğün','food','c-food'],['water200','+200 ml su','drop','c-sleep'],['new:water','Diğer içecek','drop','c-sleep'],
  ['care:bez','Bez / tuvalet','diaper','c-care'],['care:dis','Diş fırçalama','tooth','c-care'],['care:banyo','Banyo','bath','c-care'],['new:care','Diğer bakım','hand','c-care'],
  ['new:measure','Boy / kilo','ruler','c-health'],['new:fever','Ateş','therm','c-health'],['new:med','İlaç','pill','c-health'],['new:visit','Doktor','steth','c-health'],
  ['new:act','Aktivite','play','c-play'],['new:obs','Gözlem','eye','c-play'],['new:word','Yeni kelime','word','c-play'],['new:memory','Anı / fotoğraf','camera','c-mem']];
  return `<div class="g3" style="grid-template-columns:repeat(auto-fill,minmax(min(30%,140px),1fr))">${(compact?Q.slice(0,8):Q).map(([a,l,i,c])=>`<button class="tile ${c}" data-act="quick" data-q="${a}"><span class="ic">${ic(i)}</span><b>${l}</b></button>`).join('')}</div>`}
function memCard(m){const ph=(m.photos||[])[0];return `<button class="mem ${ph?'':'np'}" data-act="open" data-type="memory" data-id="${esc(m.id)}">${ph?Media.html(ph):''}<span class="cap"><b>${esc(m.title)}</b><small>${esc(fD(m.date))}</small></span></button>`}

// ---------- Günlük takip merkezi ----------
App.views.today={title:'Günlük takip',render(arg){
  const d=/^\d{4}-\d{2}-\d{2}$/.test(arg)?arg:today();const pct=Tasks.pct(d);
  const logs=[...LOG_TYPES].filter(t=>t!=='done').flatMap(t=>t==='sleep'?Store.all('sleep').filter(r=>dOf(r.start)===d||dOf(r.end)===d):Calc.logsOn(t,d)).sort(by('at',-1));
  const notes=Store.all('pnote').filter(r=>dOf(r.at)===d);
  const w=d===today()?Rem.missing():[];
  return `<div class="row" style="margin-bottom:12px"><button class="ib" data-act="go" data-r="today-${addDays(d,-1)}" aria-label="Önceki gün">${ic('back')}</button><div class="sp" style="text-align:center"><h1 style="font-size:24px">${esc(relDay(d)==='Bugün'?'Bugün':TRD[pd(d).getDay()])}</h1><small class="muted">${esc(fD(d))}</small></div><button class="ib" data-act="go" data-r="today-${addDays(d,1)}" aria-label="Sonraki gün" style="transform:scaleX(-1)">${ic('back')}</button></div>
  <section class="card"><div class="row"><h2 class="sp">Kontrol listesi</h2><span class="big-n" style="font-size:26px">%${pct}</span></div><div class="bar" style="margin:10px 0 14px"><i style="width:${pct}%"></i></div>${Tasks.html(d)}<div class="row" style="margin-top:12px"><button class="btn sm" data-act="go" data-r="tasks">${ic('edit')} Görevleri yönet</button></div></section>
  ${w.length?`<section>${w.map(([x,r])=>`<button class="note warn" data-act="go" data-r="${r}" style="border:0;width:100%;text-align:left;margin-bottom:6px">${esc(x)}</button>`).join('')}</section>`:''}
  <div class="hd"><h2>Kayıt ekle</h2></div>${quickGrid(false)}
  <div class="hd"><h2>Günün kayıtları</h2><span class="pill">${logs.length}</span></div><div class="card">${listHtml(logs,{empty:'Bu gün için kayıt yok.'})}</div>
  <div class="hd"><h2>Ebeveyn notları</h2><button class="btn ghost sm" data-act="new" data-type="pnote" data-pre='${esc(JSON.stringify({at:d+'T'+nowDT().slice(11)}))}'>Not ekle</button></div><div class="card">${listHtml(notes,{empty:'Bu gün için not yok.'})}</div>`}};
App.views.tasks={title:'Görevler',render(){const all=Store.all('task').sort(by('ca'));
  return `<div class="row"><button class="ib" data-act="back">${ic('back')}</button><h1 class="sp">Görevler</h1><button class="btn pri sm" data-act="new" data-type="task">${ic('plus')} Görev</button></div>
  <p class="muted">Günlük, haftalık ve aylık tekrarlanan görevler. "Otomatik" görevler ilgili kayıt girildiğinde kendiliğinden tamamlanır. Saat belirlediğiniz görevler için uygulama açıkken hatırlatma gösterilir.</p>
  ${['Günlük','Haftalık','Aylık'].map(f=>{const l=all.filter(t=>t.freq===f);return `<div class="hd"><h2>${f}</h2></div><div class="card">${listHtml(l,{empty:'Görev yok.'})}</div>`}).join('')}
  <div class="hd"><h2>Son 7 günün tamamlanma oranı</h2></div><div class="card">${Charts.set('taskpct',{kind:'bar',h:180,yMax:100,yFmt:v=>'%'+v,bars:Array.from({length:7},(_,i)=>{const d=addDays(today(),i-6);return{label:fDs(d),v:[{v:Tasks.pct(d),c:'var(--pri)'}]}})})}</div>`}};

// ---------- Takvim ----------
App.views.calendar={title:'Takvim',sel:null,render(arg){
  const t=today();const sel=this.sel||t;const mk=/^\d{4}-\d{2}$/.test(arg)?arg:sel.slice(0,7);const [y,m]=mk.split('-').map(Number);
  const first=new Date(y,m-1,1);const start=addDays(ymd(first),-((first.getDay()+6)%7));const days=Array.from({length:42},(_,i)=>addDays(start,i));
  const ev=this.events(days[0],days[41]);const byD={};for(const e of ev)(byD[e.d]??=[]).push(e);
  const prev=ymd(new Date(y,m-2,1)).slice(0,7),next=ymd(new Date(y,m,1)).slice(0,7);
  const dayEv=byD[sel]||[];
  return `<div class="row"><h1 class="sp">${esc(fMonth(mk))}</h1><button class="ib" data-act="go" data-r="calendar-${prev}" aria-label="Önceki ay">${ic('back')}</button><button class="ib" data-act="go" data-r="calendar-${next}" aria-label="Sonraki ay" style="transform:scaleX(-1)">${ic('back')}</button></div>
  <section class="card" style="margin-top:10px"><div class="cal">${['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map(x=>`<div class="dn">${x}</div>`).join('')}${days.map(d=>`<button class="${d.slice(0,7)!==mk?'o':''} ${d===t?'td':''} ${d===sel?'sel':''}" data-act="calday" data-d="${d}" aria-label="${esc(fD(d))}">${+d.slice(8)}<span class="dots">${uniq((byD[d]||[]).map(e=>e.cat)).slice(0,4).map(c=>`<i style="background:${CAT_COL[c]}"></i>`).join('')}</span></button>`).join('')}</div>
  <div class="legend" style="margin-top:10px">${[['vaccine','Aşı'],['visit','Doktor/diş'],['measure','Ölçüm'],['care','Bakım'],['event','Etkinlik'],['ms','Kazanım'],['memory','Anı']].map(([k,l])=>`<span><i style="background:${CAT_COL[k]}"></i>${l}</span>`).join('')}</div></section>
  <div class="hd"><h2>${esc(fD(sel))}</h2><button class="btn pri sm" data-act="new" data-type="event" data-pre='${esc(JSON.stringify({date:sel}))}'>${ic('plus')} Etkinlik</button></div>
  <div class="card">${dayEv.length?`<div class="list">${dayEv.map(e=>`<button class="it" ${e.rec?`data-act="open" data-type="${e.rec.type}" data-id="${esc(e.rec.id)}"`:`data-act="go" data-r="${e.href}"`}><span class="ic c-health" style="color:${CAT_COL[e.cat]}">${ic(CAT_IC[e.cat]||'cal')}</span><span class="tx"><b>${esc(e.title)}</b><small>${esc(e.sub||'')}</small></span><span class="rt">${esc(e.time||'')}</span></button>`).join('')}</div>`:'<div class="empty">Bu gün için kayıt veya plan yok.</div>'}</div>
  <div class="hd"><h2>Bildirim ayarları</h2><button class="btn ghost sm" data-act="go" data-r="settings-notif">Düzenle</button></div>`},
  events(from,to){const o=[];const add=(d,x)=>{if(d&&d>=from&&d<=to)o.push({d,...x})};
    for(const r of Store.all('vaccine'))add(dOf(r.date),{title:r.name,sub:'Yapıldı · '+(r.dose||''),cat:'vaccine',rec:r});
    for(const r of Store.all('visit'))add(dOf(r.date),{title:r.reason,sub:[r.doctor,r.place].filter(Boolean).join(' · '),cat:'visit',rec:r,time:fT(r.date)});
    for(const r of Store.all('measure'))add(r.at,{title:'Ölçüm',sub:TYPES.measure.row(r).t,cat:'measure',rec:r});
    for(const r of Store.all('ms'))add(r.date,{title:r.title,sub:MS_AREAS[r.area],cat:'ms',rec:r});
    for(const r of Store.all('memory'))add(r.date,{title:r.title,sub:r.cat,cat:'memory',rec:r});
    for(const r of Store.all('care'))if(['banyo','sackesim','eltirnak','ayaktirnak','kulak','sacyikama'].includes(r.kind))add(dOf(r.at),{title:CARE_KINDS[r.kind].label,sub:'Yapıldı',cat:'care',rec:r,time:fT(r.at)});
    for(const r of Rem.list(from,to))if(!r.daily&&!(r.cat==='vaccine'&&r.overdue))o.push({d:r.d,title:r.title,sub:r.ev?r.ev.kind:'Planlanan',cat:r.cat,href:r.href,rec:r.ev||null,time:r.time});
    for(const v of Calc.vaccinePlan())if(!v.rec&&v.due<today())add(v.due,{title:`${v.name} · ${v.dose}`,sub:'Önerilen tarih (kayıt yok)',cat:'vaccine',href:'health-vaccines'});
    return o.sort((a,b)=>(a.time||'').localeCompare(b.time||''))}};

// ---------- Menü ----------
const MODULES=[['sleep','Uyku','moon','c-sleep'],['food','Beslenme','food','c-food'],['care','Temizlik ve bakım','bath','c-care'],['health','Sağlık','heart','c-health'],['growth','Boy ve kilo','ruler','c-health'],['milestones','Gelişim basamakları','star','c-play'],['play','Oyun ve aktiviteler','play','c-play'],['memories','Anılar ve albüm','camera','c-mem'],['wardrobe','Gardırop','shirt','c-food'],['calendar','Takvim','cal','c-sleep'],['reports','Raporlar','chart','c-care'],['assistant','Ebeveyn asistanı','sparkle','c-play'],['search','Arama ve kayıtlar','search','c-mem'],['family','Aile paylaşımı','users','c-care'],['settings','Ayarlar ve yedek','gear','c-mem']];
App.views.menu={title:'Tüm bölümler',render(){return `<h1>Tüm bölümler</h1><p class="muted">${esc(App.child.name)} için her şey tek yerde.</p><div class="menu-grid" style="margin-top:14px">${MODULES.map(([r,l,i,c])=>`<button class="tile ${c}" data-act="go" data-r="${r}"><span class="ic">${ic(i)}</span><b>${l}</b></button>`).join('')}</div>
  ${App.children().length>1||true?`<div class="hd"><h2>Çocuk profilleri</h2><button class="btn ghost sm" data-act="newChild">${ic('plus')} Ekle</button></div><div class="card"><div class="list">${App.children().map(c=>`<button class="it" data-act="setChild" data-id="${esc(c.id)}">${avatar(c,38)}<span class="tx"><b>${esc(c.name)} ${esc(c.surname||'')}</b><small>${esc(ageShort(c.birth))}</small></span><span class="rt">${c.id===App.cid?'<span class="pill g">Seçili</span>':''}</span></button>`).join('')}</div></div>`:''}`}};
App.views.dev={title:'Gelişim',render(){const c=App.child;const lm=Store.all('measure').sort(by('at',-1))[0];const ms=Store.all('ms').sort(by('date',-1)).slice(0,5);
  return `<h1>Gelişim</h1><p class="muted">${esc(c.name)} doğduğundan bu yana: ${esc(ageLong(c.birth))}.</p><div class="menu-grid" style="margin-top:14px">${[['growth','Boy ve kilo','ruler','c-health'],['milestones','Gelişim basamakları','star','c-play'],['health','Sağlık ve aşılar','heart','c-health'],['memories-timeline','Zaman çizelgesi','clock','c-mem'],['memories-month','Aylık özet','book','c-care'],['reports','Raporlar','chart','c-care']].map(([r,l,i,cl])=>`<button class="tile ${cl}" data-act="go" data-r="${r}"><span class="ic">${ic(i)}</span><b>${l}</b></button>`).join('')}</div>
  <div class="hd"><h2>Son ölçüm</h2></div><div class="card">${lm?Growth.summary(lm):'<div class="empty">Henüz ölçüm yok.</div>'}</div>
  <div class="hd"><h2>Son kazanımlar</h2><button class="btn ghost sm" data-act="go" data-r="milestones">Tümü</button></div><div class="card">${listHtml(ms,{empty:'Henüz kazanım kaydı yok.'})}</div>`}};

// ---------- Olaylar ----------
const ACT={
  go:d=>App.go(d.r),back:()=>history.length>1?history.back():App.go('home'),
  open:d=>openRec(d.type,d.id),
  new:d=>openRec(d.type,null,d.pre?JSON.parse(d.pre):null),
  task:d=>Tasks.toggle(d.id,d.d),
  calday:d=>{App.views.calendar.sel=d.d;const mk=d.d.slice(0,7);if(location.hash!=='#calendar-'+mk)App.go('calendar-'+mk);else App.renderView()},
  setChild:d=>{App.setChild(d.id);App.go('home')},
  newChild:()=>{if(!App.can('write','child'))return toast('Profil ekleme yetkiniz yok.');Form.open({title:'Çocuk profili',fields:TYPES.child.fields(),values:{},rk:'child:',onSave:async o=>{const r=await Store.save('child',o);LS.set('by_cid',r.id);App.cid=r.id;App.pickChild();if(!Store.all('task').length)await Tasks.seed(r.id);App.go('home')}})},
  quick:async d=>{const q=d.q;
    if(q==='sleepToggle')return Sleep.toggle();
    if(q==='water200'){await Store.save('water',{at:nowDT(),drink:'Su',ml:200});return toast('200 ml su eklendi')}
    if(q.startsWith('care:'))return openRec('care',null,{kind:q.slice(5),at:nowDT()});
    if(q.startsWith('new:'))return openRec(q.slice(4),null)},
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(!t)return;const sc=t.closest('.scrim');if(Sheet.stack.length&&sc!==Sheet.top())return;const f=ACT[t.dataset.act];if(f){e.preventDefault();f(t.dataset,t,e)}});

function plusSheet(){const s=Sheet.open(`<div class="sh"><h2>Ne kaydetmek istersiniz?</h2><button class="ib" data-close aria-label="Kapat">${ic('x')}</button></div><div class="sb">${quickGrid(false)}</div>`);s.addEventListener('click',e=>{if(e.target.closest('[data-close]'))return Sheet.close();const q=e.target.closest('[data-q]');if(q){e.stopPropagation();Sheet.close();ACT.quick(q.dataset)}},true)}
