// Sabit içerik: aşı takvimi, gelişim basamakları, aktiviteler, menüler, uyku önerileri.
// Sağlık içerikleri genel bilgilendirme amaçlıdır; hekim önerisi her zaman önceliklidir.

// T.C. Sağlık Bakanlığı çocukluk dönemi aşı takvimi (Aralık 2026 itibarıyla derlendi).
// m = önerilen yaş (ay). Hekim tarafından belirlenen ek aşılar ayrıca eklenebilir.
const VACCINES = [
  {k:'hepb1',name:'Hepatit B',dose:'1. doz',m:0},
  {k:'bcg',name:'BCG (Verem)',dose:'Tek doz',m:2},
  {k:'karma1',name:'6\'lı Karma (DaBT-İPA-Hib-HepB)',dose:'1. doz',m:2},
  {k:'kpa1',name:'KPA (Konjuge Pnömokok)',dose:'1. doz',m:2},
  {k:'karma2',name:'6\'lı Karma (DaBT-İPA-Hib-HepB)',dose:'2. doz',m:4},
  {k:'kpa2',name:'KPA (Konjuge Pnömokok)',dose:'2. doz',m:4},
  {k:'karma3',name:'6\'lı Karma (DaBT-İPA-Hib-HepB)',dose:'3. doz',m:6},
  {k:'opa1',name:'OPA (Oral Polio)',dose:'1. doz',m:6},
  {k:'kkk1',name:'KKK (Kızamık-Kızamıkçık-Kabakulak)',dose:'1. doz',m:12},
  {k:'vzv1',name:'Su Çiçeği',dose:'1. doz',m:12},
  {k:'kpar',name:'KPA (Konjuge Pnömokok)',dose:'Rapel',m:12},
  {k:'karmar',name:'Karma aşı (DaBT-İPA-Hib)',dose:'Rapel',m:18},
  {k:'opa2',name:'OPA (Oral Polio)',dose:'2. doz',m:18},
  {k:'hepa1',name:'Hepatit A',dose:'1. doz',m:18},
  {k:'hepa2',name:'Hepatit A',dose:'2. doz',m:24},
  {k:'kkk2',name:'KKK (Kızamık-Kızamıkçık-Kabakulak)',dose:'2. doz',m:48},
  {k:'dabtipa',name:'DaBT-İPA',dose:'Rapel',m:48},
  {k:'vzv2',name:'Su Çiçeği',dose:'2. doz (Eylül 2026 itibarıyla)',m:48},
  {k:'td',name:'Td (Tetanoz-Difteri)',dose:'Rapel',m:156},
];
const VACCINE_SOURCE = 'T.C. Sağlık Bakanlığı Genişletilmiş Bağışıklama Programı takvimi esas alınmıştır. Takvim değişebilir; aile hekiminizin önerdiği tarihler önceliklidir.';

