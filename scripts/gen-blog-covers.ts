/**
 * Blog kapaklarını üretir: her yazıya, eski kapakların markalı kalıbında
 * (düz renk zemin, sol üstte logo, sağ üstte site adresi, büyük başlık, altta
 * iletişim satırı) ama yazının konusunu anlatan bir çizimle kendi kapağı.
 *
 *   npx tsx scripts/gen-blog-covers.ts           eksik kapakları üretir
 *   npx tsx scripts/gen-blog-covers.ts --force   hepsini yeniden üretir
 *   npx tsx scripts/gen-blog-covers.ts <slug>    tek yazıyı yeniden üretir
 *
 * Kaynak: src/lib/blog.ts (BLOG_POSTS) + content/blog-yazilari/*.json
 * Çıktı:
 *   public/blog/<slug>-kapak.jpg + .webp   sayfadaki kapak (1600x1080)
 *   public/og/blog-<slug>.png              paylaşım kartı (1200x630)
 *   src/lib/blog-covers.ts                 slug → kapak yolu + alt metin
 *
 * Kapak 1600x1080 çizilir ve önemli her şey ortadaki güvenli alanda durur:
 * listede 4:3 (yanlardan 80 px), yazı sayfasında 16:9 (alt/üstten 90 px)
 * kırpıldığında logo, başlık ve çizim kesilmez.
 *
 * Yeni yazı için SPECS'e kayıt eklemek en iyisi; eklenmezse çizim ve etiketler
 * yazının başlık, özet ve ara başlıklarından seçilir (TOPIC_RULES), renk
 * kategorinin paletinden slug'a göre gelir. GitHub Actions bunu otomatik
 * çalıştırır: .github/workflows/blog-kapaklari.yml
 */
import { chromium, type Page } from "playwright";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as Lucide from "lucide-react";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { BLOG_POSTS } from "../src/lib/blog";
import { COMPANY } from "../src/lib/company";

const ROOT = resolve(import.meta.dirname, "..");
const PUB = resolve(ROOT, "public");
const OUT_DIR = resolve(PUB, "blog");
const OG_DIR = resolve(PUB, "og");
const MANIFEST = resolve(ROOT, "src/lib/blog-covers.ts");

type Kind = "browser" | "search" | "shop" | "chart" | "doc" | "phone" | "server" | "devices";
type Chip = [icon: string, label: string];
interface Spec {
  /** Zemin rengi; eski kapakların paletinden. */
  bg: string;
  /** Başlık rengi; açık zeminlerde koyu. */
  ink?: string;
  kind: Kind;
  icon: string;
  chips: [Chip, Chip, Chip];
  /** Tarayıcı adres çubuğu ya da arama kutusu metni. */
  url?: string;
  /** Kapaktaki başlık; verilmezse yazı başlığının ilk cümlesi. */
  title?: string;
  /** Alt metindeki sahne tanımı; verilmezse türün varsayılanı. */
  scene?: string;
}

/** Eski kapaklardaki renkler. */
const C = {
  blue: "#0056B4",
  navy: "#022F6B",
  teal: "#058092",
  petrol: "#005F7A",
  green: "#0E594B",
  coral: "#FF5D4D",
  orange: "#CA410B",
  magenta: "#A30B5B",
  red: "#AE0002",
  purple: "#4C1D95",
};

