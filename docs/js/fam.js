// Telefon sürümü: Firebase ile aile eşitlemesi (Google ya da e-posta ile giriş, davet bağlantısı, roller).
// Claude sürümünde (window.claude) devreye girmez; orada Claude'un kendi veritabanı kullanılır.
'use strict';
const FB_CFG={apiKey:'AIzaSyBsiTg0XfOm6udnIqAeSFpx1-4eJYsF4GU',authDomain:'mehtex.firebaseapp.com',projectId:'mehtex',storageBucket:'mehtex.firebasestorage.app',messagingSenderId:'167313503892',appId:'1:167313503892:web:71b882d031dfcd7c8d6681'};
const FAM_ROOT='buyuyoruz';
const Fam={
  L:null,app:null,auth:null,db:null,user:null,fid:null,fam:null,unsubFam:null,loading:null,err:'',
  active(){return !!(this.fid&&this.user&&Store.mode==='cloud'&&!window.claude)},
  // Firebase kitaplığını yalnızca gerektiğinde yükle
  load(){if(this.loading)return this.loading;
    this.loading=new Promise((res,rej)=>{if(window.FBLIB)return res();const s=document.createElement('script');s.src='js/fb.js';s.onload=()=>res();s.onerror=()=>rej(new Error('Eşitleme modülü yüklenemedi. İnternet bağlantınızı kontrol edin.'));document.head.appendChild(s)})
    .then(()=>{const L=this.L=window.FBLIB;this.app=L.initializeApp(FB_CFG,'buyuyoruz');this.auth=L.getAuth(this.app);
      try{this.db=L.initializeFirestore(this.app,{localCache:L.persistentLocalCache()})}catch{this.db=L.initializeFirestore(this.app,{})}
      if(window.FB_EMU){L.connectAuthEmulator(this.auth,'http://127.0.0.1:9099',{disableWarnings:true});L.connectFirestoreEmulator(this.db,'127.0.0.1',8080)}
      return new Promise(r=>{let first=true;L.onAuthStateChanged(this.auth,u=>{this.user=u;if(first){first=false;r()}else App.refresh()})})});
    this.loading.catch(()=>{this.loading=null});return this.loading},
  famRef(fid=this.fid){return this.L.doc(this.db,FAM_ROOT,fid)},
  // Store'un beklediği veritabanı arayüzü (collection/doc/set/update/get/delete/onSnapshot)
  adapter(){const L=this.L,db=this.db,fid=this.fid;const code=e=>{const c=e?.code||'';const x=new Error(e?.message||c);x.code=c.includes('permission')?'not_granted':c.includes('resource-exhausted')?'quota_exceeded':c.includes('invalid-argument')?'transform_error':'unavailable';return x};
    const wrap=p=>p.catch(e=>{throw code(e)});
    return{collection:name=>{const col=L.collection(db,FAM_ROOT,fid,name);return{
      doc:id=>{const ref=L.doc(col,id);return{set:b=>wrap(L.setDoc(ref,b)),update:b=>wrap(L.setDoc(ref,b,{merge:true})),delete:()=>wrap(L.deleteDoc(ref)),get:()=>wrap(L.getDoc(ref)).then(s=>({exists:s.exists(),data:()=>s.data()}))}},
      onSnapshot:(cb,err)=>L.onSnapshot(col,{includeMetadataChanges:true},s=>cb({docChanges:()=>s.docChanges(),metadata:{fromCache:s.metadata.fromCache&&navigator.onLine}}),err)}}}},
  userApi(){const self=this;return{id:async()=>self.user.uid,can:async()=>self.role()!=='aile-okur',isOwner:async()=>self.fam?.owner===self.user.uid,
    profiles:async ids=>{const n=self.fam?.names||{};const o={};for(const i of ids)if(n[i])o[i]={name:n[i]};return o}}},
  role(){return this.fam?.members?.[this.user?.uid]||null},
  // Açılışta: bu cihazda bir aileye bağlıysa buluta bağlan
  async connect(){const fid=LS.get('by_fam','');if(!fid)return null;
    try{await this.load()}catch(e){this.err=e.message;return null}
    if(!this.user){this.err='Aile eşitlemesi için yeniden giriş yapın.';return null}
    this.fid=fid;
    try{const s=await this.L.getDoc(this.famRef());if(!s.exists()||!(this.user.uid in (s.data().members||{}))){this.err='Bu aileye erişiminiz yok ya da aileden çıkarıldınız.';LS.set('by_fam','');this.fid=null;return null}this.fam=s.data()}
    catch(e){this.err='Aile bilgisi alınamadı; çevrimdışıysanız son kayıtlar gösterilir.';this.fam=this.fam||{members:{[this.user.uid]:'ebeveyn'},names:{}}}
    this.unsubFam=this.L.onSnapshot(this.famRef(),s=>{if(!s.exists())return;const d=s.data();if(!(this.user.uid in (d.members||{}))){LS.set('by_fam','');toast('Aileden çıkarıldınız; bu cihaz yerel kayda döndü.',5000);setTimeout(()=>location.reload(),1500);return}this.fam=d;Store.canWrite=this.role()!=='aile-okur';App.owner=d.owner===this.user.uid;App.refresh()},()=>{});
    Store.me=this.user.uid;Store.canWrite=this.role()!=='aile-okur';App.owner=this.fam.owner===this.user.uid;App.user=this.userApi();
    return this.adapter()},
  myName(){const u=this.user;return (u?.displayName||u?.email?.split('@')[0]||'Aile üyesi').slice(0,30)},
  async google(){await this.load();const L=this.L;try{await L.signInWithPopup(this.auth,new L.GoogleAuthProvider())}catch(e){const c=e?.code||'';if(c.includes('popup-closed')||c.includes('cancelled'))return false;if(c.includes('popup-blocked')||c.includes('operation-not-supported')){await L.signInWithRedirect(this.auth,new L.GoogleAuthProvider());return false}
      throw new Error(c.includes('unauthorized-domain')?'Bu adres Firebase’de yetkili değil.':c.includes('operation-not-allowed')?'Firebase’de Google girişi kapalı.':c.includes('network')?'İnternet bağlantısı yok.':'Google ile giriş yapılamadı. E-posta ile deneyebilirsiniz.')}
    this.user=this.auth.currentUser;return true},
  async email(mail,pass,reg){await this.load();const L=this.L;try{await (reg?L.createUserWithEmailAndPassword:L.signInWithEmailAndPassword)(this.auth,mail,pass);if(reg&&this.auth.currentUser&&!this.auth.currentUser.displayName)try{await L.updateProfile(this.auth.currentUser,{displayName:mail.split('@')[0]})}catch{}}
    catch(e){const c=e?.code||'';throw new Error(c.includes('email-already')?'Bu e-posta zaten kayıtlı; “Giriş yap”ı kullanın.':c.includes('invalid-credential')||c.includes('wrong-password')||c.includes('user-not-found')?'E-posta veya şifre hatalı.':c.includes('weak-password')?'Şifre en az 6 karakter olmalı.':c.includes('operation-not-allowed')?'Firebase’de e-posta girişi kapalı.':c.includes('network')?'İnternet bağlantısı yok.':c.includes('too-many')?'Çok fazla deneme; biraz bekleyin.':(e.message||c))}
    this.user=this.auth.currentUser;return true},
  async signOut(){try{await this.load();await this.L.signOut(this.auth)}catch{}this.user=null},
  rid(n=20){const a='abcdefghijkmnopqrstuvwxyz23456789';const b=crypto.getRandomValues(new Uint8Array(n));return [...b].map(x=>a[x%a.length]).join('')},
  async create(moveLocal){if(!this.user)throw new Error('Önce giriş yapın.');const fid=this.rid(16);const uid=this.user.uid;
    await this.L.setDoc(this.famRef(fid),{owner:uid,members:{[uid]:'ebeveyn'},names:{[uid]:this.myName()},created:this.L.serverTimestamp()});
    LS.set('by_fam',fid);if(moveLocal)LS.set('by_fam_move',1);return fid},
  async invite(role){if(!this.fid)throw new Error('Aile bulunamadı.');const code=this.rid(24);const exp=new Date(Date.now()+7*864e5);
    await this.L.setDoc(this.L.doc(this.db,FAM_ROOT,this.fid,'invites',code),{role,by:this.user.uid,exp:this.L.Timestamp.fromDate(exp)});
    return {url:`${APP_INFO.url}#join-${this.fid}-${code}`,exp}},
  async join(fid,code,moveLocal){if(!this.user)throw new Error('Önce giriş yapın.');const L=this.L;const uid=this.user.uid;
    let inv;try{inv=await L.getDoc(L.doc(this.db,FAM_ROOT,fid,'invites',code))}catch{throw new Error('Davet okunamadı. Bağlantıyı kontrol edin.')}
    if(!inv.exists())throw new Error('Davet bulunamadı ya da iptal edilmiş.');const d=inv.data();if(d.exp?.toDate&&d.exp.toDate()<new Date())throw new Error('Davetin süresi dolmuş. Yeni bir davet isteyin.');
    try{await L.updateDoc(this.famRef(fid),{[`members.${uid}`]:d.role,[`names.${uid}`]:this.myName(),lastJoin:code})}
    catch(e){if(!String(e?.code||'').includes('permission'))throw new Error('Aileye katılınamadı: '+(e.message||e.code));
      const s=await L.getDoc(this.famRef(fid)).catch(()=>null);if(!(s?.exists()&&uid in (s.data().members||{})))throw new Error('Aileye katılınamadı. Davet geçersiz olabilir.')}
    LS.set('by_fam',fid);if(moveLocal)LS.set('by_fam_move',1);return d.role},
  async setRole(uid,role){await this.L.updateDoc(this.famRef(),{[`members.${uid}`]:role})},
  async leave(){if(this.fam&&this.user){const m={...this.fam.members};delete m[this.user.uid];const n={...(this.fam.names||{})};delete n[this.user.uid];
      if(this.fam.owner!==this.user.uid)try{await this.L.updateDoc(this.famRef(),{members:m,names:n})}catch{}}
    LS.set('by_fam','');LS.set('by_outbox_v1',[]);await this.signOut();location.reload()},
  async rename(name){name=String(name||'').trim().slice(0,30);if(!name)return;await this.L.updateDoc(this.famRef(),{[`names.${this.user.uid}`]:name})},
};