// Gelişim basamakları: CDC "Learn the Signs. Act Early." (2022 güncellemesi, AAP ile birlikte) listesinden
// Türkçeye uyarlanmıştır. Bu yaştaki çocukların çoğunun (%75+) yapabildiği beceriler.
const MS_AREAS = {motor:'Motor gelişim',dil:'Dil gelişimi',bilissel:'Bilişsel gelişim',sosyal:'Sosyal gelişim',duygusal:'Duygusal gelişim'};
const MILESTONES = [
 [2,'sosyal','Konuşulduğunda ya da kucağa alındığında sakinleşir'],[2,'sosyal','Yüzünüze bakar'],[2,'duygusal','Onunla konuştuğunuzda gülümser'],[2,'dil','Ağlama dışında sesler çıkarır'],[2,'bilissel','Hareket ettiğinizde sizi gözüyle izler'],[2,'motor','Karın üstündeyken başını kaldırır'],[2,'motor','Kollarını ve bacaklarını hareket ettirir'],
 [4,'duygusal','Dikkatinizi çekmek için kendiliğinden gülümser'],[4,'sosyal','Hafifçe sesli güler'],[4,'dil','Konuştuğunuzda sesle karşılık verir'],[4,'bilissel','Acıktığında elini ağzına götürür'],[4,'motor','Kucağınızdayken başını desteksiz dik tutar'],[4,'motor','Eline konan oyuncağı tutar'],[4,'motor','Karın üstündeyken dirseklerinden destek alarak doğrulur'],
 [6,'sosyal','Tanıdık kişileri bilir'],[6,'duygusal','Aynada kendine bakmaktan hoşlanır'],[6,'dil','Sizinle sırayla ses çıkarır'],[6,'dil','Ciyaklar, dudaklarıyla sesler çıkarır'],[6,'bilissel','Keşfetmek için nesneleri ağzına götürür'],[6,'bilissel','İstediği oyuncağa uzanır'],[6,'motor','Karından sırtüstü döner'],[6,'motor','Otururken elleriyle kendini destekler'],
 [9,'duygusal','Yabancılardan çekinir, ürkek davranabilir'],[9,'duygusal','Mutlu, üzgün, kızgın gibi yüz ifadeleri gösterir'],[9,'sosyal','Adı söylendiğinde bakar'],[9,'sosyal','Ce-ee oyununda güler'],[9,'dil','"Mamama", "babababa" gibi heceler çıkarır'],[9,'dil','Kucağa alınmak için kollarını kaldırır'],[9,'bilissel','Düşen nesneye bakar'],[9,'bilissel','İki nesneyi birbirine vurur'],[9,'motor','Desteksiz oturur'],[9,'motor','Nesneyi bir elinden diğerine geçirir'],
 [12,'sosyal','Alkış gibi basit oyunlar oynar'],[12,'dil','El sallar'],[12,'dil','Anne/baba gibi bir ebeveyne özel isim söyler'],[12,'dil','"Hayır"ı anlar'],[12,'bilissel','Nesneyi kaba koyar'],[12,'bilissel','Sakladığınız nesneyi arar'],[12,'motor','Tutunarak ayağa kalkar'],[12,'motor','Mobilyaya tutunarak yürür'],[12,'motor','Başparmak ve işaret parmağıyla küçük nesneleri alır'],
 [15,'sosyal','Diğer çocukları taklit eder'],[15,'sosyal','Sevdiği bir nesneyi size gösterir'],[15,'duygusal','Sarılarak, öperek sevgisini gösterir'],[15,'dil','Anne/baba dışında bir-iki kelime söyler'],[15,'dil','İstediği şeyi işaret eder'],[15,'bilissel','Nesneleri doğru amaçla kullanmaya çalışır (telefon, kitap)'],[15,'bilissel','En az iki küpü üst üste koyar'],[15,'motor','Kendi başına birkaç adım atar'],[15,'motor','Parmaklarıyla kendi yemeğini yer'],
 [18,'duygusal','Sizden uzaklaşır ama yakında olduğunuzdan emin olmak için bakar'],[18,'sosyal','Giyinirken kolunu uzatarak yardım eder'],[18,'dil','Anne/baba dışında üç ya da daha fazla kelime söyler'],[18,'dil','Tek adımlı basit yönergeleri izler'],[18,'bilissel','Süpürme gibi ev işlerini taklit eder'],[18,'motor','Tutunmadan yürür'],[18,'motor','Karalama yapar'],[18,'motor','Bardaktan kendisi içer'],[18,'motor','Kaşıkla yemeye çalışır'],
 [24,'duygusal','Başkası üzüldüğünde fark eder'],[24,'sosyal','Yeni bir durumda tepkinizi görmek için yüzünüze bakar'],[24,'dil','Kitapta sorduğunuz nesneyi gösterir'],[24,'dil','"Daha süt" gibi iki kelimeyi bir arada söyler'],[24,'dil','En az iki vücut bölümünü gösterir'],[24,'bilissel','Bir elinde bir şey tutarken diğer elini kullanır'],[24,'bilissel','Düğme çevirme gibi düzenekleri kullanmaya çalışır'],[24,'motor','Topa tekme atar'],[24,'motor','Koşar'],[24,'motor','Merdiveni (tutunarak ya da tutunmadan) yürüyerek çıkar'],
 [30,'sosyal','Diğer çocukların yanında, bazen birlikte oynar'],[30,'duygusal','"Bak bana" diyerek neler yapabildiğini gösterir'],[30,'dil','Yaklaşık 50 kelime söyler'],[30,'dil','İki ya da daha fazla kelimeyle eylem anlatır ("köpek koşuyor")'],[30,'dil','"Ben", "biz" gibi kelimeleri kullanır'],[30,'bilissel','Bloklara yemek yedirmek gibi basit hayali oyunlar oynar'],[30,'bilissel','"Oyuncağı bırak ve kapıyı kapat" gibi iki adımlı yönergeleri izler'],[30,'motor','Kitabın sayfalarını tek tek çevirir'],[30,'motor','İki ayağıyla birlikte zıplar'],
 [36,'duygusal','Bırakıldıktan sonra 10 dakika içinde sakinleşir'],[36,'sosyal','Diğer çocukları fark eder, oyunlarına katılır'],[36,'dil','En az iki tur karşılıklı konuşur'],[36,'dil','"Ne", "nerede", "kim" soruları sorar'],[36,'dil','Sorulduğunda adını söyler'],[36,'bilissel','Gösterdiğinizde bir daire çizer'],[36,'bilissel','Uyarıldığında sıcak sobaya dokunmamayı hatırlar'],[36,'motor','İpe iri boncuk dizer'],[36,'motor','Bazı kıyafetlerini kendisi giyer'],[36,'motor','Çatal kullanır'],
 [48,'sosyal','Rol yapma oyunlarında başka biri olur'],[48,'sosyal','Arkadaşları yoksa onlarla oynamak istediğini söyler'],[48,'duygusal','Üzgün birini teselli eder'],[48,'dil','Dört ya da daha fazla kelimelik cümleler kurar'],[48,'dil','Gün içinde olan bir şeyi anlatır'],[48,'dil','"Paltolar ne işe yarar?" gibi sorulara cevap verir'],[48,'bilissel','Birkaç rengi adlandırır'],[48,'bilissel','Bildiği bir hikâyede sırada ne olacağını söyler'],[48,'motor','Büyük bir topu çoğu zaman yakalar'],[48,'motor','Kalemi avuçla değil parmaklarıyla tutar'],[48,'motor','Bazı düğmeleri açıp kapatır'],
 [60,'sosyal','Oyunlarda sırasını bekler'],[60,'duygusal','Sizin için şarkı söyler, dans eder ya da gösteri yapar'],[60,'sosyal','Basit ev işlerini yapar'],[60,'dil','Olayların sırasını içeren bir hikâye anlatır'],[60,'dil','Basit sorulara cevap verir, kafiyeli kelimeler bulur'],[60,'bilissel','10\'a kadar sayar'],[60,'bilissel','1-5 arası bazı rakamları tanır'],[60,'bilissel','"Dün", "yarın", "sabah" gibi zaman kelimelerini kullanır'],[60,'motor','Düğmeleri ilikler'],[60,'motor','Tek ayak üstünde seker'],
].map((r,i)=>({k:'ms'+i,m:r[0],area:r[1],title:r[2]}));
const MS_SOURCE = 'Kaynak: CDC & AAP "Learn the Signs. Act Early." gelişim basamakları (2022). Her çocuk kendi hızında gelişir. Bu liste bir test değildir; tanı koymaz ve çocukları karşılaştırmak için kullanılmamalıdır.';
const MS_DOCTOR = 'Bu yaş için listelenen becerilerin birçoğunu henüz gözlemlemediyseniz, önceden kazandığı bir beceriyi kaybettiyse ya da içinizde bir endişe varsa çocuk doktorunuzla konuşun. Erken konuşmak her zaman iyidir.';

