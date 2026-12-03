# İntegral Bilişim — Kurumsal Web Sitesi

integralbilisim.com'un yenilenmiş hâli. TanStack Start + React 19 + Tailwind v4.
Tasarım dili `WEBSITE_DESIGN_TEMPLATE.md` (NeuroPlanck şablonu) esas alınarak kuruldu.

## Çalıştırma

```bash
npm install
npm run dev
```

Site `http://localhost:3000` adresinde açılır.

## Yapı

| Yol | İçerik |
|---|---|
| `src/lib/services.ts` | Hizmet kataloğu + accent renk map'i (sistemin kalbi) |
| `src/lib/company.ts` | Şirket bilgileri, telefon, adres, misyon/vizyon |
| `src/lib/references.ts` | `FEATURED_WORK` (hero vitrini) + `REFERENCES` (153 logo) |
| `src/lib/media.ts` | `mediaUrl()` — tüm asset URL'leri buradan geçer |
| `src/components/home/` | Ana sayfa bölümleri |
| `src/routes/` | Sayfalar (dosya bazlı yönlendirme) |
| `src/lib/locations/` | Hizmet bölgeleri: 20 il + ilk 5 ilin ilçeleri (aşağıya bakın) |

## Hizmet bölgeleri (yerel SEO sayfaları)

`/hizmet-bolgeleri` altında nüfusça en büyük 20 il ve İstanbul, Ankara, İzmir,
Bursa, Antalya'nın tüm ilçeleri için ayrı sayfalar var (toplam 150 sayfa + dizin).

- Adlar ve sıra: `src/lib/locations/index.ts` (menü, sitemap, iç bağlantılar).
- Metinler: `src/lib/locations/data/<il>.json` ve `data/<il>/<ilce>.json`.
  Her sayfa ayrı yazıldı; şehir adı değiştirilmiş şablon değildir.
- Kurallar: başka şehirde ofis/şube iddiası yok (ofis yalnızca Şişli), uydurma
  müşteri, rakam, fiyat yok. Yapısal veri `Service` + `areaServed` kullanır;
  her ilde sahte `LocalBusiness` adresi açılmaz.
- Metin ekleyip değiştirdikten sonra: `npm run check:bolgeler`. Şemayı,
  uzunlukları ve sayfalar arası benzerliği (6 kelimelik diziler, en çok %8) denetler.

## Medya

Görsel ve videolar Bunny CDN'de (`https://integralbilisim.b-cdn.net`).
Hiçbir asset URL'i hardcode edilmez; her `<img src>` / `<video src>` `mediaUrl()`
fonksiyonundan geçer.

### Logo

Bunny'deki `logo.jpg`'den üretilmiş üç şeffaf sürüm `public/` altında:

| Dosya | Nerede | Görünüm |
|---|---|---|
| `logo-white.png` | Şeffaf başlık (ana sayfa üstü) | Tamamı beyaz; kare dolu beyaz, süsleme oyma |
| `logo-light.png` | Solid beyaz başlık, mobil menü | Özgün renkli logo |
| `logo-dark.png` | Footer | Pembe kare + beyaz yazı |

Logo değişirse üç sürüm birlikte yenilenmelidir.

### Müşteri deneyimi videoları (hero altındaki duvar)

Dört dikey video (1080x1920) Bunny'de `/kalite/videos/1-4.mp4` altında;
tanımlar `src/lib/videos.ts` içinde. Posterler videonun kendi karesinden
üretilip `public/videolar/` altına konmuştur.

**Performans notu:** dört dosya toplam ~42 MB. Bu yüzden kaynak (`src`)
yalnızca kart ekrana girdiğinde bağlanır; hero'dayken tek bayt indirilmez.
Bölüm görünür olunca dördü birden sessiz oynar, ekrandan çıkınca duraklar.

Ses davranışı: aynı anda yalnızca bir videonun sesi açılabilir, ikincisini
açmak birincisini susturur. Ekran dışına çıkan video kendiliğinden susar.
"Hareketi azalt" tercihinde otomatik oynatma yapılmaz.

Video eklemek için `TESTIMONIAL_VIDEOS` dizisine kayıt ekleyin ve posteri
`public/videolar/` altına koyun.

### Hizmet kartı görselleri

Bunny'de `/images/a.jpeg` … `/images/m.jpeg` (13 adet). Eşleştirme
`src/lib/services.ts` içindeki her hizmetin `image` alanında; sıra
SERVICES dizisiyle birebir (a = Web Tasarım … m = Broşür & Katalog) ve
görsellerin içeriği tek tek görülerek doğrulanmıştır.