// remove(): üyeyi haritadan tamamen çıkar
Fam.remove=async function(uid){const m={...this.fam.members};delete m[uid];const n={...(this.fam.names||{})};delete n[uid];await this.L.updateDoc(this.famRef(),{members:m,names:n})};

// ---------- Davet bağlantısıyla açılış ----------
const FamUI={
  pendingJoin(){const h=decodeURIComponent(location.hash.slice(1));const m=h.match(/^join-([a-z0-9]{10,40})-([a-z0-9]{10,60})$/);if(m)LS.set('by_join',{fid:m[1],code:m[2]});return LS.get('by_join',null)},
  authBox(){return `<div class="fauth"><button class="btn pri" data-act="famGoogle">${GICON} Google ile giriş yap</button>
    <details style="margin-top:10px"><summary>E-posta ve şifre ile</summary><div class="f" style="margin-top:8px"><input class="inp" id="fmail" type="email" autocomplete="email" placeholder="E-posta"></div><div class="f"><input class="inp" id="fpass" type="password" autocomplete="current-password" placeholder="Şifre (en az 6 karakter)"></div><div class="row"><button class="btn sm" data-act="famMail" data-reg="0">Giriş yap</button><button class="btn sm ghost" data-act="famMail" data-reg="1">Yeni hesap oluştur</button></div></details></div>`},
  localCount(){return [...Store.recs.values()].filter(r=>!r._del&&r.type!=='settings').length},
  view(){
    const j=this.pendingJoin();const u=Fam.user;const n=this.localCount();
    const priv=`<p class="small muted" style="margin-top:10px">Aile eşitlemesi açıldığında kayıtlar Google Firebase sunucularında saklanır ve yalnızca bu aileye katılan kişiler tarafından görülebilir. Kayıtlar başka kimseyle paylaşılmaz. İstediğiniz zaman bu cihazda eşitlemeyi kapatabilirsiniz.</p>`;
    if(j)return `<h1>Aileye katıl</h1><div class="card" style="margin-top:12px"><p>Bir aile üyesi sizi BÜYÜYORUZ’daki ortak çocuk profiline davet etti.</p>
      ${!u?`<p style="margin-top:8px"><b>1.</b> Önce giriş yapın:</p>${this.authBox()}`:`<p style="margin-top:8px">Giriş: <b>${esc(Fam.myName())}</b> <button class="btn ghost sm" data-act="famOut">Değiştir</button></p>
      ${n?`<label class="row small" style="margin-top:8px"><input type="checkbox" id="fmove" style="width:20px;height:20px"> Bu cihazdaki ${n} kaydı da aileye ekle</label>`:''}
      <button class="btn pri" style="margin-top:12px" data-act="famJoin">${ic('users')} Aileye katıl</button>`}
      <button class="btn ghost sm" style="margin-top:8px" data-act="famJoinCancel">Vazgeç</button>${priv}</div>`;
    return `<h1>Aile paylaşımı</h1>
      ${Fam.err?`<div class="note warn" style="margin-top:12px">${esc(Fam.err)}</div>`:''}
      <div class="card" style="margin-top:12px"><h2>Aile ile eşitlemeyi açın</h2><p class="muted">Eşiniz ve aile büyükleri aynı çocuk profilini kendi telefonlarından görsün. Eklenen her kayıt anında herkeste görünür ve kimin eklediği yazar.</p>
      ${!u?`<p style="margin-top:10px"><b>1.</b> Giriş yapın:</p>${this.authBox()}`:`<p style="margin-top:10px">Giriş: <b>${esc(Fam.myName())}</b> <button class="btn ghost sm" data-act="famOut">Çıkış</button></p>
       ${n?`<label class="row small" style="margin-top:8px"><input type="checkbox" id="fmove" checked style="width:20px;height:20px"> Bu cihazdaki ${n} kaydı aileye taşı</label>`:''}
       <button class="btn pri" style="margin-top:12px" data-act="famCreate">${ic('plus')} Aile oluştur</button>
       <p class="small muted" style="margin-top:8px">Sizi davet eden biri varsa, gönderdiği bağlantıyı açmanız yeterli.</p>`}${priv}</div>
      <div class="card" style="margin-top:12px"><h2>Eşitleme olmadan</h2><p class="small">Kayıtları başka bir telefona tek seferlik kopyalamak için Ayarlar › <b>Yedek al</b> ve diğer telefonda <b>Yedekten geri yükle</b> kullanılabilir.</p></div>`},
  memberView(){const f=Fam.fam||{};const me=Fam.user.uid;const isP=Fam.role()==='ebeveyn';const mem=Object.entries(f.members||{});
    return `<div class="card" style="margin-top:12px"><div class="row"><span class="pill g">Eşitleme açık</span><span class="sp small muted">${mem.length} aile üyesi</span></div>
      <div class="row" style="margin-top:10px"><input class="inp" id="mylabel" style="flex:1" placeholder="Görünen adınız (Anne, Baba, Babaanne…)" value="${esc(f.names?.[me]||'')}"><button class="btn pri" data-act="famName">Kaydet</button></div></div>
      ${isP?`<div class="hd"><h2>Aile üyesi davet et</h2></div><div class="card"><div class="f"><label for="frole">Yetki</label><select class="inp" id="frole">${Object.entries(ROLES).map(([k,l])=>`<option value="${k}" ${k==='ebeveyn'?'selected':''}>${esc(l)}</option>`).join('')}</select></div><button class="btn pri" data-act="famInvite">${ic('upload')} Davet bağlantısı oluştur</button><p class="small muted" style="margin-top:8px">Bağlantı 7 gün geçerlidir. Eşinize “Ebeveyn”, büyükanne ve büyükbabaya “Aile üyesi” yetkisi verebilirsiniz.</p><div id="finv"></div></div>`:''}
      <div class="hd"><h2>Aile üyeleri</h2></div><div class="card"><div class="list">${mem.map(([uid,r])=>`<div class="it" style="cursor:default"><span class="ic c-care">${ic('users')}</span><span class="tx"><b>${esc(f.names?.[uid]||'Aile üyesi')}${uid===me?' (siz)':''}${uid===f.owner?' · kurucu':''}</b><small>${[...Store.recs.values()].filter(x=>x.by===uid&&!x._del).length} kayıt ekledi</small></span>${isP&&uid!==me&&uid!==f.owner?`<select class="inp" style="width:auto;max-width:46%" data-frole="${esc(uid)}" aria-label="Rol">${Object.entries(ROLES).map(([k,l])=>`<option value="${k}" ${r===k?'selected':''}>${esc(l.split(' (')[0])}${k==='aile-okur'?' (görür)':k==='aile-yazar'?' (anı ekler)':''}</option>`).join('')}</select><button class="ib" data-act="famRemove" data-uid="${esc(uid)}" aria-label="Aileden çıkar">${ic('x')}</button>`:`<span class="pill">${esc((ROLES[r]||r).split(' (')[0])}</span>`}</div>`).join('')}</div></div>`},
};
const GICON='<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 38.2 44 33 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