const SPECS: Record<string, Spec> = {
  "google-isletme-profili-nasil-olusturulur": {
    bg: C.blue, kind: "phone", icon: "MapPin",
    chips: [["Store", "İşletme profili"], ["Star", "Müşteri yorumları"], ["BadgeCheck", "Doğrulama"]],
    scene: "haritada işletme konumunu gösteren telefon ekranı",
  },
  "seo-nedir": {
    bg: C.teal, kind: "search", icon: "Search", url: "seo nedir",
    chips: [["TrendingUp", "Sıralama"], ["FileText", "İçerik"], ["Link", "Bağlantılar"]],
  },
  "sosyal-medya-yonetimi-nedir": {
    bg: C.magenta, kind: "phone", icon: "Share2",
    chips: [["Heart", "Etkileşim"], ["CalendarDays", "İçerik takvimi"], ["Users", "Takipçi"]],
    scene: "sosyal medya paylaşımlarını gösteren telefon ekranı",
  },
  "seo-uyumlu-web-sitesi-nedir": {
    bg: C.orange, kind: "browser", icon: "Gauge", url: "firmaniz.com", title: "SEO Uyumlu Web Sitesi Nedir?",
    chips: [["Smartphone", "Mobil uyum"], ["Zap", "Hızlı açılış"], ["Code", "Temiz kod"]],
  },
  "web-sitesi-kurmak": {
    bg: C.red, kind: "browser", icon: "Rocket", url: "yenisite.com",
    chips: [["Globe", "Alan adı"], ["Server", "Hosting"], ["LayoutTemplate", "Tasarım"]],
  },
  "hazir-web-tasarim-ile-marka-kimligi-olusturma": {
    bg: C.coral, ink: "#1B2A6B", kind: "browser", icon: "Palette", url: "markaniz.com",
    title: "Hazır Web Tasarım ile Marka Kimliği",
    chips: [["Fingerprint", "Marka kimliği"], ["Type", "Tipografi"], ["Sparkles", "Tutarlı görünüm"]],
  },
  "web-tasarimin-temel-ilkeleri": {
    bg: C.blue, kind: "browser", icon: "LayoutGrid", url: "firmaniz.com",
    chips: [["Layers", "Görsel hiyerarşi"], ["Palette", "Renk ve kontrast"], ["MousePointerClick", "Kullanılabilirlik"]],
  },
  "web-sitesinin-reklam-avantajlari": {
    bg: C.navy, kind: "chart", icon: "Megaphone",
    chips: [["Target", "Hedef kitle"], ["MousePointerClick", "Tıklama"], ["Wallet", "Düşük maliyet"]],
  },
  "web-sitenizin-ziyaretci-sayisini-arttirmak-icin-yapilmasi-gerekenler": {
    bg: C.petrol, kind: "chart", icon: "Users",
    title: "Web Sitenizin Ziyaretçi Sayısını Artırmanın Yolları",
    chips: [["TrendingUp", "Trafik artışı"], ["Search", "SEO"], ["Share2", "Sosyal medya"]],
  },
  "neden-bir-web-sitem-olsun": {
    bg: C.green, kind: "browser", icon: "Store", url: "isletmeniz.com",
    chips: [["Clock", "7/24 açık"], ["ShieldCheck", "Güven"], ["Users", "Yeni müşteriler"]],
  },
  "com-ve-com-tr-arasindaki-fark-nedir": {
    bg: C.blue, kind: "browser", icon: "Globe", url: "firmaniz.com.tr",
    chips: [["Globe", ".com"], ["Flag", ".com.tr"], ["FileCheck", "Belge şartı"]],
    scene: ".com ve .com.tr adresli tarayıcı penceresi",
  },
  "web-sitelerinin-kurumsal-firmalara-faydalari": {
    bg: C.navy, kind: "browser", icon: "Building2", url: "kurumsal.com",
    chips: [["BadgeCheck", "Kurumsal imaj"], ["Handshake", "Güven"], ["Globe", "Geniş erişim"]],
  },
  "firmalarda-web-sitesinin-onemi": {
    bg: C.magenta, kind: "browser", icon: "Briefcase", url: "firmaniz.com",
    chips: [["Eye", "Görünürlük"], ["MessageSquare", "İletişim"], ["TrendingUp", "Büyüme"]],
  },
  "e-ticaret-sitesi-nedir-2": {
    bg: C.green, kind: "shop", icon: "ShoppingCart", url: "magazaniz.com",
    chips: [["CreditCard", "Online ödeme"], ["Package", "Kargo"], ["Store", "7/24 satış"]],
  },
  "hazir-web-sitesi-olusturmak": {
    bg: C.petrol, kind: "browser", icon: "LayoutTemplate", url: "hazirsite.com",
    chips: [["MousePointerClick", "Hazır şablon"], ["Clock", "Hızlı kurulum"], ["Wallet", "Uygun maliyet"]],
  },
  "hazir-web-sitesi-nasil-olmalidir-3": {
    bg: C.teal, kind: "doc", icon: "ListChecks",
    chips: [["Smartphone", "Mobil uyum"], ["PenLine", "Kolay yönetim"], ["Search", "SEO altyapısı"]],
  },
  "kimler-web-sitesi-yaptirmali": {
    bg: C.coral, ink: "#1B2A6B", kind: "browser", icon: "Users", url: "isletmeniz.com",
    chips: [["Store", "Esnaf ve mağazalar"], ["Building2", "Şirketler"], ["Stethoscope", "Klinikler"]],
  },
  "web-tasarim-fiyatlari-neleri-kapsar": {
    bg: C.navy, kind: "doc", icon: "ReceiptTurkishLira",
    chips: [["LayoutTemplate", "Tasarım"], ["Code", "Yazılım"], ["Wrench", "Bakım"]],
    scene: "kalem kalem fiyat dökümü gösteren belge",
  },
  "domain-nedir": {
    bg: C.teal, kind: "browser", icon: "Globe", url: "markaniz.com",
    chips: [["Search", "Alan adı sorgulama"], ["RefreshCw", "Yıllık yenileme"], ["Lock", "Sahiplik"]],
  },
  "hosting-nedir": {
    bg: C.blue, kind: "server", icon: "Server",
    chips: [["HardDrive", "Disk alanı"], ["Activity", "Kesintisiz çalışma"], ["ShieldCheck", "Yedekleme"]],
  },
  "mobil-uygulamalarda-en-cok-yapilan-10-guvenlik-hatasi": {
    bg: C.purple, kind: "phone", icon: "ShieldAlert",
    title: "Mobil Uygulamalarda En Çok Yapılan 10 Güvenlik Hatası",
    chips: [["Lock", "Şifreleme"], ["KeyRound", "Kimlik doğrulama"], ["Bug", "Güvenlik açıkları"]],
    scene: "güvenlik uyarısı gösteren telefon ekranı",
  },
  "turkiyede-internet-sitelerinin-tarihi": {
    bg: C.red, kind: "devices", icon: "History",
    chips: [["Calendar", "1993: İlk bağlantı"], ["Monitor", "İlk siteler"], ["Smartphone", "Mobil dönem"]],
    scene: "eski ve yeni ekranlarda web siteleri",
  },
  "internette-nasil-reklam-verilir": {
    bg: C.orange, kind: "chart", icon: "Target",
    chips: [["Search", "Arama reklamları"], ["Share2", "Sosyal medya reklamı"], ["BarChart3", "Bütçe ve ölçüm"]],
  },
  "responsive-tasarim-nedir": {
    bg: C.petrol, kind: "devices", icon: "MonitorSmartphone",
    chips: [["Monitor", "Masaüstü"], ["Tablet", "Tablet"], ["Smartphone", "Telefon"]],
  },
  "yeni-turk-ticaret-kanunu": {
    bg: C.navy, kind: "doc", icon: "Scale",
    chips: [["Building2", "Sermaye şirketleri"], ["Clock", "3 ay içinde"], ["FileText", "Zorunlu bilgiler"]],
    scene: "kanun maddelerini gösteren belge",
  },
  "web-sitesi-yaptirmadan-once-bilmeniz-gerekenler": {
    bg: C.magenta, kind: "doc", icon: "ClipboardList",
    chips: [["Target", "Hedef"], ["Wallet", "Bütçe"], ["CalendarDays", "Süre planı"]],
  },
  "hazir-web-sitesi-nasil-olmalidir": {
    bg: C.green, kind: "browser", icon: "AppWindow", url: "hazirsite.com",
    chips: [["Settings", "Türkçe yönetim paneli"], ["Server", "Domain ve hosting"], ["Headphones", "Teknik destek"]],
  },
  "anahtar-kelime-arastirmasi-nasil-yapilir": {
    bg: C.blue, kind: "search", icon: "Tags", url: "kadıköy web tasarım",
    chips: [["Tags", "Anahtar kelimeler"], ["BarChart3", "Arama hacmi"], ["Target", "Arama niyeti"]],
  },
  "e-ticaret-sitesi-nasil-kurulur": {
    bg: C.petrol, kind: "shop", icon: "ShoppingBag", url: "magazaniz.com",
    chips: [["Package", "Ürünler"], ["CreditCard", "Ödeme altyapısı"], ["Truck", "Kargo"]],
  },
  "e-ticaret-urun-sayfasi-seo-nasil-yapilir": {
    bg: C.orange, kind: "shop", icon: "Tag", url: "magazaniz.com/urun",
    chips: [["Image", "Ürün görselleri"], ["Star", "Yorumlar"], ["Code2", "Yapılandırılmış veri"]],
  },
  "google-search-console-nasil-kurulur": {
    bg: C.navy, kind: "chart", icon: "LineChart",
    chips: [["Search", "Arama sorguları"], ["FileSearch", "İndeksleme"], ["ListTree", "Site haritası"]],
    scene: "tıklama ve gösterim grafiği olan Search Console paneli",
  },
  "web-sitesi-yenilerken-seo-kaybi-nasil-onlenir": {
    bg: C.magenta, kind: "browser", icon: "ArrowRightLeft", url: "yenisite.com",
    chips: [["CornerDownRight", "301 yönlendirme"], ["ListTree", "Site haritası"], ["ShieldCheck", "Trafik korunur"]],
    scene: "eski adresten yeni siteye yönlendirmeyi gösteren tarayıcı penceresi",
  },
};