// Günlük toplam uyku önerileri (saat, gündüz uykuları dahil). AASM/AAP; 0-3 ay için NSF.
const SLEEP_NORMS = [[0,4,14,17,'0-3 ay (NSF)'],[4,12,12,16,'4-12 ay'],[12,36,11,14,'1-2 yaş'],[36,72,10,13,'3-5 yaş'],[72,156,9,12,'6-12 yaş']];
const SLEEP_SOURCE = 'Kaynak: Amerikan Uyku Tıbbı Akademisi (AASM) ve Amerikan Pediatri Akademisi (AAP) önerileri; 0-3 ay için Ulusal Uyku Vakfı (NSF). Genel aralıklardır, her çocuğun ihtiyacı farklıdır.';

const MEALS = ['Kahvaltı','Öğle yemeği','Akşam yemeği','Ara öğün','Gece'];
const FOOD_GROUPS = ['Meyve','Sebze','Süt ürünleri','Tahıl','Et/Tavuk/Balık','Yumurta','Baklagil','Kuruyemiş','Anne sütü/Mama','Diğer'];
const DRINKS = ['Su','Süt','Ayran','Anne sütü','Mama','Meyve suyu','Bitki çayı','Diğer'];
const AMOUNTS = ['Hepsini','Çoğunu','Yarısını','Birazını','Hiç'];
const APPETITE = ['Çok iştahlı','İyi','Normal','Az','İştahsız'];

const CARE_KINDS = {
  banyo:{label:'Banyo',every:2,ic:'bath'},
  sacyikama:{label:'Saç yıkama',every:3,ic:'drop'},
  sackesim:{label:'Saç kesimi',every:60,ic:'scissors'},
  eltirnak:{label:'El tırnağı kesimi',every:7,ic:'hand'},
  ayaktirnak:{label:'Ayak tırnağı kesimi',every:14,ic:'foot'},
  kulak:{label:'Dış kulak temizliği',every:7,ic:'ear'},
  dis:{label:'Diş fırçalama',every:1,ic:'tooth'},
  elyuz:{label:'El ve yüz temizliği',every:1,ic:'drop'},
  burun:{label:'Burun temizliği',every:0,ic:'drop'},
  bez:{label:'Bez değişimi',every:0,ic:'diaper'},
  tuvalet:{label:'Tuvalet',every:0,ic:'diaper'},
};
const EAR_NOTE = 'Yalnızca kulağın dış kısmı ve kulak arkası nemli bir bezle silinir. Kulak kanalına pamuklu çubuk ya da herhangi bir cisim sokmayın. Ağrı, akıntı veya işitmede değişiklik fark ederseniz doktorunuza başvurun.';

const CLOTH_CATS = ['Günlük','Pijama','Mont ve kaban','Tişört','Pantolon','Şort','İç giyim','Çorap','Ayakkabı','Bot','Mevsimlik','Özel gün'];
const CLOTH_STATUS = ['Kullanımda','Yeni/etiketli','Küçüldü','Yıpranmış','Depoda','Bağışlandı/verildi'];
const SEASONS = ['Tüm yıl','İlkbahar/Yaz','Sonbahar/Kış'];