const famBusy=async(fn)=>{try{await fn()}catch(e){toast(e.message||'İşlem yapılamadı',5000)}};
Object.assign(ACT,{
  famGoogle:()=>famBusy(async()=>{if(await Fam.google())App.renderView()}),
  famMail:d=>famBusy(async()=>{const m=$('#fmail').value.trim(),p=$('#fpass').value;if(!/^\S+@\S+\.\S+$/.test(m))throw new Error('Geçerli bir e-posta yazın.');if(p.length<6)throw new Error('Şifre en az 6 karakter olmalı.');await Fam.email(m,p,d.reg==='1');App.renderView()}),
  famOut:()=>famBusy(async()=>{await Fam.signOut();App.renderView()}),
  famCreate:()=>famBusy(async()=>{const mv=$('#fmove')?.checked;if(!await confirmBox('Aile oluşturulacak ve bu cihazdaki kayıtlar Google Firebase’de, yalnızca bu ailenin erişebileceği alanda saklanacak.','Aile oluştur'))return;await Fam.create(mv);toast('Aile oluşturuldu');setTimeout(()=>location.replace(location.pathname+'#family'),400);setTimeout(()=>location.reload(),600)}),
  famJoin:()=>famBusy(async()=>{const j=LS.get('by_join',null);if(!j)return;const mv=$('#fmove')?.checked;await Fam.join(j.fid,j.code,mv);LS.set('by_join',null);toast('Aileye katıldınız');setTimeout(()=>location.replace(location.pathname+'#'),400);setTimeout(()=>location.reload(),600)}),
  famJoinCancel:()=>{LS.set('by_join',null);App.go('family')},
  famInvite:()=>famBusy(async()=>{const r=$('#frole').value;const {url,exp}=await Fam.invite(r);const box=$('#finv');
    box.innerHTML=`<div class="linkbox" style="margin-top:12px"><code>${esc(url)}</code></div><div class="row"><button class="btn pri sm" data-act="famShareInv" data-url="${esc(url)}">${ic('upload')} Gönder</button><button class="btn sm" data-act="famCopyInv" data-url="${esc(url)}">Kopyala</button></div><p class="small muted">${esc(fD(ymd(exp)))} tarihine kadar geçerli. Bağlantıyı yalnızca davet ettiğiniz kişiye gönderin.</p>`}),
  famShareInv:async d=>{if(navigator.share){try{await navigator.share({title:'BÜYÜYORUZ aile daveti',text:`${App.child?.name||'Çocuğumuzun'} gelişim kayıtlarını birlikte tutalım. Davet bağlantısı:`,url:d.url});return}catch(e){if(e?.name==='AbortError')return}}Pwa.copy(d.url,'Davet bağlantısı kopyalandı')},
  famCopyInv:d=>Pwa.copy(d.url,'Davet bağlantısı kopyalandı'),
  famName:()=>famBusy(async()=>{await Fam.rename($('#mylabel').value);toast('Kaydedildi')}),
  famRemove:d=>famBusy(async()=>{if(!await confirmBox('Bu kişi aileden çıkarılacak ve kayıtlara erişemeyecek.','Çıkar',true))return;await Fam.remove(d.uid);toast('Aileden çıkarıldı')}),
  famLeave:()=>famBusy(async()=>{const own=Fam.fam?.owner===Fam.user?.uid;if(!await confirmBox(own?'Bu cihazda eşitleme kapatılacak. Aile ve kayıtlar bulutta kalır; diğer üyeler kullanmaya devam eder. Yeniden giriş yapıp aynı aileye dönebilirsiniz.':'Aileden çıkacaksınız ve bu cihaz yerel kayda dönecek. Yeniden katılmak için yeni bir davet gerekir.',own?'Eşitlemeyi kapat':'Aileden çık',true))return;await Fam.leave()}),
});