/** SPECS'te kaydı olmayan yeni yazılar için. */
const CATEGORY_DEFAULTS: Record<string, Omit<Spec, "title">> = {
  SEO: { bg: C.teal, kind: "search", icon: "Search", url: "arama", chips: [["TrendingUp", "Sıralama"], ["FileText", "İçerik"], ["Link", "Bağlantılar"]] },
  "E-Ticaret": { bg: C.green, kind: "shop", icon: "ShoppingCart", url: "magazaniz.com", chips: [["CreditCard", "Ödeme"], ["Package", "Ürünler"], ["Truck", "Kargo"]] },
  "Dijital Pazarlama": { bg: C.orange, kind: "chart", icon: "Megaphone", chips: [["Target", "Hedef kitle"], ["Share2", "Sosyal medya"], ["BarChart3", "Ölçüm"]] },
  Altyapı: { bg: C.blue, kind: "server", icon: "Server", chips: [["Globe", "Alan adı"], ["HardDrive", "Hosting"], ["Lock", "Güvenlik"]] },
  Mobil: { bg: C.purple, kind: "phone", icon: "Smartphone", chips: [["Zap", "Hız"], ["Lock", "Güvenlik"], ["Users", "Kullanıcı"]] },
  Marka: { bg: C.coral, ink: "#1B2A6B", kind: "browser", icon: "Palette", url: "markaniz.com", chips: [["Fingerprint", "Kimlik"], ["Type", "Tipografi"], ["Sparkles", "Tutarlılık"]] },
  "Hazır Web Site": { bg: C.petrol, kind: "browser", icon: "LayoutTemplate", url: "hazirsite.com", chips: [["Clock", "Hızlı kurulum"], ["Settings", "Kolay yönetim"], ["Smartphone", "Mobil uyum"]] },
  "Web Tasarım": { bg: C.blue, kind: "browser", icon: "LayoutGrid", url: "firmaniz.com", chips: [["Smartphone", "Mobil uyum"], ["Zap", "Hız"], ["MousePointerClick", "Kullanılabilirlik"]] },
};

const SCENE: Record<Kind, string> = {
  browser: "web sayfası taslağı gösteren tarayıcı penceresi",
  search: "arama sonuçlarını gösteren tarayıcı penceresi",
  shop: "ürün kartları ve sepet içeren e-ticaret sayfası",
  chart: "yükselen grafikli analiz paneli",
  doc: "kontrol listesi içeren belge",
  phone: "akıllı telefon ekranı",
  server: "sunucu kabinleri",
  devices: "bilgisayar, tablet ve telefonda aynı web sitesi",
};

// ---------------------------------------------------------------------------

interface PostLite {
  slug: string;
  title: string;
  category: string;
  excerpt?: string;
  body?: { heading?: string; text: string }[];
}

const jsonPosts = (): PostLite[] => {
  const dir = resolve(ROOT, "content/blog-yazilari");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(resolve(dir, f), "utf8")) as PostLite);
};

const posts: PostLite[] = [...BLOG_POSTS, ...jsonPosts()].filter(
  (p, i, all) => all.findIndex((q) => q.slug === p.slug) === i,
);