const MEM_CATS = ['İlk adım','İlk kelime','İlk diş','İlk saç kesimi','Doğum günü','İlk tatil','İlk bisiklet','İlk arkadaş','Özel gün','Aile','Günlük an','Diğer'];

const DEFAULT_TASKS = [
  {title:'Uyku kaydı',auto:'sleep'},{title:'Beslenme kayıtları',auto:'meal'},{title:'Su tüketimi',auto:'water'},
  {title:'Banyo ve hijyen',auto:'care:banyo,elyuz,sacyikama'},{title:'Diş fırçalama',auto:'care:dis'},{title:'Fiziksel aktivite',auto:'act:fiziksel'},
  {title:'Birlikte oyun',auto:'act:*'},{title:'Kitap okuma',auto:'act:kitap'},{title:'Dışarıda zaman geçirme',auto:''},{title:'Günlük gelişim gözlemi',auto:'obs'},
];

// Aktivite kütüphanesi. a: alan, min/max: ay
const ACT_AREAS = {zihinsel:'Zihinsel gelişim',dil:'Dil gelişimi',fiziksel:'Fiziksel gelişim',yaraticilik:'Yaratıcılık',duygusal:'Duygusal ve sosyal gelişim'};
const ACTIVITIES = [
 {id:'a1',t:'Karın üstü keşif zamanı',a:'fiziksel',min:0,max:6,skill:'Boyun ve sırt kasları, baş kontrolü',mat:'Temiz bir battaniye, renkli bir oyuncak',dur:'3-5 dk, günde birkaç kez',steps:['Bebeği uyanıkken sert ve düz bir zemine karın üstü yatırın.','Yüzünün hizasına renkli bir oyuncak koyun ya da karşısına uzanın.','Göz teması kurup konuşarak başını kaldırmasını teşvik edin.','Yorulunca sırtüstü çevirip dinlendirin.'],role:'Yanında yüz yüze olun, cesaretlendirin.',safe:'Yalnızca uyanıkken ve gözetim altında yapın. Uykuda bebek her zaman sırtüstü yatırılmalıdır.'},
 {id:'a2',t:'Yüz yüze sohbet',a:'dil',min:0,max:9,skill:'Dinleme, sıra alma, ses taklidi',mat:'Yok',dur:'5 dk',steps:['Bebeğinizle 20-30 cm mesafeden yüz yüze gelin.','Sesler çıkardığında durup bekleyin, sonra onun sesini taklit edin.','Yavaş ve ezgili konuşun, ne yaptığınızı anlatın.'],role:'Karşılık bekleyen, sabırlı bir sohbet arkadaşı olun.',safe:'Yorgunluk işaretlerinde (başını çevirme, huzursuzluk) ara verin.'},
 {id:'a3',t:'Siyah-beyaz kartlar',a:'zihinsel',min:0,max:4,skill:'Görsel takip ve odaklanma',mat:'Siyah-beyaz desenli kartlar (kendiniz çizebilirsiniz)',dur:'3-5 dk',steps:['Kartı bebeğin görüş alanında 25 cm uzakta tutun.','Yavaşça sağa sola hareket ettirin.','Gözleriyle takip ettiğinde sözle övün.'],role:'Kartı tutun, tepkilerini gözlemleyin.',safe:'Kartları bebeğin ulaşabileceği yerde bırakmayın.'},
 {id:'a4',t:'Ce-ee oyunu',a:'duygusal',min:4,max:18,skill:'Nesne sürekliliği, bağ kurma',mat:'Bir tülbent ya da örtü',dur:'5 dk',steps:['Yüzünüzü tülbentle kapatın, "Nerede?" diye sorun.','"Ce-ee!" diyerek açın ve gülümseyin.','Sonra bir oyuncağı örtünün altına saklayıp bulmasını bekleyin.'],role:'Coşkulu tepkiler verin, sırayı ona da verin.',safe:'Örtüyü bebeğin yüzünde bırakmayın.'},
 {id:'a5',t:'Ses çıkaran şişeler',a:'zihinsel',min:5,max:15,skill:'Neden-sonuç, işitsel algı',mat:'Kapağı sıkıca bantlanmış küçük şişeler, içine pirinç/makarna',dur:'10 dk',steps:['Şişelere farklı malzemeler koyup kapaklarını bantla sabitleyin.','Bebeğe sallamasını gösterin.','Farklı sesleri birlikte dinleyin, adlandırın.'],role:'Sesleri adlandırın, hızlı-yavaş sallamayı gösterin.',safe:'Kapakların açılmadığından emin olun; küçük parçalar boğulma riski taşır. Sürekli gözetim gerekir.'},
 {id:'a6',t:'Birlikte resimli kitap okuma',a:'dil',min:4,max:72,skill:'Kelime dağarcığı, dinleme, hayal gücü',mat:'Yaşına uygun resimli kitap',dur:'10-15 dk',steps:['Rahat bir köşede yan yana oturun.','Resimleri gösterip adlandırın, sorular sorun ("Kedi nerede?").','Büyüdükçe hikâyenin devamını tahmin etmesini isteyin.','Okumayı her gün aynı saate bağlayarak rutin haline getirin.'],role:'Sesinizi karakterlere göre değiştirin, sorularına zaman tanıyın.',safe:'Bebeklerde kalın sayfalı karton kitaplar seçin.'},
 {id:'a7',t:'Kaptan kaba aktarma',a:'zihinsel',min:9,max:24,skill:'İnce motor, el-göz koordinasyonu',mat:'İki kap, iri tahta bloklar ya da toplar',dur:'10 dk',steps:['Bir kabı doldurup yanına boş kabı koyun.','Nesneleri tek tek diğer kaba aktarmayı gösterin.','Sayarak birlikte aktarın.'],role:'Model olun, sayın, başarısını kutlayın.',safe:'Nesneler ağza sığmayacak büyüklükte olmalı (tuvalet kâğıdı rulosundan geçmemeli).'},
 {id:'a8',t:'Top yuvarlama',a:'fiziksel',min:8,max:30,skill:'Kaba motor, sıra alma',mat:'Yumuşak bir top',dur:'10 dk',steps:['Karşılıklı oturup bacaklarınızı açın.','Topu ona doğru yuvarlayın, geri yuvarlamasını isteyin.','Yürüyen çocuklarla mesafeyi artırın, tekme atmayı deneyin.'],role:'Sıra alma dilini kullanın: "Şimdi senin sıran!"',safe:'Etraftaki sert köşeleri ve kırılabilir eşyaları kaldırın.'},
 {id:'a9',t:'Hayvan sesleri',a:'dil',min:10,max:36,skill:'Taklit, kelime öğrenme',mat:'Hayvan resimli kartlar veya oyuncak hayvanlar',dur:'10 dk',steps:['Bir hayvan gösterip adını ve sesini söyleyin.','Onun taklit etmesini bekleyin.','"İnek ne der?" gibi sorularla oyunu sürdürün.'],role:'Abartılı ve eğlenceli taklitler yapın.',safe:'Küçük oyuncak parçalarına dikkat edin.'},
 {id:'a10',t:'Kule yapıp yıkma',a:'zihinsel',min:12,max:36,skill:'Denge, problem çözme, neden-sonuç',mat:'Büyük bloklar veya bardaklar',dur:'10-15 dk',steps:['İki üç bloğu üst üste koymayı gösterin.','Sırayla blok ekleyin.','Kule yıkılınca birlikte gülün ve yeniden kurun.'],role:'Sabırla bekleyin, eksik bloğu siz tamamlamayın.',safe:'Ahşap blokların kıymıksız olduğundan emin olun.'},
 {id:'a11',t:'Renk eşleştirme',a:'zihinsel',min:18,max:48,skill:'Renk tanıma, sınıflandırma',mat:'Renkli kaplar ve aynı renklerde nesneler (çorap, top, kapak)',dur:'10-15 dk',steps:['Renkli kapları sıraya dizin.','Bir nesne alıp rengini söyleyin ve aynı renkli kaba koyun.','Sırayı ona verin, doğru eşleştirmeleri övün.'],role:'Renk adlarını tekrar edin, yanlışları nazikçe yönlendirin.',safe:'Küçük nesnelerde boğulma riskine dikkat edin.'},
 {id:'a12',t:'Parmak boyası',a:'yaraticilik',min:15,max:60,skill:'Duyusal keşif, yaratıcılık, ince motor',mat:'Çocuklar için güvenli parmak boyası, büyük kâğıt, önlük',dur:'15-20 dk',steps:['Masayı gazeteyle örtün, önlük giydirin.','Az miktarda boyayı kâğıda koyun.','Parmaklarla, avuçla iz bırakmayı birlikte deneyin.','Bitirince eserini asın ve adını, tarihini yazın.'],role:'Sonuca değil sürece odaklanın, "Ne çizdin?" yerine "Bana anlatır mısın?" diye sorun.',safe:'Toksik olmayan, yaşa uygun boya kullanın; ağza götürmesini engelleyin.'},
 {id:'a13',t:'Oyun hamuru',a:'yaraticilik',min:18,max:72,skill:'El kasları, hayal gücü',mat:'Oyun hamuru (evde un-tuz-su ile yapılabilir), kalıplar',dur:'15-20 dk',steps:['Hamuru yuvarlama, uzatma, bastırmayı gösterin.','Kalıplarla şekiller çıkarın.','Büyük çocuklarla hayvan, yemek gibi figürler yapın.'],role:'Yanında siz de üretin, fikir verin ama yönetmeyin.',safe:'Ağza götürmemesi için gözetim yapın; ev yapımı hamur çok tuzludur, yenmemelidir.'},
 {id:'a14',t:'Müzikle dans ve dur',a:'fiziksel',min:18,max:72,skill:'Kaba motor, dikkat, kendini kontrol',mat:'Müzik',dur:'10 dk',steps:['Müzik çalarken birlikte dans edin.','Müziği durdurunca "heykel" olun.','Farklı hızlarda şarkılar seçin.'],role:'Oyuna katılın, durunca abartılı pozlar verin.',safe:'Kaygan zeminden ve sert köşelerden uzak durun.'},
 {id:'a15',t:'Duygu yüzleri',a:'duygusal',min:24,max:72,skill:'Duyguları tanıma ve adlandırma',mat:'Kâğıt tabaklar ve kalem ya da ayna',dur:'10-15 dk',steps:['Mutlu, üzgün, kızgın, şaşkın yüzler çizin.','Her yüzü aynada birlikte taklit edin.','"Sen ne zaman üzülürsün?" diye sohbet edin.'],role:'Kendi duygularınızdan örnekler verin.',safe:'Zor duyguları yargılamadan kabul edin.'},
 {id:'a16',t:'Mutfakta küçük yardımcı',a:'duygusal',min:24,max:72,skill:'Özgüven, ince motor, sorumluluk',mat:'Yıkanacak sebzeler, plastik kase',dur:'15 dk',steps:['Basit bir görev verin: sebze yıkama, salata karıştırma.','Adımları tek tek gösterin.','Emeğini sofrada anın: "Bu salatayı Kutay hazırladı."'],role:'Güvenli görevler seçin, dağınıklığa tolerans gösterin.',safe:'Bıçak, ocak ve sıcak yüzeylerden uzak tutun.'},
 {id:'a17',t:'Hazine avı',a:'zihinsel',min:30,max:72,skill:'Problem çözme, yön kavramları',mat:'Evde saklanacak 3-5 oyuncak',dur:'15 dk',steps:['Oyuncakları kolay yerlere saklayın.','"Masanın altında", "kutunun içinde" gibi ipuçları verin.','Büyüdükçe resimli ipucu kartları hazırlayın.'],role:'İpucu verin, buldukça birlikte sevinin.',safe:'Saklama yerlerinin çocuğun tırmanmasını gerektirmediğinden emin olun.'},
 {id:'a18',t:'Hikâye zinciri',a:'dil',min:36,max:72,skill:'Anlatım, hayal gücü, cümle kurma',mat:'Yok (isteğe bağlı resim kartları)',dur:'10 dk',steps:['"Bir varmış bir yokmuş..." diye başlayın.','Sırayla birer cümle ekleyin.','Hikâyeyi resimleyip saklayın.'],role:'Açık uçlu sorularla devam ettirin: "Sonra ne olmuş?"',safe:'—'},
 {id:'a19',t:'Denge yolu',a:'fiziksel',min:24,max:72,skill:'Denge, beden farkındalığı',mat:'Yere yapıştırılmış bant ya da yastıklar',dur:'10-15 dk',steps:['Yere düz ya da zikzak bir bant çizgisi yapıştırın.','Çizgi üzerinde yürüme, geri geri yürüme, tek ayak üstünde durmayı deneyin.','Yastıklardan bir parkur kurun.'],role:'Elinden tutarak başlayın, sonra bağımsız denemesine izin verin.',safe:'Yumuşak zemin seçin, çevredeki eşyaları kaldırın.'},
 {id:'a20',t:'Şekil avı',a:'zihinsel',min:24,max:60,skill:'Şekil tanıma, gözlem',mat:'Kâğıda çizilmiş daire, kare, üçgen',dur:'10 dk',steps:['Şekilleri birlikte adlandırın.','Evde aynı şekildeki nesneleri arayın (saat-daire, pencere-kare).','Bulduklarını şeklin yanına koyun ya da çizin.'],role:'Keşfe rehberlik edin, sayın.',safe:'—'},
 {id:'a21',t:'Sayı merdiveni',a:'zihinsel',min:36,max:72,skill:'Sayı kavramı, sayma',mat:'Merdiven ya da yere çizilmiş kareler',dur:'10 dk',steps:['Her basamakta yüksek sesle sayın.','Kareleri numaralandırıp zıplatarak sayın.','"3 kere zıpla" gibi yönergeler verin.'],role:'Sayma örneği olun, hatada nazikçe düzeltin.',safe:'Merdivende mutlaka elinden tutun.'},
 {id:'a22',t:'Rol yapma: Doktorculuk',a:'duygusal',min:30,max:72,skill:'Empati, dil, sosyal roller',mat:'Oyuncak doktor seti, oyuncak bebek',dur:'15-20 dk',steps:['Oyuncak bebeği "hasta" yapın.','Çocuk doktor olsun, siz hasta yakını olun.','Rolleri değiştirin.'],role:'Sorularla oyunu zenginleştirin: "Ne yapmamız gerekiyor?"',safe:'Gerçek ilaç ve tıbbi malzeme kullanmayın.'},
 {id:'a23',t:'Ritim ve müzik',a:'yaraticilik',min:12,max:72,skill:'Ritim, dinleme, koordinasyon',mat:'Tencere, kaşık, kutular',dur:'10 dk',steps:['Mutfak eşyalarından bir davul seti kurun.','Hızlı-yavaş, sesli-sessiz çalmayı birlikte deneyin.','Sizin ritminizi taklit etmesini isteyin.'],role:'Basit ritimler gösterin, onun ritmini taklit edin.',safe:'Kulak sağlığı için çok yüksek seslerden kaçının.'},
 {id:'a24',t:'Sıra bekleme oyunu',a:'duygusal',min:24,max:72,skill:'Sabır, paylaşma, kurallara uyma',mat:'Basit bir kutu oyunu ya da top',dur:'10-15 dk',steps:['"Önce ben, sonra sen" kuralını koyun.','Sırayı kum saati ya da şarkıyla belirleyin.','Sırasını beklediğinde fark edip övün.'],role:'Kaybetmeyi ve beklemeyi örnek olarak gösterin.',safe:'—'},
 {id:'a25',t:'Doğa yürüyüşü',a:'fiziksel',min:12,max:72,skill:'Kaba motor, gözlem, kelime',mat:'Rahat ayakkabı, küçük bir torba',dur:'20-30 dk',steps:['Parka ya da bahçeye çıkın.','Yaprak, taş, dal toplayın ve adlandırın.','Evde topladıklarınızla bir kolaj yapın.'],role:'Merakını izleyin, "Bu ne olabilir?" diye sorun.',safe:'Güneş ve havaya uygun giydirin; bilinmeyen bitki ve meyveleri ağza götürmemesine dikkat edin.'},
 {id:'a26',t:'Hafıza kartları',a:'zihinsel',min:36,max:72,skill:'Görsel hafıza, dikkat',mat:'Eş resimli 6-10 kart',dur:'10-15 dk',steps:['Kartları ters çevirip dizin.','Sırayla ikişer kart açın, eşleri bulun.','Kart sayısını zamanla artırın.'],role:'Oyunu kolay başlatın, başarı hissi yaşatın.',safe:'—'},
 {id:'a27',t:'Kelime kartları',a:'dil',min:15,max:48,skill:'Kelime dağarcığı',mat:'Günlük nesnelerin resimleri',dur:'5-10 dk',steps:['Kartı gösterip adını söyleyin.','Evde o nesneyi birlikte bulun.','Yeni öğrendiği kelimeleri Kelime dağarcığına ekleyin.'],role:'Tekrar edin, kelimeyi cümle içinde kullanın.',safe:'—'},
 {id:'a28',t:'Bloklarla şehir kurma',a:'yaraticilik',min:30,max:72,skill:'Planlama, uzamsal düşünme',mat:'Bloklar, oyuncak arabalar',dur:'20 dk',steps:['Birlikte yol, köprü, ev yapın.','Arabaları yollarda sürün.','Şehrin fotoğrafını çekip anılara ekleyin.'],role:'Fikirlerini sorun, onun planını izleyin.',safe:'—'},
 {id:'a29',t:'Zıpla, koş, dur',a:'fiziksel',min:24,max:72,skill:'Koordinasyon, dinleme',mat:'Açık alan',dur:'10 dk',steps:['"Zıpla", "koş", "dur", "eğil" komutları verin.','Komutları değiştirerek hızlandırın.','Sırayla komut verme görevini ona da verin.'],role:'Siz de oyuna katılın.',safe:'Güvenli, engelsiz alan seçin.'},
 {id:'a30',t:'Aile fotoğraf albümü sohbeti',a:'duygusal',min:18,max:72,skill:'Aidiyet, hafıza, anlatım',mat:'Aile fotoğrafları (uygulamadaki Anılar)',dur:'10-15 dk',steps:['Anılar bölümünden fotoğraflara birlikte bakın.','Kişileri ve yerleri adlandırın.','"O gün ne hissetmiştin?" diye sorun.'],role:'Anıyı canlı ve sıcak bir dille anlatın.',safe:'—'},
];

