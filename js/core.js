// Büyüyoruz — çekirdek: yardımcılar, veri katmanı (bulut + çevrimdışı kuyruk), formlar, grafikler, yönlendirme.
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const ldt=d=>`${ymd(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const today=()=>ymd(new Date());
const nowDT=()=>ldt(new Date());
const pd=s=>{if(!s)return null;if(s instanceof Date)return s;if(/^\d{4}-\d{2}-\d{2}$/.test(s))return new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10));const d=new Date(s);return isNaN(d)?null:d};
const dOf=s=>s?String(s).slice(0,10):'';
const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const daysBetween=(a,b)=>Math.round((pd(dOf(b))-pd(dOf(a)))/864e5);
const weekStart=s=>{const d=pd(dOf(s));const w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return ymd(d)};
const monthKey=s=>dOf(s).slice(0,7);
const TRM=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const TRD=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
const fD=s=>{const d=pd(s);return d?`${d.getDate()} ${TRM[d.getMonth()]} ${d.getFullYear()}`:''};
const fDs=s=>{const d=pd(s);return d?`${d.getDate()} ${TRM[d.getMonth()].slice(0,3)}`:''};
const fT=s=>s&&s.length>10?s.slice(11,16):'';
const fDT=s=>s?(fD(s)+(fT(s)?' · '+fT(s):'')):'';
const fMonth=k=>{const [y,m]=k.split('-');return `${TRM[+m-1]} ${y}`};
const relDay=s=>{const n=daysBetween(today(),dOf(s));return n===0?'Bugün':n===-1?'Dün':n===1?'Yarın':n<0?`${-n} gün önce`:`${n} gün sonra`};
const mins=(a,b)=>Math.max(0,Math.round((pd(b)-pd(a))/6e4));
const fDur=m=>{if(m==null||isNaN(m))return '—';m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?`${h} sa${r?' '+r+' dk':''}`:`${r} dk`};
const num=v=>{if(v===''||v==null)return null;const n=parseFloat(String(v).replace(',','.'));return isNaN(n)?null:n};
const fN=(n,d=1)=>n==null?'—':Number(n).toLocaleString('tr-TR',{maximumFractionDigits:d});
const sum=a=>a.reduce((x,y)=>x+(+y||0),0);
const avg=a=>a.length?sum(a)/a.length:null;
const uniq=a=>[...new Set(a)];
const by=(k,dir=1)=>(a,b)=>((a[k]||'')<(b[k]||'')?-1:(a[k]||'')>(b[k]||'')?1:0)*dir;
const trLower=s=>String(s||'').toLocaleLowerCase('tr-TR');

function diffYMD(a,b){a=pd(a);b=pd(b)||new Date();let y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();if(d<0){m--;d+=new Date(b.getFullYear(),b.getMonth(),0).getDate()}if(m<0){y--;m+=12}return{y,m,d}}
function ageMonths(birth,at){if(!birth)return 0;const {y,m,d}=diffYMD(birth,at||new Date());return y*12+m+d/30.44}
function ageShort(birth,at){if(!birth)return '';const {y,m,d}=diffYMD(birth,at);if(y<0)return '';if(y>=1)return `${y} yaş${m?' '+m+' aylık':'ında'}`;if(m>=1)return `${m} aylık`;const dd=daysBetween(birth,dOf(at?ldt(pd(at)):today()));return dd?`${dd} günlük`:'yeni doğmuş'}
function ageLong(birth,at){if(!birth)return '';const {y,m,d}=diffYMD(birth,at);const p=[];if(y)p.push(y+' yıl');if(m)p.push(m+' ay');p.push(d+' gün');return p.join(' ')}
// Türkçe ilgi eki: Kutay'ın, Ece'nin, Umut'un
function gen(name){name=String(name||'').trim();if(!name)return '';const v=[...trLower(name)].filter(c=>'aeıioöuü'.includes(c));const lv=v[v.length-1]||'e';const suf={a:'ın',ı:'ın',e:'in',i:'in',o:'un',u:'un',ö:'ün',ü:'ün'}[lv];const endsV='aeıioöuü'.includes(trLower(name).slice(-1));return `${name}'${endsV?'n':''}${suf}`}
function ordTR(n){return ['','ilk','ikinci','üçüncü','dördüncü','beşinci','altıncı','yedinci','sekizinci','dokuzuncu','onuncu'][n]||n+'.'}