/**
 * SPECS'te kaydı olmayan (ör. otomasyonla gelen) yazılar için konu kuralları:
 * başlık, özet ve ara başlıklarda geçen kavramlara göre etiket ve çizim seçilir.
 * Sıra önemlidir; önce başlıkta, sonra metinde eşleşen kurallar kullanılır.
 */
const TOPIC_RULES: { re: RegExp; chip: Chip; kind?: Kind }[] = [
  { re: /search console/i, chip: ["LineChart", "Search Console"], kind: "chart" },
  { re: /analytics|analiz aracı|ga4/i, chip: ["BarChart3", "Analiz"], kind: "chart" },
  { re: /anahtar kelime/i, chip: ["Tags", "Anahtar kelimeler"], kind: "search" },
  { re: /arama niyeti/i, chip: ["Target", "Arama niyeti"] },
  { re: /301|yönlendirme/i, chip: ["CornerDownRight", "301 yönlendirme"] },
  { re: /site haritası|sitemap/i, chip: ["ListTree", "Site haritası"] },
  { re: /indeks|dizin/i, chip: ["FileSearch", "İndeksleme"] },
  { re: /yapılandırılmış veri|schema|şema/i, chip: ["Code2", "Yapılandırılmış veri"] },
  { re: /ürün sayfası|ürün açıklama/i, chip: ["Tag", "Ürün sayfası"], kind: "shop" },
  { re: /e-?ticaret|online mağaza|sanal pos/i, chip: ["ShoppingCart", "E-ticaret"], kind: "shop" },
  { re: /ödeme|sanal pos|iyzico|kredi kartı/i, chip: ["CreditCard", "Ödeme"] },
  { re: /kargo|teslimat/i, chip: ["Truck", "Kargo"] },
  { re: /müşteri yorum|ürün yorum|yorumlar/i, chip: ["Star", "Yorumlar"] },
  { re: /google (işletme|haritalar)|yerel seo|yerel arama/i, chip: ["MapPin", "Yerel arama"], kind: "phone" },
  { re: /hız|core web vitals|lcp|performans/i, chip: ["Gauge", "Sayfa hızı"] },
  { re: /mobil|responsive/i, chip: ["Smartphone", "Mobil uyum"] },
  { re: /güvenlik|ssl|https/i, chip: ["Lock", "Güvenlik"] },
  { re: /hosting|sunucu/i, chip: ["Server", "Hosting"], kind: "server" },
  { re: /alan adı|domain/i, chip: ["Globe", "Alan adı"] },
  { re: /sosyal medya|instagram|facebook/i, chip: ["Share2", "Sosyal medya"] },
  { re: /reklam|google ads/i, chip: ["Megaphone", "Reklam"], kind: "chart" },
  { re: /içerik|blog/i, chip: ["FileText", "İçerik"] },
  { re: /bağlantı|backlink|link/i, chip: ["Link", "Bağlantılar"] },
  { re: /başlık etiketi|meta|title/i, chip: ["Type", "Başlık ve açıklama"], kind: "search" },
  { re: /görsel|fotoğraf|alt metin/i, chip: ["Image", "Görseller"] },
  { re: /trafik|ziyaretçi/i, chip: ["TrendingUp", "Trafik"] },
  { re: /maliyet|fiyat|bütçe/i, chip: ["Wallet", "Bütçe"] },
  { re: /kontrol listesi/i, chip: ["ListChecks", "Kontrol listesi"] },
  { re: /tasarım|arayüz/i, chip: ["LayoutTemplate", "Tasarım"] },
];

/** Aynı kategorideki yazılar aynı renge düşmesin diye slug'dan sabit seçim. */
const CATEGORY_COLORS: Record<string, string[]> = {
  SEO: [C.teal, C.blue, C.navy, C.magenta],
  "E-Ticaret": [C.green, C.petrol, C.orange],
  "Dijital Pazarlama": [C.orange, C.magenta, C.navy],
  Altyapı: [C.blue, C.teal, C.navy],
  Mobil: [C.purple, C.navy],
  Marka: [C.coral, C.magenta],
  "Hazır Web Site": [C.petrol, C.green, C.teal],
  "Web Tasarım": [C.blue, C.red, C.magenta, C.petrol],
};
const hash = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

/** Başlığın soru kısmından kısa arama ifadesi: "Meta Title ve ... Nasıl Yazılır?" → "meta title ve meta description". */
const searchQuery = (title: string, max = 32) => {
  const q = (/^(.+?)\?/.exec(title)?.[1] ?? title)
    .replace(/\s+(nedir|nasıl\s+\S+|neden\s+\S+|ne\s+kadar\s+\S+)$/i, "")
    .toLocaleLowerCase("tr");
  if (q.length <= max) return q;
  return q.slice(0, max).replace(/\s+\S*$/, "");
};

const autoSpec = (p: PostLite): Spec => {
  const base = CATEGORY_DEFAULTS[p.category] ?? CATEGORY_DEFAULTS["Web Tasarım"];
  const head = p.title;
  const excerpt = p.excerpt ?? "";
  const headings = (p.body ?? []).flatMap((b) => (b.heading ? [b.heading] : []));
  // Metinde geçen bir kavram ancak özette ya da en az iki ara başlıkta geçiyorsa
  // konudur; tek bir örnek bölümü (ör. "E-ticaret sitesi için örnek") kapağı
  // başka konuya kaydırmasın.
  const inRest = (re: RegExp) =>
    re.test(excerpt) || headings.filter((h) => re.test(h)).length >= 2;
  const hits = [
    ...TOPIC_RULES.filter((r) => r.re.test(head)),
    ...TOPIC_RULES.filter((r) => !r.re.test(head) && inRest(r.re)),
  ];
  const chips: Chip[] = [];
  for (const h of hits) if (!chips.some(([, l]) => l === h.chip[1])) chips.push(h.chip);
  for (const c of base.chips) if (chips.length < 3 && !chips.some(([, l]) => l === c[1])) chips.push(c);
  const lead = hits[0];
  const colors = CATEGORY_COLORS[p.category] ?? [base.bg];
  const bg = colors[hash(p.slug) % colors.length];
  const kind = hits.find((h) => h.kind)?.kind ?? base.kind;
  return {
    ...base,
    bg,
    ink: bg === C.coral ? "#1B2A6B" : undefined,
    kind,
    // Arama çizimindeki kutuya yazının kendi sorusu yazılır ("meta title ve meta description").
    url: kind === "search" ? searchQuery(p.title) : base.url,
    icon: lead?.chip[0] ?? base.icon,
    chips: chips.slice(0, 3) as Spec["chips"],
  };
};