// Yaş gruplarına örnek menüler — genel bilgilendirme.
const MENUS = [
 {min:6,max:9,title:'6-8 ay: Ek gıdaya geçiş',items:['Sabah: Anne sütü/mama','Kahvaltı: Ezilmiş yumurta sarısı ya da yoğurt + rendelenmiş elma','Öğle: Sebze püresi (kabak, havuç, patates) + bir tatlı kaşığı zeytinyağı','Ara öğün: Ezilmiş muz','Akşam: Mercimek çorbası (tuzsuz, püre)','Gece: Anne sütü/mama'],tip:'Her yeni besini tek tek ve birkaç gün arayla deneyin. Tuz, şeker ve bal (1 yaş öncesi) eklemeyin.'},
 {min:9,max:12,title:'9-11 ay: Dokulu besinler',items:['Kahvaltı: Haşlanmış yumurta, peynir, ince doğranmış domates, tam buğday ekmeği','Ara öğün: Mevsim meyvesi parçaları','Öğle: Kıymalı sebze yemeği + yoğurt','Ara öğün: Ev yapımı muhallebi (şekersiz)','Akşam: Tavuklu sebze çorbası + bulgur'],tip:'Parmakla yenebilen yumuşak parçalar sunun, sofrada aileyle birlikte yemesini sağlayın.'},
 {min:12,max:24,title:'1-2 yaş: Aile sofrasına geçiş',items:['Kahvaltı: Yumurta, peynir, zeytin (çekirdeksiz), domates-salatalık, ekmek, süt','Ara öğün: Meyve + yoğurt','Öğle: Etli kuru fasulye + pirinç pilavı + cacık','Ara öğün: Ev yapımı kek ya da galeta + ayran','Akşam: Fırında balık/köfte + sebze + çorba'],tip:'Günde 3 ana, 2 ara öğün yeterlidir. Bütün üzüm, fındık gibi besinleri ezin ya da kesin.'},
 {min:24,max:72,title:'2-5 yaş: Çeşitli ve dengeli',items:['Kahvaltı: Menemen, peynir, zeytin, tam tahıllı ekmek, süt','Ara öğün: Mevsim meyvesi + bir avuç ceviz içi (ezilmiş, 4 yaş altı)','Öğle: Zeytinyağlı sebze yemeği + yoğurt + bulgur pilavı','Ara öğün: Sütlaç ya da ayran + simit','Akşam: Izgara tavuk + salata + mercimek çorbası'],tip:'Çocuğun tabak dolusu yemesini beklemeyin; porsiyonu küçük başlatın, istediğinde ekleyin.'},
];
const RECIPES = [
 {t:'Kabak-havuç püresi',min:6,ing:['1 küçük kabak','1 havuç','1 tatlı kaşığı zeytinyağı'],steps:['Sebzeleri yıkayıp soyun ve doğrayın.','Az suda ya da buharda yumuşayana kadar pişirin.','Pürüzsüz olana kadar ezin, zeytinyağı ekleyin.']},
 {t:'Mercimek çorbası',min:7,ing:['1/2 su bardağı kırmızı mercimek','1 havuç','1 küçük patates','1 yemek kaşığı zeytinyağı'],steps:['Malzemeleri doğrayıp mercimekle birlikte haşlayın.','Blenderdan geçirin.','Zeytinyağı ekleyin. 1 yaş altına tuz eklemeyin.']},
 {t:'Muzlu yulaf lapası',min:8,ing:['3 yemek kaşığı yulaf ezmesi','1 su bardağı süt ya da su','1/2 muz'],steps:['Yulafı süt/su ile kısık ateşte pişirin.','Ezilmiş muzu ekleyip karıştırın.','Ilıyınca servis edin.']},
 {t:'Fırında sebzeli omlet',min:12,ing:['2 yumurta','Ispanak, kabak, biber','1 dilim beyaz peynir'],steps:['Sebzeleri ince doğrayın.','Yumurta ve peynirle karıştırın.','Muffin kalıbında 180°C fırında 15-20 dk pişirin.']},
 {t:'Sebzeli köfte',min:12,ing:['250 g kıyma','1 rendelenmiş kabak','1 rendelenmiş havuç','2 yemek kaşığı yulaf'],steps:['Tüm malzemeleri yoğurun.','Küçük köfteler yapın.','Fırında 180°C 20-25 dk pişirin.']},
 {t:'Elmalı yoğurt kasesi',min:12,ing:['1 kase yoğurt','1/2 elma rendesi','Tarçın (isteğe bağlı)'],steps:['Yoğurt ve elmayı karıştırın.','Üzerine tarçın serpin.']},
 {t:'Ev yapımı şekersiz kek',min:18,ing:['2 olgun muz','2 yumurta','1 su bardağı tam buğday unu','1/2 paket kabartma tozu','1/3 su bardağı yoğurt'],steps:['Muzları ezip yumurta ve yoğurtla çırpın.','Un ve kabartma tozunu ekleyin.','180°C fırında 25-30 dk pişirin.']},
 {t:'Zeytinyağlı taze fasulye',min:12,ing:['300 g taze fasulye','1 domates','1 küçük soğan','2 yemek kaşığı zeytinyağı'],steps:['Soğanı zeytinyağında yumuşatın.','Fasulye ve rendelenmiş domatesi ekleyin.','Az suyla kısık ateşte yumuşayana dek pişirin.']},
];
const NUTRITION_NOTE = 'Beslenme önerileri genel bilgilendirme amaçlıdır. Çocuğunuzun bireysel ihtiyaçları, alerjileri ve doktorunuzun önerileri her zaman önceliklidir.';

const EMERGENCY = 'Acil durum belirtileri (nefes almada zorluk, morarma, bilinç bulanıklığı, havale, durmayan kanama, zehirlenme şüphesi, 3 aydan küçük bebekte ateş, sert ense, solukluk ve uyandırılamama gibi) varsa beklemeyin: 112 Acil Çağrı Merkezi\'ni arayın ya da en yakın acil servise başvurun. Zehirlenme danışma hattı: 114.';
const EMERGENCY_RE = /(nefes al(a|ı)m(ı|ı)yor|nefes darl|morar|bilinci|bayıl|havale|nöbet geçir|kasıl|zehir|yuttu|yanık|kafasını çarp|kafa(sı)? üst|düştü|kanama|uyandıramı|tepkisiz|40[.,]?\d? ?derece|41 derece|ense sert|boğul)/i;
