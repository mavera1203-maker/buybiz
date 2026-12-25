# BÜYÜYORUZ

Çocuk gelişim ve ebeveyn asistanı: uyku, beslenme, bakım, sağlık ve aşı takvimi, WHO büyüme eğrileri (persentil ve z-skor), Gelişim Merkezi, Ebeveyn Akademisi ve etkinlik kütüphanesi. Telefonun ana ekranına uygulama olarak eklenebilir (PWA). Android, iPhone/iPad ve masaüstü tarayıcılarda çalışır.

Uygulama adresi: https://mavera1203-maker.github.io/buybiz/

- Yapımcı, geliştirici ve uygulama sahibi: Mehmet Alıcı
- © 2026 Mehmet Alıcı. Tüm hakları saklıdır.

## Telefona ekleme

- **Android:** Adresi Chrome'da açın, ana sayfadaki **Ana ekrana ekle** düğmesine dokunun ve **Yükle**'yi seçin.
- **iPhone / iPad:** Adresi Safari'de açın, **Paylaş** simgesine ve **Ana Ekrana Ekle**'ye dokunun.
- WhatsApp ya da Instagram içinden açılan sayfada ana ekrana eklenemez; uygulama sizi tarayıcıda açmaya yönlendirir.

## Kayıtlar nerede saklanır?

Kayıtlar yalnızca kullanıcının kendi cihazındaki tarayıcı deposunda tutulur. Aile eşitlemesi açılmadıkça hiçbir sunucuya gönderilmez. Depo herkese açık olsa da içinde kimsenin kişisel kaydı bulunmaz. Başka bir cihaza geçmek için: **Profil › Ayarlar › Yedek al**, yeni cihazda **Yedekten geri yükle**.

## GitHub Pages ile yayınlama

1. Depo **Public** olmalı (ücretsiz hesaplarda GitHub Pages yalnızca herkese açık depolarda çalışır): **Settings › General › Danger Zone › Change visibility › Public**.
2. **Settings › Pages** bölümünde **Source: Deploy from a branch**, **Branch: main**, klasör **/docs** seçip **Save**'e basın.
3. 1–2 dakika sonra uygulama https://mavera1203-maker.github.io/buybiz/ adresinde HTTPS ile açılır (**Enforce HTTPS** işaretli kalsın).

## Güncelleme yayınlarken

Dosyaları değiştirdikten sonra `sw.js` içindeki `VER` değerini artırın (örn. `buyuyorum-v3`). Böylece telefona eklenmiş uygulamalar yeni sürümü alır.

## Dosyalar

| Dosya | Görevi |
|---|---|
| `docs/` | Yayınlanan uygulama (aşağıdaki dosyalar bu klasördedir) |
| `index.html` | Sayfa, PWA etiketleri |
| `css/app.css` | Tasarım |
| `js/core.js` | Veri katmanı, formlar, grafikler |
| `js/app.js`, `js/mod-*.js` | Ekranlar ve özellikler |
| `js/data.js`, `js/data2.js`, `js/who.js` | Aşı takvimi, beceriler, Akademi makaleleri, WHO büyüme tabloları |
| `js/pwa.js` | Ana ekrana ekleme, paylaşma, Hakkında, yapımcı bilgileri |
| `manifest.webmanifest`, `sw.js`, `icons/` | PWA dosyaları |

## Aile eşitlemesi (Firebase)

Telefon sürümünde aile üyeleri aynı çocuk profilini kullanabilir: **Profil › Aile paylaşımı › Aile oluştur**, ardından davet bağlantısı gönderilir. Giriş Google ya da e-posta ile yapılır; kayıtlar `mehtex` Firebase projesinde, yalnızca aileye katılanların erişebildiği `buyuyoruz/{aile}` alanında saklanır.

Güvenlik kuralları `firebase/buyuyoruz.rules` dosyasındadır. `firebase/firestore.rules`, Kelime Ağacı kurallarıyla birleştirilmiş tam dosyadır: Firebase konsolu › Firestore Database › Rules sekmesine yapıştırılıp **Publish** edilir.

## claude.ai sürümüyle farklar

Yapay zekâ asistanı Claude ile çalışır; GitHub Pages sürümünde kullanılamaz ve uygulama bunu açıkça belirtir. Aile eşitlemesi telefon sürümünde Firebase ile, Claude sürümünde Claude'un paylaşım menüsüyle çalışır. Diğer bütün özellikler aynıdır.