// Aile ekranı: telefon sürümünde Firebase arayüzü
{const fv=App.views.family;const r0=fv.render;const a0=fv.after;
  fv.render=function(a){if(window.claude)return r0.call(this,a);if(!Fam.active())return FamUI.view();
    const h=r0.call(this,a);const i=h.indexOf('<div class="card" style="margin-top:12px"><h2>Nasıl paylaşılır?</h2>');const j=h.indexOf('<div class="hd"><h2>Ortak görev listesi</h2>');
    return `<h1>Aile paylaşımı</h1>${FamUI.memberView()}`+(j>0?h.slice(j):'')+`<div class="hd"><h2>Bu cihaz</h2></div><div class="card"><button class="btn dan sm" data-act="famLeave">${Fam.fam?.owner===Fam.user?.uid?'Bu cihazda eşitlemeyi kapat':'Aileden çık'}</button></div>`};
  fv.after=function(m,a){if(Fam.active()){for(const s of $$('[data-frole]',m))s.addEventListener('change',()=>famBusy(async()=>{await Fam.setRole(s.dataset.frole,s.value);toast('Yetki güncellendi')}))}else if(window.claude)a0?.call(this,m,a)}}
// Ayarlar ve Hakkında'daki "yalnızca bu cihaz" açıklamaları eşitleme açıkken doğru olsun
{const n0=App.navOf.bind(App);App.navOf=r=>r==='join'?'profile':n0(r)}
App.views.join={title:'Aileye katıl',render(){return FamUI.view()}};
{const W0=Welcome;Welcome=function(){if(!window.claude&&FamUI.pendingJoin())return `<div class="wrap">${FamUI.view()}</div>`;return W0()}}