// ---------- Simgeler (sade çizgi) ----------
const IC={
home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
grow:'<path d="M4 20h16"/><path d="M7 20V12M12 20V7M17 20v-4"/>',
grid:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
food:'<path d="M5 3v8a2 2 0 0 0 4 0V3M7 11v10"/><path d="M16 3c-2 2-2 6 0 8v10"/>',
drop:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
bath:'<path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M6 12V6a2 2 0 0 1 4 0"/>',
heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
syringe:'<path d="M18 2l4 4M15 5l4 4M17 7L8 16l-4 0 0-4 9-9"/><path d="M10 10l2 2M7 13l2 2"/>',
steth:'<path d="M6 3v6a5 5 0 0 0 10 0V3"/><path d="M11 14v2a4 4 0 0 0 8 0v-2"/><circle cx="19" cy="12" r="2"/>',
ruler:'<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 8v3M11 8v4M15 8v3M19 8v4"/>',
therm:'<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>',
pill:'<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="M9 9l6 6"/>',
shirt:'<path d="M8 3l-5 4 3 3 2-1v12h8V9l2 1 3-3-5-4c-1 2-2.5 3-4 3S9 5 8 3z"/>',
play:'<circle cx="12" cy="12" r="9"/><path d="M8 12a4 4 0 0 0 8 0"/><path d="M9 9h.01M15 9h.01"/>',
star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
chart:'<path d="M4 20V4M4 20h16"/><path d="M8 16l4-5 3 3 5-7"/>',
cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14a5 5 0 0 1 5.5 5"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
check:'<path d="M5 12l5 5 9-10"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>',
back:'<path d="M15 5l-7 7 7 7"/>',
edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
cart:'<path d="M3 4h2l2.5 11h11L21 7H6.5"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
tooth:'<path d="M7 3c-3 0-4 3-3 6 1 2 1 4 2 8 .5 2 2.5 2 3 0l1-4c.3-1 1.7-1 2 0l1 4c.5 2 2.5 2 3 0 1-4 1-6 2-8 1-3 0-6-3-6-2 0-3 1-5 1S9 3 7 3z"/>',
scissors:'<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.5 8.5L20 18M8.5 15.5L20 6"/>',
hand:'<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7c-3 0-4.5-2-6-4l-1.5-3a1.5 1.5 0 0 1 2.5-1.5L8 15"/>',
foot:'<ellipse cx="11" cy="15" rx="4.5" ry="6"/><circle cx="8" cy="5" r="1.3"/><circle cx="11.5" cy="4" r="1.3"/><circle cx="15" cy="5.5" r="1.2"/>',
ear:'<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 0 1 4 0c0 1.5-2 2-2 3"/>',
diaper:'<path d="M3 7h18v3a9 9 0 0 1-18 0z"/><path d="M8 7l1 5M16 7l-1 5"/>',
eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
download:'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
upload:'<path d="M12 20V8M7 13l5-5 5 5M4 4h16"/>',
gift:'<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1.5S12 9 12 9zm0 0c2-4 6-4 6-1.5S12 9 12 9z"/>',
sparkle:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
word:'<path d="M4 7V5h16v2M12 5v14M9 19h6"/>',
};
const ic=(n,cls='')=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||IC.star}</svg>`;

// ---------- Bildirim ve iletişim kutuları ----------
function toast(msg,ms=2600){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=msg;document.body.append(t);setTimeout(()=>t.remove(),ms)}
const Sheet={
  stack:[],
  open(html,{onClose,cls=''}={}){const s=document.createElement('div');s.className='scrim';s.innerHTML=`<div class="sheet ${cls}" role="dialog" aria-modal="true">${html}</div>`;s.addEventListener('click',e=>{if(e.target===s)Sheet.close()});document.body.append(s);this.stack.push({el:s,onClose});document.body.style.overflow='hidden';setTimeout(()=>{const f=$('.sheet [autofocus]',s);f?.focus()},60);return s},
  close(){const t=this.stack.pop();if(!t)return;t.el.remove();t.onClose?.();if(!this.stack.length)document.body.style.overflow='';Form.cur=null;App.saveHot()},
  top(){return this.stack[this.stack.length-1]?.el}
};
addEventListener('keydown',e=>{if(e.key==='Escape'&&Sheet.stack.length)Sheet.close()});
function confirmBox(text,ok='Evet',danger=false){return new Promise(res=>{const s=Sheet.open(`<div class="sh"><h2>Emin misiniz?</h2></div><div class="sb"><p>${esc(text)}</p></div><div class="sf"><button class="btn" data-x="0">Vazgeç</button><button class="btn ${danger?'dan':'pri'}" data-x="1" autofocus>${esc(ok)}</button></div>`,{onClose:()=>res(false)});s.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b)return;const v=b.dataset.x==='1';Sheet.stack.at(-1).onClose=null;Sheet.close();res(v)})})}

// ---------- Veri katmanı ----------
// Kayıt türleri iki gruba ayrılır:
//  - Günlük kayıtlar (LOG): çocuk ve hafta başına bir belgede toplanır (weeks/<cid>_<pazartesi>), belge sayısı sınırlı kalır.
//  - Varlıklar (ITEM): her biri kendi belgesinde (items/<id>): ölçüm, aşı, anı, kıyafet, görev vb.
const LOG_TYPES=new Set(['sleep','meal','water','care','act','fever','med','obs','done','symptom']);
const GLOBAL_TYPES=new Set(['child','settings','member']);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

const IDB={
  db:null,
  open(){return new Promise((res,rej)=>{try{const q=indexedDB.open('buyuyorum',1);q.onupgradeneeded=()=>q.result.createObjectStore('recs',{keyPath:'id'});q.onsuccess=()=>res(this.db=q.result);q.onerror=()=>rej(q.error)}catch(e){rej(e)}})},
  tx(mode){return this.db.transaction('recs',mode).objectStore('recs')},
  all(){return new Promise((res,rej)=>{const q=this.tx('readonly').getAll();q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})},
  put(r){return new Promise((res,rej)=>{const q=this.tx('readwrite').put(r);q.onsuccess=()=>res();q.onerror=()=>rej(q.error)})},
  del(id){return new Promise((res,rej)=>{const q=this.tx('readwrite').delete(id);q.onsuccess=()=>res();q.onerror=()=>rej(q.error)})},
};

const Store={
  recs:new Map(), mode:'local', db:null, me:null, canWrite:true, loaded:false, stale:false,
  outbox:[], pending:new Map(), wkIndex:new Map(), flushing:false, retry:0, err:'',
  all(type,{any=false}={}){const out=[];for(const r of this.recs.values())if(r.type===type&&!r._del&&(any||GLOBAL_TYPES.has(type)||r.cid===App.cid))out.push(r);return out},
  get(id){const r=this.recs.get(id);return r&&!r._del?r:null},
  clean(o){const r={};for(const [k,v] of Object.entries(o)){if(k.startsWith('_')&&k!=='_del')continue;r[k]=v===undefined||v===''?null:v}return r},
  async save(type,data){
    if(!App.can('write',type)){toast('Bu işlem için yetkiniz yok.');throw new Error('perm')}
    const now=new Date().toISOString();const old=data.id?this.recs.get(data.id):null;
    const rec=this.clean({...(old||{}),...data,type,id:data.id||uid(),ua:now,eb:this.me||'local'});
    if(!old){rec.ca=now;rec.by=this.me||'local'}
    if(!GLOBAL_TYPES.has(type)&&!rec.cid)rec.cid=App.cid;
    if(LOG_TYPES.has(type)&&!rec.at)rec.at=nowDT();
    this.recs.set(rec.id,rec);App.refresh();
    if(this.mode==='local'){try{await IDB.put(rec)}catch(e){toast('Kayıt cihaz belleğine yazılamadı.')}}
    else{
      if(LOG_TYPES.has(type)){const wk=this.wkId(rec);if(old&&this.wkId(old)!==wk)this.enqueue({op:'ldel',wk:this.wkId(old),id:rec.id});this.enqueue({op:'lput',wk,cid:rec.cid,ws:weekStart(rec.at),id:rec.id,body:rec})}
      else this.enqueue({op:'iset',id:rec.id,body:rec});
    }
    return rec;
  },
  async del(rec){
    if(!App.can('write',rec.type)){toast('Bu işlem için yetkiniz yok.');return}
    this.recs.delete(rec.id);App.refresh();
    if(this.mode==='local'){try{await IDB.del(rec.id)}catch{}}
    else if(LOG_TYPES.has(rec.type))this.enqueue({op:'ldel',wk:this.wkId(rec),id:rec.id});
    else this.enqueue({op:'idel',id:rec.id});
  },
  wkId(r){return `${r.cid||'x'}_${weekStart(r.at)}`},
  // Toplu içe aktarma (yedekten geri yükleme)
  async importMany(list){
    let n=0;const weeks={};
    for(const raw of list){if(!raw||!raw.type||!raw.id)continue;const r=this.clean(raw);
      if(this.mode==='local'){this.recs.set(r.id,r);try{await IDB.put(r)}catch{}}
      else if(LOG_TYPES.has(r.type)){if(!r.at)continue;this.recs.set(r.id,r);const wk=this.wkId(r);(weeks[wk]??={cid:r.cid,ws:weekStart(r.at),e:{}}).e[r.id]=r}
      else{this.recs.set(r.id,r);this.enqueue({op:'iset',id:r.id,body:r},true)}
      n++}
    for(const [wk,w] of Object.entries(weeks))this.enqueue({op:'lbulk',wk,cid:w.cid,ws:w.ws,e:w.e},true);
    this.persistOutbox();this.flush();App.refresh();return n;
  },
  // ---- Bulut: çevrimdışı kuyruk ----
  enqueue(op,quiet){this.outbox.push(op);const ids=op.e?Object.keys(op.e):[op.id];for(const i of ids)this.pending.set(i,(this.pending.get(i)||0)+1);if(!quiet){this.persistOutbox();this.flush()}App.syncBadge()},
  persistOutbox(){LS.set('by_outbox_v1',this.outbox)},
  done(op){const ids=op.e?Object.keys(op.e):[op.id];for(const i of ids){const n=(this.pending.get(i)||1)-1;n>0?this.pending.set(i,n):this.pending.delete(i)}},
  async flush(){
    if(this.flushing||!this.db||!this.outbox.length){App.syncBadge();return}
    this.flushing=true;App.syncBadge();
    while(this.outbox.length){
      const op=this.outbox[0];
      try{await this.run(op);this.outbox.shift();this.done(op);this.persistOutbox();this.retry=0;this.err=''}
      catch(e){
        const c=e?.code||'unavailable';
        if(c==='quota_exceeded'||c==='invalid_argument'||c==='transform_error'){this.outbox.shift();this.done(op);this.persistOutbox();toast(c==='quota_exceeded'?'Depolama alanı dolu: bazı kayıtlar buluta yazılamadı. Eski fotoğrafları silmeyi deneyin.':'Bir kayıt kaydedilemedi ('+(e.message||c)+').',5000);continue}
        if(c==='revoked'||c==='not_granted'){this.err='Bağlantı kesildi';break}
        this.err='Bağlantı bekleniyor';this.retry=Math.min(this.retry+1,6);setTimeout(()=>this.flush(),2000*2**this.retry);break}
    }
    this.flushing=false;App.syncBadge();
  },
  async run(op){
    const db=this.db;
    if(op.op==='iset')return db.collection('items').doc(op.id).set(op.body);
    if(op.op==='idel')return db.collection('items').doc(op.id).delete();
    const ref=db.collection('weeks').doc(op.wk);
    if(op.op==='ldel')return ref.update({e:{[op.id]:{_del:1,ua:new Date().toISOString()}}}).catch(e=>{if(e?.code!=='invalid_argument')throw e});
    const e=op.op==='lbulk'?op.e:{[op.id]:op.body};
    try{await ref.update({e})}
    catch(err){if(err?.code!=='invalid_argument')throw err;
      // Belge yoksa oluştur; varsa (eşzamanlı oluşturma) tekrar birleştir.
      const s=await ref.get();if(s.exists)await ref.update({e});else await ref.set({cid:op.cid,wk:op.ws,e})}
  },
  // ---- Başlatma ----
  async init(){
    this.outbox=LS.get('by_outbox_v1',[]);
    const cl=window.claude;
    let db=null;
    if(cl?.use){try{db=await cl.use('db')}catch{db=null}}
    if(db){
      this.mode='cloud';this.db=db;
      for(const op of this.outbox){const ids=op.e?Object.keys(op.e):[op.id];for(const i of ids)this.pending.set(i,(this.pending.get(i)||0)+1)}
      cl.use('user').then(async u=>{App.user=u;if(!u)return;try{this.me=await u.id()}catch{}try{const w=await u.can('data.write');if(w===false)this.canWrite=false}catch{}try{App.owner=await u.isOwner()}catch{}App.refresh()}).catch(()=>{});
      await this.subscribe();
      this.flush();
      addEventListener('online',()=>{this.retry=0;this.flush()});
    }else{
      this.mode='local';
      try{await IDB.open();for(const r of await IDB.all())this.recs.set(r.id,r)}catch{this.err='Cihaz belleği kullanılamıyor'}
      this.loaded=true;
    }
  },
  subscribe(){
    return new Promise(res=>{
      let got=0;const fin=()=>{if(++got===2){this.loaded=true;clearTimeout(t);res()}};
      const t=setTimeout(()=>{this.stale=true;this.loaded=true;res();App.refresh()},10000);
      let f1=false,f2=false;
      this.db.collection('items').onSnapshot(s=>{
        for(const ch of s.docChanges()){const id=ch.doc.id;if(this.pending.has(id))continue;
          if(ch.type==='removed')this.recs.delete(id);else this.recs.set(id,{...ch.doc.data(),id})}
        if(!s.metadata.fromCache){this.stale=false;if(!f1){f1=true;fin()}}
        App.refresh();
      },e=>{this.err='Veriler alınamadı';if(!f1){f1=true;fin()}App.refresh()});
      this.db.collection('weeks').onSnapshot(s=>{
        for(const ch of s.docChanges()){const wk=ch.doc.id;const prev=this.wkIndex.get(wk)||new Set();
          if(ch.type==='removed'){for(const i of prev){const c=this.recs.get(i);if(!this.pending.has(i)&&(!c||c._wk===wk))this.recs.delete(i)}this.wkIndex.delete(wk);continue}
          const e=ch.doc.data().e||{};const ids=new Set(Object.keys(e));
          const here=i=>{const c=this.recs.get(i);return !c||!c._wk||c._wk===wk};
          for(const i of prev)if(!ids.has(i)&&!this.pending.has(i)&&here(i))this.recs.delete(i);
          for(const [i,b] of Object.entries(e)){if(this.pending.has(i))continue;const c=this.recs.get(i);
            // Bir kayıt başka bir haftaya taşındıysa eski haftadaki silme işareti onu etkilemez
            if(b._del||!b.type){if(here(i))this.recs.delete(i);continue}
            if(c&&c._wk&&c._wk!==wk&&(c.ua||'')>(b.ua||''))continue;
            this.recs.set(i,{...b,id:i,_wk:wk})}
          this.wkIndex.set(wk,ids)}
        if(!s.metadata.fromCache){this.stale=false;if(!f2){f2=true;fin()}}
        App.refresh();
      },e=>{this.err='Veriler alınamadı';if(!f2){f2=true;fin()}App.refresh()});
    });
  },
};

// Kişi adları (kaydı kim ekledi)
const Names={
  map:{},asked:new Set(),
  name(id){if(!id||id==='local')return Store.mode==='local'?'Bu cihaz':'Aile üyesi';const m=Store.all('member').find(x=>x.uid===id);if(m?.label)return m.label;if(id===Store.me)return 'Siz';return this.map[id]||'Aile üyesi'},
  async want(ids){const u=App.user;if(!u?.profiles)return;const miss=uniq(ids).filter(i=>i&&i!=='local'&&!this.asked.has(i));if(!miss.length)return;miss.forEach(i=>this.asked.add(i));try{const ps=await u.profiles(miss);let ch=false;for(const i of miss){const n=ps?.[i]?.name||'';if(n){this.map[i]=n;ch=true}}if(ch)App.refresh()}catch{}}
};

// Medya: fotoğraf / video yükleme
const Media={
  url(m){if(!m)return '';if(m.id)return '/_blob/'+encodeURIComponent(m.id);if(m.d&&String(m.d).startsWith('data:'))return m.d;return ''},
  async shrink(file,max=1600,q=.85){
    try{const bmp=await createImageBitmap(file);const s=Math.min(1,max/Math.max(bmp.width,bmp.height));const c=document.createElement('canvas');c.width=Math.round(bmp.width*s);c.height=Math.round(bmp.height*s);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(r,'image/jpeg',q))}catch{return file}
  },
  async add(file){
    const isV=file.type.startsWith('video/');
    if(!isV&&!file.type.startsWith('image/'))throw new Error('Yalnızca fotoğraf veya video eklenebilir.');
    const assets=await App.cap('assets');
    if(assets){const blob=isV?file:await this.shrink(file);const r=await assets.upload(blob);return{id:r.id,k:isV?'v':'i'}}
    if(Store.mode==='cloud')throw new Error('Fotoğraf yükleme izniniz yok (yalnızca Düzenleyiciler yükleyebilir).');
    if(isV)throw new Error('Bu görünümde video yalnızca bulut kaydı açıkken eklenebilir.');
    const blob=await this.shrink(file,1000,.8);
    const d=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(blob)});
    return{d,k:'i'};
  },
  html(m,cls=''){const u=this.url(m);if(!u)return '';return m.k==='v'?`<video class="${cls}" src="${esc(u)}" controls playsinline preload="metadata"></video>`:`<img class="${cls}" src="${esc(u)}" alt="" loading="lazy">`}
};

// ---------- Formlar ----------
// Alan: {k, l, t, o, req, ph, unit, when, half, step, min, max, help}
const Form={
  cur:null,
  open({title,fields,values={},onSave,onDelete,rk,intro='',saveLabel='Kaydet'}){
    const v={...values};
    const s=Sheet.open(`<div class="sh"><button class="ib" data-close aria-label="Kapat">${ic('x')}</button><h2>${esc(title)}</h2></div>
      <form class="sb" novalidate>${intro}${this.fieldsHtml(fields,v)}</form>
      <div class="sf">${onDelete?`<button class="btn dan" data-del type="button">Sil</button>`:''}<button class="btn pri" data-save type="button">${esc(saveLabel)}</button></div>`);
    const form=$('form',s);
    const media={};for(const f of fields)if(f.t==='photos'){media[f.k]=[...(v[f.k]||[])];this.drawPhotos(s,f.k,media[f.k])}
    const read=()=>{const o={};for(const f of fields){if(f.t==='info')continue;const el=form.elements[f.k];
        if(f.t==='photos')o[f.k]=media[f.k];
        else if(f.t==='chips')o[f.k]=$$(`[data-f="${f.k}"] .chip.on`,s).map(b=>b.dataset.v);
        else if(f.t==='chip1'){const b=$(`[data-f="${f.k}"] .chip.on`,s);o[f.k]=b?b.dataset.v:null}
        else if(f.t==='tags')o[f.k]=$$(`[data-f="${f.k}"] .chip`,s).map(b=>b.dataset.v);
        else if(f.t==='check')o[f.k]=!!el?.checked;
        else if(f.t==='num')o[f.k]=num(el?.value);
        else o[f.k]=el?.value?.trim()??null}
      return o};
    const vis=()=>{const o=read();for(const f of fields)if(f.when){const w=$(`[data-wrap="${f.k}"]`,s);if(w)w.hidden=!f.when(o)}this.cur={rk,vals:o};App.saveHot()};
    vis();
    s.addEventListener('click',async e=>{
      const t=e.target;
      if(t.closest('[data-close]'))return Sheet.close();
      const ch=t.closest('.chip[data-v]');
      if(ch&&ch.closest('[data-f]')){const box=ch.closest('[data-f]');const ty=box.dataset.ty;if(ty==='chip1'){const was=ch.classList.contains('on');$$('.chip',box).forEach(b=>b.classList.remove('on'));if(!was)ch.classList.add('on')}else if(ty==='tags'){ch.remove()}else ch.classList.toggle('on');vis();return}
      const sg=t.closest('[data-sug]');if(sg){this.addTag(s,sg.dataset.f,sg.dataset.sug);vis();return}
      const rm=t.closest('[data-rmph]');if(rm){const [k,i]=rm.dataset.rmph.split('|');media[k].splice(+i,1);this.drawPhotos(s,k,media[k]);return}
      const nw=t.closest('[data-now]');if(nw){const el=form.elements[nw.dataset.now];el.value=el.type==='date'?today():el.type==='time'?nowDT().slice(11):nowDT();vis();return}
      if(t.closest('[data-del]')){if(await confirmBox('Bu kayıt kalıcı olarak silinecek.','Sil',true)){await onDelete();Sheet.close();toast('Silindi')}return}
      if(t.closest('[data-save]')){
        const o=read();
        for(const f of fields){const w=$(`[data-wrap="${f.k}"]`,s);if(w?.hidden)continue;if(f.req&&(o[f.k]==null||o[f.k]===''||(Array.isArray(o[f.k])&&!o[f.k].length))){toast(`"${f.l}" alanı gerekli.`);form.elements[f.k]?.focus();return}
          if(f.t==='num'&&o[f.k]!=null&&((f.min!=null&&o[f.k]<f.min)||(f.max!=null&&o[f.k]>f.max))){toast(`"${f.l}" ${f.min??''}–${f.max??''} aralığında olmalı.`);form.elements[f.k]?.focus();return}
          if(f.past&&o[f.k]){const v=String(o[f.k]);const d=v.slice(0,10);if(v>(v.length>10?nowDT():today())&&d>today()){toast(`"${f.l}" ileri bir tarih olamaz.`);form.elements[f.k]?.focus();return}const b=App.child?.birth;if(f.past!=='nobirth'&&b&&d<b){toast(`"${f.l}" doğum tarihinden (${fD(b)}) önce olamaz.`);form.elements[f.k]?.focus();return}}}
        const btn=t.closest('[data-save]');btn.disabled=true;
        try{const r=await onSave(o);if(r!==false){Sheet.close();toast('Kaydedildi')}}catch(err){if(err?.message!=='perm')toast(err?.message||'Kaydedilemedi')}finally{btn.disabled=false}
      }
    });
    s.addEventListener('input',vis);s.addEventListener('change',async e=>{
      const fi=e.target.closest('input[type=file][data-ph]');
      if(fi){const k=fi.dataset.ph;for(const file of fi.files){const tmp={busy:1};media[k].push(tmp);this.drawPhotos(s,k,media[k]);try{const m=await Media.add(file);media[k][media[k].indexOf(tmp)]=m}catch(err){media[k].splice(media[k].indexOf(tmp),1);toast(err.message||'Yüklenemedi',4000)}this.drawPhotos(s,k,media[k])}fi.value=''}
      vis()});
    s.addEventListener('keydown',e=>{const ti=e.target.closest('[data-tagin]');if(ti&&(e.key==='Enter'||e.key===',')){e.preventDefault();const val=ti.value.trim().replace(/,$/,'');if(val){this.addTag(s,ti.dataset.tagin,val);ti.value='';vis()}}});
    s.addEventListener('focusout',e=>{const ti=e.target.closest('[data-tagin]');if(ti&&ti.value.trim()){this.addTag(s,ti.dataset.tagin,ti.value.trim());ti.value='';vis()}});
    return s;
  },
  addTag(s,k,val){const box=$(`[data-f="${k}"]`,s);if($$('.chip',box).some(b=>trLower(b.dataset.v)===trLower(val)))return;box.insertAdjacentHTML('beforeend',`<button type="button" class="chip on" data-v="${esc(val)}">${esc(val)} ×</button>`)},
  drawPhotos(s,k,arr){const box=$(`[data-phs="${k}"]`,s);if(!box)return;box.innerHTML=arr.map((m,i)=>`<div class="p">${m.busy?'<div class="splash small">Yükleniyor…</div>':Media.html(m)}${m.busy?'':`<button type="button" data-rmph="${k}|${i}" aria-label="Kaldır">×</button>`}</div>`).join('')+`<label class="add">${ic('camera')}<input type="file" data-ph="${k}" accept="image/*,video/*" multiple hidden></label>`},
  fieldsHtml(fields,v){
    let h='',half=[];
    const flush=()=>{if(half.length){h+=`<div class="fr">${half.join('')}</div>`;half=[]}};
    for(const f of fields){const x=this.field(f,v[f.k]);if(f.half)half.push(x);else{flush();h+=x}if(half.length===2)flush()}
    flush();return h;
  },
  field(f,val){
    const id='f_'+f.k;const lab=`<label for="${id}">${esc(f.l)}${f.unit?` (${esc(f.unit)})`:''}${f.req?' *':''}</label>`;
    let inp='';
    const now=f.t==='dt'||f.t==='date'||f.t==='time'?`<button type="button" class="btn ghost sm" data-now="${f.k}">Şimdi</button>`:'';
    switch(f.t){
      case 'textarea':inp=`<textarea id="${id}" name="${f.k}" placeholder="${esc(f.ph||'')}">${esc(val||'')}</textarea>`;break;
      case 'num':inp=`<input id="${id}" name="${f.k}" type="number" inputmode="decimal" step="${f.step||'any'}" ${f.min!=null?`min="${f.min}"`:''} ${f.max!=null?`max="${f.max}"`:''} value="${val??''}" placeholder="${esc(f.ph||'')}">`;break;
      case 'date':inp=`<div class="row"><input class="inp" style="flex:1" id="${id}" name="${f.k}" type="date" value="${esc(val||'')}">${now}</div>`;break;
      case 'dt':inp=`<div class="row"><input class="inp" style="flex:1" id="${id}" name="${f.k}" type="datetime-local" value="${esc(val||'')}">${now}</div>`;break;
      case 'time':inp=`<input id="${id}" name="${f.k}" type="time" value="${esc(val||'')}">`;break;
      case 'sel':inp=`<select id="${id}" name="${f.k}"><option value="">Seçin</option>${f.o.map(o=>{const [ov,ol]=Array.isArray(o)?o:[o,o];return `<option value="${esc(ov)}" ${String(val??'')===String(ov)?'selected':''}>${esc(ol)}</option>`}).join('')}</select>`;break;
      case 'chips':case 'chip1':{const sel=f.t==='chips'?(val||[]):[val];inp=`<div class="chips" data-f="${f.k}" data-ty="${f.t}">${f.o.map(o=>{const [ov,ol]=Array.isArray(o)?o:[o,o];return `<button type="button" class="chip ${sel.includes(ov)?'on':''}" data-v="${esc(ov)}">${esc(ol)}</button>`}).join('')}</div>`;break}
      case 'tags':{const sug=(typeof f.o==='function'?f.o():f.o)||[];inp=`<div class="chips" data-f="${f.k}" data-ty="tags">${(val||[]).map(x=>`<button type="button" class="chip on" data-v="${esc(x)}">${esc(x)} ×</button>`).join('')}</div><input class="inp" data-tagin="${f.k}" id="${id}" placeholder="${esc(f.ph||'Yazıp Enter\'a basın')}" enterkeyhint="done">${sug.length?`<div class="chips" style="margin-top:6px">${sug.slice(0,12).map(x=>`<button type="button" class="chip" data-sug="${esc(x)}" data-f="${f.k}">+ ${esc(x)}</button>`).join('')}</div>`:''}`;break}
      case 'photos':inp=`<div class="photos" data-phs="${f.k}"></div>`;break;
      case 'check':return `<div class="f" data-wrap="${f.k}"><label class="row" style="color:var(--ink)"><input type="checkbox" name="${f.k}" ${val?'checked':''} style="width:22px;height:22px"> ${esc(f.l)}</label></div>`;
      case 'info':return `<div class="note" style="margin-bottom:14px" data-wrap="${f.k}">${f.html||esc(f.l)}</div>`;
      default:inp=`<input id="${id}" name="${f.k}" type="text" value="${esc(val||'')}" placeholder="${esc(f.ph||'')}" ${f.list?`list="dl_${f.k}"`:''}>${f.list?`<datalist id="dl_${f.k}">${f.list().map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`:''}`;
    }
    return `<div class="f" data-wrap="${f.k}">${lab}${inp}${f.help?`<small class="muted">${esc(f.help)}</small>`:''}</div>`;
  }
};

// ---------- Grafikler (SVG, genişliğe göre çizilir) ----------
const Charts={
  specs:new Map(),ro:null,
  bind(root){if(!this.ro)this.ro=new ResizeObserver(es=>{for(const e of es)this.draw(e.target)});for(const svg of $$('svg[data-chart]',root)){this.ro.observe(svg);this.draw(svg)}},
  set(key,spec){this.specs.set(key,spec);return `<svg class="chart" data-chart="${key}" role="img" aria-label="${esc(spec.title||'Grafik')}" style="height:${spec.h||220}px"></svg>`},
  draw(svg){const sp=this.specs.get(svg.dataset.chart);if(!sp)return;const W=svg.clientWidth||320,H=sp.h||220;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=sp.kind==='bar'?this.bar(sp,W,H):this.line(sp,W,H)},
  ticks(lo,hi,n=5){const span=hi-lo||1;const st=Math.pow(10,Math.floor(Math.log10(span/n)));const m=[1,2,2.5,5,10].find(x=>span/(st*x)<=n)*st;const out=[];for(let v=Math.ceil(lo/m)*m;v<=hi+1e-9;v+=m)out.push(+v.toFixed(6));return out},
  line(sp,W,H){
    const L=40,R=12,T=12,B=26;const all=sp.series.flatMap(s=>s.pts);const bandPts=(sp.bands||[]).flatMap(b=>b.pts);
    if(!all.length&&!bandPts.length)return `<text x="${W/2}" y="${H/2}" text-anchor="middle">Henüz veri yok</text>`;
    const xs=[...all,...bandPts].map(p=>p.x),ys=[...all,...bandPts].map(p=>p.y).filter(v=>v!=null);
    let x0=sp.xMin??Math.min(...xs),x1=sp.xMax??Math.max(...xs);if(x0===x1){x0-=1;x1+=1}
    let y0=sp.yMin??Math.min(...ys),y1=sp.yMax??Math.max(...ys);const pdg=(y1-y0)*.08||1;if(sp.yMin==null)y0-=pdg;if(sp.yMax==null)y1+=pdg;
    const X=x=>L+(x-x0)/(x1-x0)*(W-L-R),Y=y=>T+(1-(y-y0)/(y1-y0))*(H-T-B);
    let g='';
    for(const t of this.ticks(y0,y1,4))g+=`<line class="ax" x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L-6}" y="${Y(t)+4}" text-anchor="end">${esc(sp.yFmt?sp.yFmt(t):fN(t))}</text>`;
    const xt=sp.xTicks||this.ticks(x0,x1,Math.max(2,Math.floor(W/80)));
    for(const t of xt)if(t>=x0&&t<=x1)g+=`<text x="${X(t)}" y="${H-8}" text-anchor="middle">${esc(sp.xFmt?sp.xFmt(t):fN(t))}</text>`;
    for(const b of sp.bands||[]){if(b.pts.length<2)continue;const d=b.pts.map((p,i)=>`${i?'L':'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');g+=`<path d="${d}" fill="none" stroke="${b.color}" stroke-width="${b.w||1.2}" ${b.dash?`stroke-dasharray="${b.dash}"`:''} opacity=".9"/>`;if(b.label){const lp=b.pts[b.pts.length-1];g+=`<text x="${X(lp.x)-2}" y="${Y(lp.y)-3}" text-anchor="end" style="font-size:10px">${esc(b.label)}</text>`}}
    for(const s of sp.series){const p=s.pts.filter(q=>q.y!=null).sort((a,b)=>a.x-b.x);if(!p.length)continue;if(p.length>1)g+=`<path d="${p.map((q,i)=>`${i?'L':'M'}${X(q.x).toFixed(1)},${Y(q.y).toFixed(1)}`).join('')}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round"/>`;
      for(const q of p)g+=`<circle cx="${X(q.x)}" cy="${Y(q.y)}" r="4" fill="${s.color}" stroke="var(--card)" stroke-width="1.5"><title>${esc(q.t||fN(q.y))}</title></circle>`}
    return g;
  },
  bar(sp,W,H){
    const L=36,R=8,T=12,B=26;const n=sp.bars.length;if(!n)return '';
    const tot=sp.bars.map(b=>sum(b.v.map(x=>x.v)));const mx=Math.max(sp.yMax||0,...tot,...(sp.band||[0]))||1;
    const Y=v=>T+(1-v/mx)*(H-T-B);const bw=(W-L-R)/n;let g='';
    for(const t of this.ticks(0,mx,4))g+=`<line class="ax" x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L-5}" y="${Y(t)+4}" text-anchor="end">${esc(sp.yFmt?sp.yFmt(t):fN(t))}</text>`;
    if(sp.band)g+=`<rect x="${L}" width="${W-L-R}" y="${Y(sp.band[1])}" height="${Y(sp.band[0])-Y(sp.band[1])}" fill="var(--green)" opacity=".55"/>`;
    const every=Math.ceil(n/Math.max(1,Math.floor((W-L)/34)));
    sp.bars.forEach((b,i)=>{let acc=0;const x=L+i*bw+bw*.18,w=Math.max(2,bw*.64);
      for(const s of b.v){if(!s.v)continue;const y=Y(acc+s.v),h=Y(acc)-y;g+=`<rect x="${x}" y="${y}" width="${w}" height="${Math.max(0,h)}" rx="${Math.min(4,w/2)}" fill="${s.c}"><title>${esc(b.label+': '+(sp.yFmt?sp.yFmt(s.v):fN(s.v)))}</title></rect>`;acc+=s.v}
      if(i%every===0)g+=`<text x="${x+w/2}" y="${H-8}" text-anchor="middle">${esc(b.label)}</text>`});
    return g;
  }
};