Aynı görsel hizmet detay sayfasının hero'sunda da arka plan olarak kullanılır.

Kart üzerinde metin okunabilirliği için scrim `from-black/95 via-black/75`
seviyesindedir. Yeni görsel eklerken alt üçte birin sade olmasına dikkat edin.

### Blog kapakları

Her yazının kendi kapağı var: eski kapakların markalı kalıbı (düz renk zemin,
logo, site adresi, büyük başlık, alttaki iletişim satırı) korunur; sağda yazının
konusunu anlatan bir çizim ve üç anahtar kavram etiketi yer alır.

```bash
npx tsx scripts/gen-blog-covers.ts           # eksik kapakları üretir
npx tsx scripts/gen-blog-covers.ts <slug>    # tek yazıyı yeniden üretir
npx tsx scripts/gen-blog-covers.ts --force   # hepsini yeniden üretir
```

Betik `src/lib/blog.ts` ve `content/blog-yazilari/*.json` içindeki yazıları okur;
`public/blog/<slug>-kapak.jpg/.webp` (1600x1080), `public/og/blog-<slug>.png`
(paylaşım kartı) ve `src/lib/blog-covers.ts` (kapak yolu + alt metin) üretir.
Yeni yazının çizimi ve etiketleri betikteki `SPECS` kaydından gelir; kayıt
yoksa yazının başlık, özet ve ara başlıklarındaki kavramlardan seçilir
(`TOPIC_RULES`), renk kategorinin paletinden gelir.

**Otomatik:** `.github/workflows/blog-kapaklari.yml`, `main`'e
`content/blog-yazilari/` altında yeni yazı geldiğinde kapağı üretip aynı dala
commit eder (`npm run covers`), ardından kapağı Bunny CDN'e yükleyip
veritabanındaki yazının `image` alanını CDN kapağına çevirir
(`npm run covers:publish`, `scripts/publish-blog-covers.ts`). Böylece yeni
yazının kapağı **site yeniden yayına alınmadan** görünür. Panelden yüklenmiş
görsel (`/uploads/...`) hiçbir zaman değiştirilmez. İş akışı her gün bir kez de
çalışır; yazı veritabanına commit'ten sonra girerse ertesi çalışmada yakalanır.

CDN adımı için GitHub repo secret'ları gerekir (Settings → Secrets and
variables → Actions): `BUNNY_STORAGE_ZONE`, `BUNNY_STORAGE_KEY`,
`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, isteğe bağlı `BUNNY_STORAGE_HOST`.
Tanımlı değilse adım atlanır.

CDN yolları: `kapak/<slug>-<özet>.webp` (dosya adında içerik özeti olduğu için
önbellek temizlemek gerekmez) ve `og/blog-<slug>.png` (paylaşım kartı; kod
paketinde kapağı olmayan yazılar için site bunu CDN'den gösterir).

Site, veritabanındaki `image` alanı yerine bu kapağı gösterir; yalnızca
panelden yüklenmiş görsel (`/uploads/...`) kapağın önüne geçer.

### Görsel alt metinleri

İçerik taşıyan her görselin açıklayıcı bir `alt` metni vardır (hizmet
görselleri `services.ts` → `imageAlt`, blog kapakları `blog-covers.ts`).
Yalnızca süs amaçlı arka planlar (koyu katman altındaki bölüm görselleri,
teklif sihirbazındaki küçük simgeler) bilinçli olarak `alt=""` taşır; ekran
okuyucu bunları atlar. Yeni görsel eklerken bu ayrımı koruyun.

### Bölüm arka planları

Bunny'de `/covers/1.jpeg` … `/covers/5.jpeg`. **Dosya numarası bölüm sırasıyla
aynı değildir**, eşleştirme içeriğe göre yapılmıştır:

| Dosya | İçerik | Bölüm |
|---|---|---|
| `covers/1.jpeg` | Gece ofis, İstanbul manzarası | Ana sayfa "Fikirden yayına, dört adımda" |
| `covers/2.jpeg` | Loş ışıkta klavye | Hakkımızda hero |
| `covers/3.jpeg` | Soyut koyu gradyan | Ana sayfa CTA |
| `covers/4.jpeg` | Bulanık marka renkleri duvarı | Referanslar hero |
| `covers/5.jpeg` | İstanbul havadan gece | İletişim hero |

Hepsi şablon 5.5 sandviçiyle kullanılır: görsel `opacity-40` + üzerine
`#0a0a12` gradyanı. Metin kontrastı bu katman sayesinde korunur.