const specFor = (p: PostLite): Spec => {
  const s = SPECS[p.slug];
  if (s) return s;
  const auto = autoSpec(p);
  console.warn(`  ~ ${p.slug}: SPECS'te kayıt yok, konudan seçildi → ${auto.chips.map(([, l]) => l).join(", ")}`);
  return auto;
};

/** "X Nedir? Adım Adım Rehber" → ["X Nedir?", "Adım Adım Rehber"] */
const splitTitle = (title: string): [string, string] => {
  const m = /^(.+?\?)\s+(.+)$/.exec(title);
  return m ? [m[1], m[2]] : [title, ""];
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const icon = (name: string, size: number, color: string, stroke = 2) => {
  const Cmp = (Lucide as unknown as Record<string, Parameters<typeof createElement>[0]>)[name];
  if (!Cmp) throw new Error(`lucide-react içinde "${name}" simgesi yok`);
  return renderToStaticMarkup(createElement(Cmp, { size, color, strokeWidth: stroke }));
};

const altFor = (p: PostLite, s: Spec) => {
  const [main] = splitTitle(s.title ?? p.title);
  const labels = s.chips.map(([, l]) => l);
  return `${main} yazısının kapak görseli: ${s.scene ?? SCENE[s.kind]}; ${labels[0]}, ${labels[1]} ve ${labels[2]} başlıkları.`;
};

// --- Çizim -----------------------------------------------------------------

const bar = (w: number, h = 12, c = "#E5E7EB") =>
  `<div style="width:${w}px;height:${h}px;border-radius:${h}px;background:${c}"></div>`;

const tile = (inner: string, w: number, h: number, bg: string, r = 16) =>
  `<div style="width:${w}px;height:${h}px;border-radius:${r}px;background:${bg};display:flex;align-items:center;justify-content:center;flex:none">${inner}</div>`;

const browserBar = (url: string | undefined, c: string) => `
  <div style="height:48px;display:flex;align-items:center;gap:9px;padding:0 18px;border-bottom:1px solid #EEF0F3;background:#F8FAFC">
    <span class="dot" style="background:#FF6058"></span><span class="dot" style="background:#FFBD2E"></span><span class="dot" style="background:#28C840"></span>
    <div style="margin-left:14px;flex:1;height:28px;border-radius:14px;background:#fff;border:1px solid #E5E7EB;display:flex;align-items:center;gap:8px;padding:0 14px;font-size:15px;color:#475569;font-weight:500">
      ${icon("Lock", 14, c, 2.4)}<span>${esc(url ?? "integralbilisim.com")}</span>
    </div>
  </div>`;

const body = (s: Spec, c: string, t: string) => {
  const chipIcons = s.chips.map(([i]) => i);
  switch (s.kind) {
    case "search":
      return `${browserBar("google.com", c)}
        <div style="padding:26px 28px;display:flex;flex-direction:column;gap:20px">
          <div style="height:52px;border-radius:26px;border:2px solid ${c};display:flex;align-items:center;gap:12px;padding:0 20px;font-size:19px;color:#0F172A;font-weight:600">
            ${icon("Search", 22, c, 2.6)}<span>${esc(s.url ?? "")}</span>
          </div>
          ${[0, 1, 2]
            .map(
              (i) => `<div style="display:flex;gap:14px;align-items:flex-start;padding:${i === 0 ? "14px" : "0 14px"};border-radius:16px;background:${i === 0 ? t : "transparent"}">
                ${tile(icon(i === 0 ? s.icon : chipIcons[i], 22, i === 0 ? "#fff" : c, 2.2), 40, 40, i === 0 ? c : t, 20)}
                <div style="display:flex;flex-direction:column;gap:9px;padding-top:4px">${bar(i === 0 ? 260 : 230, 13, i === 0 ? c : "#93A4BD")}${bar(i === 0 ? 330 : 300, 10)}${bar(i === 0 ? 200 : 180, 10)}</div>
              </div>`,
            )
            .join("")}
        </div>`;
    case "shop":
      return `${browserBar(s.url, c)}
        <div style="padding:22px 26px;display:flex;flex-direction:column;gap:18px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            ${bar(150, 14, "#CBD5E1")}
            <div style="position:relative">${tile(icon(s.icon, 24, c, 2.2), 46, 46, t, 23)}
              <span style="position:absolute;right:-4px;top:-4px;width:20px;height:20px;border-radius:10px;background:${c};color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center">3</span></div>
          </div>
          <div style="display:flex;gap:16px">
            ${[0, 1, 2]
              .map(
                (i) => `<div style="flex:1;border:1px solid #EEF0F3;border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:9px">
                  ${tile(icon(["Package", "Tag", "ShoppingBag"][i], 34, c, 1.8), 122, 112, t, 12)}
                  ${bar(90, 10, "#CBD5E1")}${bar(54, 12, c)}
                  <div style="height:30px;border-radius:15px;background:${i === 1 ? c : "#F1F5F9"}"></div>
                </div>`,
              )
              .join("")}
          </div>
        </div>`;
    case "chart":
      return `${browserBar("panel", c)}
        <div style="padding:24px 26px;display:flex;flex-direction:column;gap:18px">
          <div style="display:flex;gap:14px">
            ${[0, 1, 2]
              .map(
                (i) => `<div style="flex:1;border-radius:14px;background:${i === 0 ? t : "#F8FAFC"};padding:14px;display:flex;flex-direction:column;gap:10px">
                  ${icon(i === 0 ? s.icon : chipIcons[i], 22, c, 2.2)}${bar(70, 16, i === 0 ? c : "#94A3B8")}${bar(50, 8)}
                </div>`,
              )
              .join("")}
          </div>
          <svg width="468" height="170" viewBox="0 0 468 170" style="display:block">
            <defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".28"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>
            ${[40, 85, 130].map((y) => `<line x1="0" x2="468" y1="${y}" y2="${y}" stroke="#EEF0F3" stroke-width="2"/>`).join("")}
            <path d="M0 150 L58 132 L116 138 L174 104 L232 112 L290 72 L348 80 L406 38 L468 18 L468 170 L0 170 Z" fill="url(#fill)"/>
            <path d="M0 150 L58 132 L116 138 L174 104 L232 112 L290 72 L348 80 L406 38 L468 18" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
            <circle cx="406" cy="38" r="9" fill="#fff" stroke="${c}" stroke-width="5"/>
          </svg>
        </div>`;
    case "doc":
      return `<div style="padding:34px 34px;display:flex;flex-direction:column;gap:20px">
          <div style="display:flex;align-items:center;gap:16px">
            ${tile(icon(s.icon, 34, "#fff", 2), 68, 68, c, 18)}
            <div style="display:flex;flex-direction:column;gap:10px">${bar(220, 16, "#334155")}${bar(150, 10)}</div>
          </div>
          <div style="height:2px;background:#EEF0F3"></div>
          ${[0, 1, 2, 3]
            .map(
              (i) => `<div style="display:flex;align-items:center;gap:14px">
                ${tile(icon("Check", 18, "#fff", 3.2), 30, 30, i < 3 ? c : "#CBD5E1", 9)}
                ${bar([270, 310, 240, 280][i], 12, i < 3 ? "#94A3B8" : "#E2E8F0")}
              </div>`,
            )
            .join("")}
        </div>`;
    case "server":
      return `<div style="padding:26px;display:flex;flex-direction:column;gap:16px;background:#0F172A;height:100%;box-sizing:border-box">
          ${[0, 1, 2, 3]
            .map(
              (i) => `<div style="height:74px;border-radius:14px;background:#1E293B;border:1px solid #334155;display:flex;align-items:center;gap:16px;padding:0 20px">
                ${i === 0 ? tile(icon(s.icon, 26, "#fff", 2), 46, 46, c, 12) : tile(icon(chipIcons[(i - 1) % 3], 22, "#CBD5E1", 2), 46, 46, "#334155", 12)}
                <div style="display:flex;flex-direction:column;gap:8px;flex:1">${bar(200 - i * 20, 9, "#475569")}${bar(140, 9, "#334155")}</div>
                <span class="led" style="background:#22C55E"></span><span class="led" style="background:${i === 2 ? "#F59E0B" : "#22C55E"}"></span>
              </div>`,
            )
            .join("")}
        </div>`;
    default:
      return `${browserBar(s.url, c)}
        <div style="padding:26px 28px;display:flex;flex-direction:column;gap:22px">
          <div style="display:flex;gap:22px;align-items:center">
            ${tile(icon(s.icon, 64, c, 1.8), 136, 136, t, 26)}
            <div style="display:flex;flex-direction:column;gap:12px">${bar(240, 18, "#334155")}${bar(200, 18, "#334155")}${bar(260, 10)}${bar(210, 10)}
              <div style="margin-top:6px;width:120px;height:34px;border-radius:17px;background:${c}"></div></div>
          </div>
          <div style="display:flex;gap:14px">
            ${chipIcons
              .map(
                (i) => `<div style="flex:1;border-radius:14px;border:1px solid #EEF0F3;padding:14px;display:flex;flex-direction:column;gap:10px">
                  ${tile(icon(i, 20, c, 2.2), 38, 38, t, 11)}${bar(90, 9, "#CBD5E1")}${bar(64, 9)}
                </div>`,
              )
              .join("")}
          </div>
        </div>`;
  }
};

const phone = (s: Spec, c: string, t: string) => `
  <div style="position:absolute;left:150px;top:10px;width:280px;height:540px;border-radius:44px;background:#0F172A;padding:12px;box-sizing:border-box;box-shadow:0 40px 80px -30px rgba(0,0,0,.55)">
    <div style="width:100%;height:100%;border-radius:34px;background:#fff;overflow:hidden;position:relative">
      <div style="position:absolute;left:50%;top:10px;transform:translateX(-50%);width:88px;height:24px;border-radius:12px;background:#0F172A"></div>
      <div style="height:220px;background:${t};position:relative;overflow:hidden">
        <svg width="256" height="220" style="position:absolute;inset:0;opacity:.55">
          <path d="M-10 150 C60 120 90 170 160 130 S240 90 270 110" stroke="#fff" stroke-width="16" fill="none"/>
          <path d="M70 -10 L110 230" stroke="#fff" stroke-width="12"/><path d="M-10 70 L270 40" stroke="#fff" stroke-width="9"/>
        </svg>
        <div style="position:absolute;left:50%;top:58%;transform:translate(-50%,-50%)">${tile(icon(s.icon, 40, "#fff", 2.2), 80, 80, c, 40)}</div>
      </div>
      <div style="padding:18px;display:flex;flex-direction:column;gap:14px">
        ${bar(170, 15, "#334155")}
        <div style="display:flex;gap:4px">${[0, 1, 2, 3, 4].map(() => icon("Star", 18, "#F59E0B", 2.2)).join("")}</div>
        ${s.chips
          .map(
            ([i]) => `<div style="display:flex;align-items:center;gap:12px">${tile(icon(i, 18, c, 2.2), 34, 34, t, 10)}${bar(130, 10, "#CBD5E1")}</div>`,
          )
          .join("")}
      </div>
    </div>
  </div>`;

const devices = (s: Spec, c: string, t: string) => {
  const screen = (w: number, h: number, big: number) => `
    <div style="width:${w}px;height:${h}px;background:#fff;overflow:hidden;display:flex;flex-direction:column">
      <div style="height:${Math.round(h * 0.42)}px;background:${t};display:flex;align-items:center;justify-content:center">${icon(s.icon, big, c, 1.8)}</div>
      <div style="padding:${Math.round(w * 0.06)}px;display:flex;flex-direction:column;gap:${Math.round(h * 0.04)}px">
        ${bar(w * 0.6, Math.max(6, h * 0.05), "#334155")}${bar(w * 0.75, Math.max(5, h * 0.03))}${bar(w * 0.5, Math.max(5, h * 0.03))}
      </div>
    </div>`;
  return `
    <div style="position:absolute;left:30px;top:40px;border-radius:20px;background:#0F172A;padding:14px;box-shadow:0 40px 80px -30px rgba(0,0,0,.55)">
      <div style="border-radius:8px;overflow:hidden">${screen(440, 280, 84)}</div>
    </div>
    <div style="position:absolute;left:150px;top:350px;width:250px;height:40px;border-radius:0 0 18px 18px;background:#CBD5E1"></div>
    <div style="position:absolute;left:360px;top:200px;border-radius:22px;background:#1E293B;padding:10px;box-shadow:0 30px 60px -24px rgba(0,0,0,.6)">
      <div style="border-radius:12px;overflow:hidden">${screen(170, 230, 48)}</div>
    </div>
    <div style="position:absolute;left:520px;top:270px;border-radius:24px;background:#0F172A;padding:8px;box-shadow:0 30px 60px -24px rgba(0,0,0,.6)">
      <div style="border-radius:16px;overflow:hidden">${screen(96, 190, 34)}</div>
    </div>`;
};

const illustration = (s: Spec) => {
  const c = s.bg;
  const t = `${s.bg}1F`;
  const chip = ([i, label]: Chip, pos: string) => `
    <div class="chip" style="${pos}">
      ${tile(icon(i, 24, "#fff", 2.4), 46, 46, c, 23)}<span>${esc(label)}</span>
    </div>`;
  let scene: string;
  if (s.kind === "phone") scene = phone(s, c, t);
  else if (s.kind === "devices") scene = devices(s, c, t);
  else
    scene = `<div class="win" style="${s.kind === "server" ? "background:#0F172A" : ""}">${body(s, c, t)}</div>`;
  return `
    <div class="ill">
      ${scene}
      ${chip(s.chips[0], "right:-6px;top:-10px")}
      ${chip(s.chips[1], "left:-44px;bottom:74px")}
      ${chip(s.chips[2], "right:-14px;bottom:6px")}
    </div>`;
};

// --- Sayfa -----------------------------------------------------------------

const font = (file: string) => readFileSync(resolve(ROOT, "src/assets/fonts", file)).toString("base64");
const FONT_CSS = `
  @font-face{font-family:Inter;font-weight:100 900;src:url(data:font/woff2;base64,${font("inter-latin.woff2")}) format("woff2-variations");
    unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
  @font-face{font-family:Inter;font-weight:100 900;src:url(data:font/woff2;base64,${font("inter-turkce.woff2")}) format("woff2-variations");
    unicode-range:U+011E-011F,U+0130,U+015E-015F,U+20BA}`;
const LOGO = `data:image/png;base64,${readFileSync(resolve(PUB, "logo-white.png")).toString("base64")}`;

interface Stage {
  w: number;
  h: number;
  padX: number;
  padY: number;
  illScale: number;
  zoom: number;
}
/** Kapak: güvenli alan x 80..1520, y 90..990. */
const COVER: Stage = { w: 1600, h: 1080, padX: 150, padY: 140, illScale: 1, zoom: 1 };
/** OG: 1600x840 çizilip 0,75 ölçekle 1200x630 alınır. */
const OG: Stage = { w: 1600, h: 840, padX: 90, padY: 64, illScale: 0.86, zoom: 0.75 };

const markup = (p: PostLite, s: Spec, st: Stage) => {
  const [main, sub] = splitTitle(s.title ?? p.title);
  const ink = s.ink ?? "#FFFFFF";
  const len = main.length;
  const size = len <= 18 ? 84 : len <= 32 ? 70 : len <= 48 ? 60 : 52;
  const light = Boolean(s.ink);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  ${FONT_CSS}
  html{zoom:${st.zoom}}
  html,body{margin:0}
  *{box-sizing:border-box}
  .stage{position:relative;overflow:hidden;width:${st.w}px;height:${st.h}px;background:${s.bg};font-family:Inter,sans-serif;color:${ink}}
  .glow{position:absolute;border-radius:50%;pointer-events:none}
  .frame{position:absolute;inset:${st.padY}px ${st.padX}px;display:flex;flex-direction:column;justify-content:space-between}
  .top,.foot{display:flex;align-items:center;justify-content:space-between}
  .logo{height:58px;${light ? "filter:brightness(0) saturate(100%) invert(14%) sepia(40%) saturate(2700%) hue-rotate(220deg);" : ""}}
  .site{font-size:24px;font-weight:600;opacity:.85}
  .mid{display:flex;align-items:center;justify-content:space-between;gap:40px}
  .text{flex:1;min-width:0}
  .cat{display:inline-flex;align-items:center;gap:10px;font-size:20px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;
       padding:10px 18px;border-radius:999px;background:${light ? "rgba(27,42,107,.12)" : "rgba(255,255,255,.16)"}}
  h1{margin:26px 0 0;font-size:${size}px;line-height:1.06;letter-spacing:-.03em;font-weight:800;text-wrap:balance}
  .sub{margin-top:20px;font-size:28px;font-weight:600;opacity:.82}
  .foot{font-size:22px;font-weight:500;opacity:.88}
  .bars{display:flex;gap:10px}.bars i{display:block;height:12px;border-radius:2px;background:${ink}}
  .illwrap{flex:none;width:${640 * st.illScale}px;height:${560 * st.illScale}px;position:relative}
  .ill{position:absolute;left:0;top:0;width:640px;height:560px;transform:scale(${st.illScale});transform-origin:0 0}
  .win{position:absolute;left:40px;top:44px;width:540px;height:440px;border-radius:24px;background:#fff;overflow:hidden;
       box-shadow:0 50px 90px -40px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.4)}
  .dot{width:13px;height:13px;border-radius:50%;display:inline-block}
  .led{width:10px;height:10px;border-radius:50%;display:inline-block;box-shadow:0 0 10px currentColor}
  .chip{position:absolute;display:flex;align-items:center;gap:12px;padding:9px 22px 9px 9px;border-radius:999px;background:#fff;
        color:#0F172A;font-size:21px;font-weight:700;white-space:nowrap;box-shadow:0 22px 44px -18px rgba(0,0,0,.5)}
  </style></head><body>
  <div class="stage">
    <div class="glow" style="width:900px;height:900px;right:-260px;top:-380px;background:radial-gradient(closest-side,rgba(255,255,255,.22),transparent)"></div>
    <div class="glow" style="width:700px;height:700px;left:-260px;bottom:-380px;background:radial-gradient(closest-side,rgba(0,0,0,.22),transparent)"></div>
    <div class="frame">
      <div class="top"><img class="logo" src="${LOGO}"><span class="site">integralbilisim.com</span></div>
      <div class="mid">
        <div class="text">
          <span class="cat">${esc(p.category)}</span>
          <h1>${esc(main)}</h1>
          ${sub ? `<div class="sub">${esc(sub)}</div>` : ""}
        </div>
        <div class="illwrap">${illustration(s)}</div>
      </div>
      <div class="foot">
        <span>${esc(COMPANY.phoneMobile)}&nbsp;&nbsp;|&nbsp;&nbsp;${esc(COMPANY.email)}</span>
        <span class="bars"><i style="width:26px"></i><i style="width:52px"></i></span>
      </div>
    </div>
  </div></body></html>`;
};

const render = async (page: Page, html: string, st: Stage, type: "jpeg" | "png") => {
  await page.setViewportSize({ width: st.w * st.zoom, height: st.h * st.zoom });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  return page.screenshot(type === "jpeg" ? { type, quality: 88 } : { type });
};

/** Tarayıcının kendi kodlayıcısıyla WebP (cwebp/sips gerektirmez). */
const toWebp = async (page: Page, jpg: Buffer) =>
  Buffer.from(
    await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/jpeg;base64,${b64}`;
      await img.decode();
      const cv = document.createElement("canvas");
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      cv.getContext("2d")!.drawImage(img, 0, 0);
      return cv.toDataURL("image/webp", 0.8).split(",")[1];
    }, jpg.toString("base64")),
    "base64",
  );