// ---------- Dosya indirme ve dış kütüphaneler ----------
async function saveFile(filename,data){
  const dl=await App.cap('downloads');
  if(dl){try{await dl.save({filename,data});toast('Dosya hazır');return true}catch(e){if(e?.code==='declined')return false;toast(e?.code==='host_unavailable'?'Bu uygulama dosya kaydedemiyor; tarayıcıdan açın.':'Dosya kaydedilemedi: '+(e?.message||e?.code));return false}}
  try{const b=data instanceof Blob?data:new Blob([data]);const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);return true}catch{toast('Bu görünümde dosya indirilemiyor.');return false}
}
const libs={};
function loadLib(url,check){if(check())return Promise.resolve();return libs[url]??=new Promise((res,rej)=>{const s=document.createElement('script');s.src=url;s.onload=()=>res();s.onerror=()=>{delete libs[url];rej(new Error('Kütüphane yüklenemedi'))};document.head.append(s)})}
async function makePdf(el,filename){
  toast('PDF hazırlanıyor…',1800);
  await loadLib('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',()=>window.html2canvas);
  await loadLib('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',()=>window.jspdf);
  const canvas=await html2canvas(el,{scale:2,backgroundColor:'#ffffff',useCORS:true});
  const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:'mm',format:'a4'});
  const pw=210,ph=297,m=10,iw=pw-2*m;const pxPerMm=canvas.width/iw;const pageH=(ph-2*m)*pxPerMm;
  for(let y=0,p=0;y<canvas.height;y+=pageH,p++){const h=Math.min(pageH,canvas.height-y);const c=document.createElement('canvas');c.width=canvas.width;c.height=h;c.getContext('2d').drawImage(canvas,0,y,canvas.width,h,0,0,canvas.width,h);if(p)pdf.addPage();pdf.addImage(c.toDataURL('image/jpeg',.92),'JPEG',m,m,iw,h/pxPerMm)}
  return saveFile(filename,pdf.output('blob'));
}
function toCSV(rows){if(!rows.length)return '';const cols=uniq(rows.flatMap(r=>Object.keys(r)));const q=v=>{v=v==null?'':Array.isArray(v)?v.join('; '):typeof v==='object'?JSON.stringify(v):String(v);return /[";\n]/.test(v)?`"${v.replace(/"/g,'""')}"`:v};return '\ufeff'+[cols.join(';'),...rows.map(r=>cols.map(c=>q(r[c])).join(';'))].join('\r\n')}