// ---------- Veri katmanı: eşitleme açıksa Firebase'e bağlan ----------
{const i0=Store.init.bind(Store);
  Store.init=async function(){
    if(!window.claude&&LS.get('by_fam','')){const db=await Fam.connect();
      if(db){this.outbox=LS.get('by_outbox_v1',[]);this.mode='cloud';this.db=db;
        for(const op of this.outbox){const ids=op.e?Object.keys(op.e):[op.id];for(const i of ids)this.pending.set(i,(this.pending.get(i)||0)+1)}
        await this.subscribe();
        if(LS.get('by_fam_move',0)){LS.set('by_fam_move',0);try{await IDB.open();const me=Fam.user.uid;const loc=(await IDB.all()).filter(r=>r.type!=='settings').map(r=>({...r,by:!r.by||r.by==='local'?me:r.by,eb:!r.eb||r.eb==='local'?me:r.eb}));if(loc.length){const n=await this.importMany(loc);toast(n+' kayıt aileye taşındı',4000)}}catch{toast('Bu cihazdaki kayıtlar taşınamadı; Ayarlar › Yedek al ile aktarabilirsiniz.',5000)}}
        this.flush();addEventListener('online',()=>{this.retry=0;this.flush()});return}
      this.err=Fam.err}
    return i0()}}
// Rol: eşitleme açıkken aile belgesindeki yetki geçerli
{const r0=App.role.bind(App);App.role=function(){if(Fam.active())return Fam.role()||'aile-okur';return r0()}}
// Fotoğraf: eşitleme açıkken küçültülüp kaydın içinde saklanır
{const a0=Media.add.bind(Media);Media.add=async function(file){if(!Fam.active())return a0(file);
  if(!file.type.startsWith('image/'))throw new Error('Aile eşitlemesinde yalnızca fotoğraf eklenebilir (video eklenemez).');
  const blob=await this.shrink(file,900,.72);const d=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(blob)});
  if(d.length>350000)throw new Error('Fotoğraf çok büyük; daha küçük bir fotoğraf seçin.');return{d,k:'i'}}}