// ---------------------------------------------------------------------------

const args = process.argv.slice(2);
const force = args.includes("--force");
const only = args.filter((a) => !a.startsWith("--"));
mkdirSync(OUT_DIR, { recursive: true });
mkdirSync(OG_DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

const manifest: Record<string, { image: string; alt: string }> = {};
let made = 0;
for (const p of posts) {
  const s = specFor(p);
  const file = `${p.slug}-kapak`;
  manifest[p.slug] = { image: `/blog/${file}.jpg`, alt: altFor(p, s) };

  const jpgPath = resolve(OUT_DIR, `${file}.jpg`);
  const wanted = only.length ? only.includes(p.slug) : force || !existsSync(jpgPath);
  if (!wanted) continue;

  const jpg = (await render(page, markup(p, s, COVER), COVER, "jpeg")) as Buffer;
  writeFileSync(jpgPath, jpg);
  writeFileSync(resolve(OUT_DIR, `${file}.webp`), await toWebp(page, jpg));
  writeFileSync(resolve(OG_DIR, `blog-${p.slug}.png`), await render(page, markup(p, s, OG), OG, "png"));
  made++;
  console.log(`  ✓ ${p.slug}`);
}
await browser.close();

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(
  MANIFEST,
  `/**
 * Blog kapakları: slug → kapak görseli ve alt metni.
 * Bu dosya üretilir: npx tsx scripts/gen-blog-covers.ts — elle düzenlemeyin.
 */
export interface BlogCover {
  image: string;
  alt: string;
}

export const BLOG_COVERS: Record<string, BlogCover> = ${JSON.stringify(sorted, null, 2)};
`,
);
console.log(`Bitti: ${made} kapak üretildi, ${posts.length} yazı kayıtlı.`);
