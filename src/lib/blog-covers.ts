/**
 * Blog kapakları: slug → kapak görseli ve alt metni.
 * Bu dosya üretilir: npx tsx scripts/gen-blog-covers.ts — elle düzenlemeyin.
 */
export interface BlogCover {
  image: string;
  alt: string;
}

export const BLOG_COVERS: Record<string, BlogCover> = {
  "anahtar-kelime-arastirmasi-nasil-yapilir": {
    "image": "/blog/anahtar-kelime-arastirmasi-nasil-yapilir-kapak.jpg",
    "alt": "Anahtar Kelime Araştırması Nasıl Yapılır? yazısının kapak görseli: arama sonuçlarını gösteren tarayıcı penceresi; Anahtar kelimeler, Arama hacmi ve Arama niyeti başlıkları."
  },
  "com-ve-com-tr-arasindaki-fark-nedir": {
    "image": "/blog/com-ve-com-tr-arasindaki-fark-nedir-kapak.jpg",
    "alt": ".com ve .com.tr Arasındaki Fark Nedir? yazısının kapak görseli: .com ve .com.tr adresli tarayıcı penceresi; .com, .com.tr ve Belge şartı başlıkları."
  },
  "domain-nedir": {
    "image": "/blog/domain-nedir-kapak.jpg",
    "alt": "Domain Nedir? yazısının kapak görseli: web sayfası taslağı gösteren tarayıcı penceresi; Alan adı sorgulama, Yıllık yenileme ve Sahiplik başlıkları."
  },
  "e-ticaret-sitesi-nasil-kurulur": {
    "image": "/blog/e-ticaret-sitesi-nasil-kurulur-kapak.jpg",
    "alt": "E-Ticaret Sitesi Nasıl Kurulur? yazısının kapak görseli: ürün kartları ve sepet içeren e-ticaret sayfası; Ürünler, Ödeme altyapısı ve Kargo başlıkları."
  },
  "e-ticaret-sitesi-nedir-2": {
    "image": "/blog/e-ticaret-sitesi-nedir-2-kapak.jpg",
    "alt": "E-Ticaret Sitesi Nedir? yazısının kapak görseli: ürün kartları ve sepet içeren e-ticaret sayfası; Online ödeme, Kargo ve 7/24 satış başlıkları."
  },
  "e-ticaret-urun-sayfasi-seo-nasil-yapilir": {
    "image": "/blog/e-ticaret-urun-sayfasi-seo-nasil-yapilir-kapak.jpg",
    "alt": "E-Ticaret Ürün Sayfası SEO'su Nasıl Yapılır? yazısının kapak görseli: ürün kartları ve sepet içeren e-ticaret sayfası; Ürün görselleri, Yorumlar ve Yapılandırılmış veri başlıkları."
  },
  "firmalarda-web-sitesinin-onemi": {
    "image": "/blog/firmalarda-web-sitesinin-onemi-kapak.jpg",
    "alt": "Firmalarda Web Sitesinin Önemi yazısının kapak görseli: web sayfası taslağı gösteren tarayıcı penceresi; Görünürlük, İletişim ve Büyüme başlıkları."
  },
  "google-isletme-profili-nasil-olusturulur": {
    "image": "/blog/google-isletme-profili-nasil-olusturulur-kapak.jpg",
    "alt": "Google İşletme Profili Nasıl Oluşturulur? yazısının kapak görseli: haritada işletme konumunu gösteren telefon ekranı; İşletme profili, Müşteri yorumları ve Doğrulama başlıkları."
  },
  "google-search-console-nasil-kurulur": {
    "image": "/blog/google-search-console-nasil-kurulur-kapak.jpg",
    "alt": "Google Search Console Nasıl Kurulur? yazısının kapak görseli: tıklama ve gösterim grafiği olan Search Console paneli; Arama sorguları, İndeksleme ve Site haritası başlıkları."
  },
  "hazir-web-sitesi-nasil-olmalidir": {
    "image": "/blog/hazir-web-sitesi-nasil-olmalidir-kapak.jpg",
    "alt": "Hazır Site Hakkında yazısının kapak görseli: web sayfası taslağı gösteren tarayıcı penceresi; Türkçe yönetim paneli, Domain ve hosting ve Teknik destek başlıkları."
  },
  "hazir-web-sitesi-nasil-olmalidir-3": {
    "image": "/blog/hazir-web-sitesi-nasil-olmalidir-3-kapak.jpg",
    "alt": "Hazır Web Sitesi Nasıl Olmalıdır? yazısının kapak görseli: kontrol listesi içeren belge; Mobil uyum, Kolay yönetim ve SEO altyapısı başlıkları."
  },
  "hazir-web-sitesi-olusturmak": {
    "image": "/blog/hazir-web-sitesi-olusturmak-kapak.jpg",
    "alt": "Hazır Web Sitesi Oluşturmak yazısının kapak görseli: web sayfası taslağı gösteren tarayıcı penceresi; Hazır şablon, Hızlı kurulum ve Uygun maliyet başlıkları."
  },
  "hazir-web-tasarim-ile-marka-kimligi-olusturma": {
    "image": "/blog/hazir-web-tasarim-ile-marka-kimligi-olusturma-kapak.jpg",
    "alt": "Hazır Web Tasarım ile Marka Kimliği yazısının kapak görseli: web sayfası taslağı gösteren tarayıcı penceresi; Marka kimliği, Tipografi ve Tutarlı görünüm başlıkları."
  },
  "hosting-nedir": {
    "image": "/blog/hosting-nedir-kapak.jpg",
    "alt": "Hosting Nedir? yazısının kapak görseli: sunucu kabinleri; Disk alanı, Kesintisiz çalışma ve Yedekleme başlıkları."
  },
  "ic-baglanti-nedir-nasil-yapilir": {
    "image": "/blog/ic-baglanti-nedir-nasil-yapilir-kapak.jpg",
    "alt": "İç Bağlantı Nedir? yazısının kapak görseli: arama sonuçlarını gösteren tarayıcı penceresi; Bağlantılar, Sıralama ve İçerik başlıkları."
  },
  "internette-nasil-reklam-verilir": {
    "image": "/blog/internette-nasil-reklam-verilir-kapak.jpg",
    "alt": "İnternette Nasıl Reklam Verilir? yazısının kapak görseli: yükselen grafikli analiz paneli; Arama reklamları, Sosyal medya reklamı ve Bütçe ve ölçüm başlıkları."
  },
  "kimler-web-sitesi-yaptirmali": {
    "image": "/blog/kimler-web-sitesi-yaptirmali-kapak.jpg",
    "alt": "Kimler Web Sitesi Yaptırmalı? yazısının kapak görseli: web sayfası taslağı gösteren tarayıcı penceresi; Esnaf ve mağazalar, Şirketler ve Klinikler başlıkları."
  },
  "kurumsal-web-sitesinde-hangi-sayfalar-olmali": {
    "image": "/blog/kurumsal-web-sitesinde-hangi-sayfalar-olmali-kapak.jpg",
    "alt": "Kurumsal Web Sitesinde Hangi Sayfalar Olmalı? yazısının kapak görseli: web sayfası taslağı gösteren tarayıcı penceresi; İçerik, Mobil uyum ve Hız başlıkları."
  },
  "meta-title-ve-meta-description-nasil-yazilir": {
    "image": "/blog/meta-title-ve-meta-description-nasil-yazilir-kapak.jpg",
    "alt": "Meta Title ve Meta Description Nasıl Yazılır? yazısının kapak görseli: arama sonuçlarını gösteren tarayıcı penceresi; Başlık ve açıklama, Kontrol listesi ve Sıralama başlıkları."
  },
  "mobil-uygulamalarda-en-cok-yapilan-10-guvenlik-hatasi": {
    "image": "/blog/mobil-uygulamalarda-en-cok-yapilan-10-guvenlik-hatasi-kapak.jpg",
    "alt": "Mobil Uygulamalarda En Çok Yapılan 10 Güvenlik Hatası yazısının kapak görseli: güvenlik uyarısı gösteren telefon ekranı; Şifreleme, Kimlik doğrulama ve Güvenlik açıkları başlıkları."
  },
  "neden-bir-web-sitem-olsun": {
    "image": "/blog/neden-bir-web-sitem-olsun-kapak.jpg",
    "alt": "Neden Bir Web Sitem Olsun? yazısının kapak görseli: web sayfası taslağı gösteren tarayıcı penceresi; 7/24 açık, Güven ve Yeni müşteriler başlıkları."
  },
  "responsive-tasarim-nedir": {
    "image": "/blog/responsive-tasarim-nedir-kapak.jpg",
    "alt": "Responsive Tasarım Nedir? yazısının kapak görseli: bilgisayar, tablet ve telefonda aynı web sitesi; Masaüstü, Tablet ve Telefon başlıkları."
  },
  "seo-nedir": {
    "image": "/blog/seo-nedir-kapak.jpg",
    "alt": "SEO Nedir? yazısının kapak görseli: arama sonuçlarını gösteren tarayıcı penceresi; Sıralama, İçerik ve Bağlantılar başlıkları."
  },
  "seo-uyumlu-web-sitesi-nedir": {
    "image": "/blog/seo-uyumlu-web-sitesi-nedir-kapak.jpg",
    "alt": "SEO Uyumlu Web Sitesi Nedir? yazısının kapak görseli: web sayfası taslağı gösteren tarayıcı penceresi; Mobil uyum, Hızlı açılış ve Temiz kod başlıkları."
  },
  "sosyal-medya-yonetimi-nedir": {
    "image": "/blog/sosyal-medya-yonetimi-nedir-kapak.jpg",
    "alt": "Sosyal Medya Yönetimi Nedir? yazısının kapak görseli: sosyal medya paylaşımlarını gösteren telefon ekranı; Etkileşim, İçerik takvimi ve Takipçi başlıkları."
  },
  "ssl-sertifikasi-nedir-nasil-alinir": {
    "image": "/blog/ssl-sertifikasi-nedir-nasil-alinir-kapak.jpg",
    "alt": "SSL Sertifikası Nedir? yazısının kapak görseli: sunucu kabinleri; Güvenlik, 301 yönlendirme ve İçerik başlıkları."
  },
  "teknik-seo-kontrolu-nasil-yapilir": {
    "image": "/blog/teknik-seo-kontrolu-nasil-yapilir-kapak.jpg",
    "alt": "Teknik SEO Kontrolü Nasıl Yapılır? yazısının kapak görseli: arama sonuçlarını gösteren tarayıcı penceresi; Site haritası, İndeksleme ve Sayfa hızı başlıkları."
  },
  "turkiyede-internet-sitelerinin-tarihi": {
    "image": "/blog/turkiyede-internet-sitelerinin-tarihi-kapak.jpg",
    "alt": "Türkiye'de İnternet Sitelerinin Tarihi yazısının kapak görseli: eski ve yeni ekranlarda web siteleri; 1993: İlk bağlantı, İlk siteler ve Mobil dönem başlıkları."
  },
  "web-sitelerinin-kurumsal-firmalara-faydalari": {
    "image": "/blog/web-sitelerinin-kurumsal-firmalara-faydalari-kapak.jpg",
    "alt": "Web Sitelerinin Kurumsal Firmalara Faydaları yazısının kapak görseli: web sayfası taslağı gösteren tarayıcı penceresi; Kurumsal imaj, Güven ve Geniş erişim başlıkları."
  },
  "web-sitenizin-ziyaretci-sayisini-arttirmak-icin-yapilmasi-gerekenler": {
    "image": "/blog/web-sitenizin-ziyaretci-sayisini-arttirmak-icin-yapilmasi-gerekenler-kapak.jpg",
    "alt": "Web Sitenizin Ziyaretçi Sayısını Artırmanın Yolları yazısının kapak görseli: yükselen grafikli analiz paneli; Trafik artışı, SEO ve Sosyal medya başlıkları."
  },
  "web-sitesi-kurmak": {
    "image": "/blog/web-sitesi-kurmak-kapak.jpg",
    "alt": "Web Sitesi Kurmak yazısının kapak görseli: web sayfası taslağı gösteren tarayıcı penceresi; Alan adı, Hosting ve Tasarım başlıkları."
  },
  "web-sitesi-yaptirmadan-once-bilmeniz-gerekenler": {
    "image": "/blog/web-sitesi-yaptirmadan-once-bilmeniz-gerekenler-kapak.jpg",
    "alt": "Web Sitesi Yaptırmadan Önce Bilmeniz Gerekenler yazısının kapak görseli: kontrol listesi içeren belge; Hedef, Bütçe ve Süre planı başlıkları."
  },
  "web-sitesi-yenilerken-seo-kaybi-nasil-onlenir": {
    "image": "/blog/web-sitesi-yenilerken-seo-kaybi-nasil-onlenir-kapak.jpg",
    "alt": "Web Sitesi Yenilerken SEO Kaybı Nasıl Önlenir? yazısının kapak görseli: eski adresten yeni siteye yönlendirmeyi gösteren tarayıcı penceresi; 301 yönlendirme, Site haritası ve Trafik korunur başlıkları."
  },
  "web-sitesinin-reklam-avantajlari": {
    "image": "/blog/web-sitesinin-reklam-avantajlari-kapak.jpg",
    "alt": "Web Sitesinin Reklam Avantajları yazısının kapak görseli: yükselen grafikli analiz paneli; Hedef kitle, Tıklama ve Düşük maliyet başlıkları."
  },
  "web-tasarim-fiyatlari-neleri-kapsar": {
    "image": "/blog/web-tasarim-fiyatlari-neleri-kapsar-kapak.jpg",
    "alt": "Web Tasarım Fiyatları Neleri Kapsar? yazısının kapak görseli: kalem kalem fiyat dökümü gösteren belge; Tasarım, Yazılım ve Bakım başlıkları."
  },
  "web-tasarimin-temel-ilkeleri": {
    "image": "/blog/web-tasarimin-temel-ilkeleri-kapak.jpg",
    "alt": "Web Tasarımın Temel İlkeleri yazısının kapak görseli: web sayfası taslağı gösteren tarayıcı penceresi; Görsel hiyerarşi, Renk ve kontrast ve Kullanılabilirlik başlıkları."
  },
  "yeni-turk-ticaret-kanunu": {
    "image": "/blog/yeni-turk-ticaret-kanunu-kapak.jpg",
    "alt": "Yeni Türk Ticaret Kanunu yazısının kapak görseli: kanun maddelerini gösteren belge; Sermaye şirketleri, 3 ay içinde ve Zorunlu bilgiler başlıkları."
  }
};