### Referans logoları

153 gerçek müşteri logosu `public/referanslar/` altında duruyor (eski siteden
alındı, ~1.4 MB). Bunny'ye taşındığında `references.ts` içindeki yollar
`mediaUrl()` üzerinden geçirilmelidir.

### Hero vitrini (kanıt odaklı)

Hero'da mesaj sabittir, dönen şey yapılan işlerdir. `FEATURED_WORK` içindeki 6
referans, Bunny'deki tanıtım **videolarıyla** gösterilir. Her kart o markanın
accent rengini sayfaya yayar ve tıklanınca canlı siteyi yeni sekmede açar.

Videolar `/hero/*.mp4` altında, 1920x1080 ve 5-10 saniye. Posterler videonun
kendi karesinden üretilip `public/isler/` altına konmuştur.

**Performans notu:** altı dosya toplam ~83 MB. Bu yüzden video kaynağı yalnızca
kart öne geldiğinde bağlanır (`preload="none"` + koşullu `src`); açılışta tek
bir video iner. Video bitince sıradaki işe geçilir; "hareketi azalt" tercihinde
oynatma yapılmaz, kartlar sabit sürede döner.

Vitrine iş eklemek için `FEATURED_WORK` dizisine kayıt ekleyin: video yolu,
poster, canlı site adresi, sektör ve accent rengi.

### Referans logoları

153 gerçek müşteri logosu `public/referanslar/` altında duruyor (eski siteden
alındı, ~1.4 MB). Bunny'ye taşındığında `references.ts` içindeki yollar
`mediaUrl()` üzerinden geçirilmelidir.

### Hero vitrini (kanıt odaklı)

Hero'da mesaj sabittir, dönen şey yapılan işlerdir. `FEATURED_WORK` içindeki 6
referans sitenin **gerçek ekran görüntüsü** gösterilir; her kart o markanın
accent rengini sayfaya yayar ve tıklanınca canlı siteyi yeni sekmede açar.

Görüntüler `public/isler/` altında ve Playwright ile çekilmiştir. Siteler
değiştikçe eskirler; yenilemek için:

```bash
node scripts/capture-work-screenshots.mjs
```

Ardından boyutu küçültün: `sips -Z 1400 public/isler/*.jpg`

Vitrine iş eklemek/çıkarmak için tek yer: `src/lib/references.ts` içindeki
`FEATURED_WORK`. Yeni bir site eklerken betiğe de aynı satırı ekleyin.

#### Canlı önizleme

Kartın altındaki "Canlı önizleme" düğmesi, aktif işi iframe içinde **yayından**
yükler ve otomatik dönüşü duraklatır. Varsayılan kapalıdır; açılış hızı (LCP)
ekran görüntüsüyle korunur.

Her site gömülemez: `X-Frame-Options` / CSP `frame-ancestors` gönderen siteleri
tarayıcı engeller. Bu yüzden `FEATURED_WORK` içinde ölçülmüş bir `embeddable`
alanı var. `false` olanlarda iframe hiç oluşturulmaz, ekran görüntüsü kalır ve
kullanıcıya nedeni yazılır.

Yeni bir site eklerken gömülebilirliğini şöyle ölçün:

```bash
curl -sSIL https://ORNEK.com | grep -iE "x-frame-options|content-security-policy"
```

Ölçüm sonucuna göre `embeddable` alanını doldurun. Ölçmeden `true` yazmayın;
engelli site boş çerçeve olarak görünür.

Güvenlik: iframe `sandbox="allow-scripts allow-same-origin"` ile açılır (gömülen
site sayfamızı yönlendiremez, pencere açamaz) ve `pointer-events: none` taşır
(kaydırma iframe'e takılmaz, kart link olarak çalışmayı sürdürür).

Medya geldikçe doldurulacak diğer alanlar:

- `src/lib/services.ts` → her hizmetin `image` alanı (kart arka planları)

## İletişim formu

`src/lib/contact.functions.ts` Resend API ile e-posta gönderir. `RESEND_API_KEY`
tanımlı değilse form gönderilemez ve kullanıcıya WhatsApp/telefon alternatifi
gösterilir. Değişkenler için `.env.example` dosyasına bakın.

## İçerik kaynağı

Tüm hizmet açıklamaları, misyon/vizyon, değerler ve iletişim bilgileri mevcut
integralbilisim.com sitesinden alınmıştır. Uydurma istatistik veya iddia yoktur.
