import { COMPANY, GEO_GUIDE_URL, GEO_SERVICE, GROUP_COMPANIES } from "@/lib/company";
import { CITIES, locationPaths } from "@/lib/locations";
import { FAQ_ITEMS } from "@/lib/faq";
import { SERVICES } from "@/lib/services";
import { SERVICE_CONTENT } from "@/lib/service-content";
import { SITE_URL } from "@/lib/seo";

/** Sitemap ve llms.txt'e giren yazı bilgisi. */
export interface FeedPost {
  slug: string;
  title: string;
  /** Yayın tarihi (YYYY-AA-GG). */
  date: string;
  /** Son düzenleme (ISO). Yoksa yayın tarihi kullanılır. */
  updated?: string;
}

interface Entry {
  path: string;
  lastmod?: string;
  priority: string;
  changefreq: string;
}

/**
 * Sabit sayfalar lastmod taşımaz: her derlemede "bugün" yazmak Google'a yanlış
 * değişiklik sinyali verir ve lastmod'a olan güveni düşürür.
 */
const STATIC_ENTRIES: Entry[] = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/teklif", priority: "0.9", changefreq: "monthly" },
  { path: "/araclar", priority: "0.8", changefreq: "monthly" },
  { path: "/araclar/site-analizi", priority: "0.9", changefreq: "monthly" },
  { path: "/hizmetler", priority: "0.9", changefreq: "monthly" },
  { path: "/hakkimizda", priority: "0.8", changefreq: "monthly" },
  { path: "/referanslar", priority: "0.8", changefreq: "monthly" },
  { path: "/blog", priority: "0.8", changefreq: "weekly" },
  { path: "/iletisim", priority: "0.7", changefreq: "yearly" },
  { path: "/gizlilik-politikasi", priority: "0.3", changefreq: "yearly" },
  ...SERVICES.map((s) => ({
    path: `/hizmetler/${s.slug}`,
    priority: "0.9",
    changefreq: "monthly",
  })),
  // Hizmet bölgeleri: dizin ve il sayfaları 0.7, ilçe sayfaları 0.6.
  ...locationPaths().map((path) => ({
    path,
    priority: path.split("/").length > 3 ? "0.6" : "0.7",
    changefreq: "monthly",
  })),
];

const xml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const renderSitemap = (posts: FeedPost[]): string => {
  const entries: Entry[] = [
    ...STATIC_ENTRIES,
    ...posts.map((p) => ({
      path: `/blog/${p.slug}`,
      lastmod: (p.updated ?? p.date).slice(0, 10),
      priority: "0.7",
      changefreq: "yearly",
    })),
  ];
  const urls = entries
    .map(
      (e) =>
        `  <url>\n    <loc>${xml(SITE_URL + e.path)}</loc>\n${
          e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>\n` : ""
        }    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
};

export const renderLlms = (posts: FeedPost[]): string => {
  const years = new Date().getFullYear() - COMPANY.foundedYear;
  return `# ${COMPANY.name}

> ${COMPANY.foundedYear}'den beri İstanbul'da faaliyet gösteren web tasarım, web yazılım ve dijital pazarlama ajansı. ${years} yıllık deneyim, 153 marka referansı.

## Hakkında
- Ticari unvan: ${COMPANY.fullName}
- Kuruluş: ${COMPANY.foundedYear}
- Adres: ${COMPANY.address}
- Telefon: ${COMPANY.phoneMobile}
- E-posta: ${COMPANY.email}
- Çalışma saatleri: ${COMPANY.workingHours}
- Hizmet bölgesi: Türkiye geneli (ofis yalnızca İstanbul Şişli'de; diğer illerde uzaktan çalışılır)

## Grup şirketleri
${GROUP_COMPANIES.map((g) => `- [${g.name}](${g.url}): ${g.field}`).join("\n")}

## Hizmetler
${SERVICES.map((s) => `- [${s.title}](${SITE_URL}/hizmetler/${s.slug}): ${s.short}`).join("\n")}
- [${GEO_SERVICE.heading}](${SITE_URL}/hizmetler#yapay-zeka-gorunurlugu): grup şirketi Integral GEO'nun platformuyla birlikte sunulur

## Sayfalar
- [Ana sayfa](${SITE_URL}/)
- [Teklif Sihirbazı](${SITE_URL}/teklif): birkaç soruyla kapsamı netleştirip teklif talebi oluşturma
- [Ücretsiz Site Analizi](${SITE_URL}/araclar/site-analizi): bir web sitesinin hız, teknik SEO, mobil uyum, güven ve paylaşım sinyallerini ölçüp 100 üzerinden skor veren ücretsiz araç
- [Hizmetler](${SITE_URL}/hizmetler)
- [Hakkımızda](${SITE_URL}/hakkimizda)
- [Referanslar](${SITE_URL}/referanslar): 153 markanın listesi
- [Blog](${SITE_URL}/blog)
- [İletişim](${SITE_URL}/iletisim)
- [Hizmet Bölgeleri](${SITE_URL}/hizmet-bolgeleri): ${CITIES.map((c) => c.name).join(", ")}; ilk beş ilin ilçe sayfalarıyla birlikte

## Blog yazıları
${posts.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}) — ${p.date}`).join("\n")}

## Tam içerik
- [llms-full.txt](${SITE_URL}/llms-full.txt): hizmet sayfalarının, sık sorulan soruların ve blog yazılarının tam metni

## Sık sorulan sorular
${FAQ_ITEMS.map((f) => `### ${f.question}\n${f.answer}`).join("\n\n")}
`;
};

/** llms-full.txt'in ihtiyaç duyduğu tam metinli yazı (seo-content.server.ts). */
export interface FullFeedPost {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  body: { heading?: string; text: string }[];
}

/**
 * Yapay zekâ asistanları için sitenin tam metni: her hizmetin sayfadaki içeriği,
 * SSS ve blog yazıları. Yalnızca sitede zaten yayımlanmış metin kullanılır.
 */
export const renderLlmsFull = (posts: FullFeedPost[]): string => {
  const out: string[] = [];
  out.push(`# ${COMPANY.name} — tam içerik`, "");
  out.push(
    `> ${COMPANY.fullName}. ${COMPANY.foundedYear}'den beri İstanbul'da web tasarım, web yazılım, e-ticaret, grafik tasarım ve dijital pazarlama hizmetleri. Kısa özet: ${SITE_URL}/llms.txt`,
    "",
  );
  out.push(
    "## İletişim",
    `- Adres: ${COMPANY.address}`,
    `- Telefon / WhatsApp: ${COMPANY.phoneMobile}`,
    `- E-posta: ${COMPANY.email}`,
    `- Çalışma saatleri: ${COMPANY.workingHours}`,
    `- Teklif: ${SITE_URL}/teklif`,
    "",
  );
  out.push("## Grup şirketleri", ...GROUP_COMPANIES.map((g) => `- ${g.name} (${g.url}): ${g.field}`), "");

  out.push("## Hizmetler", "");
  for (const s of SERVICES) {
    const c = SERVICE_CONTENT[s.slug];
    out.push(`### ${s.title}`, `Adres: ${SITE_URL}/hizmetler/${s.slug}`, "", s.short, "");
    if (!c) continue;
    out.push(...c.intro.flatMap((p) => [p, ""]));
    for (const sec of c.sections) {
      out.push(`#### ${sec.heading}`, "");
      out.push(...sec.body.flatMap((p) => [p, ""]));
      if (sec.list?.length) out.push(...sec.list.map((i) => `- ${i.label}: ${i.detail}`), "");
    }
    if (c.chips) out.push(`#### ${c.chips.heading}`, "", c.chips.intro, "", c.chips.items.join(", "), "");
    if (c.process?.length) {
      out.push("#### Süreç", "", ...c.process.map((st, i) => `${i + 1}. ${st.title}: ${st.detail}`), "");
    }
    if (c.faqs.length) {
      out.push("#### Sık sorulanlar", "");
      for (const f of c.faqs) out.push(`**${f.q}**`, f.a, "");
    }
  }

  out.push(
    `### ${GEO_SERVICE.heading}`,
    `Adres: ${SITE_URL}/hizmetler#yapay-zeka-gorunurlugu`,
    "",
    ...GEO_SERVICE.paragraphs.flatMap((p) => [p, ""]),
    `GEO nedir? ${GEO_GUIDE_URL}`,
    "",
  );

  out.push("## Sık sorulan sorular", "");
  for (const f of FAQ_ITEMS) out.push(`**${f.question}**`, f.answer, "");

  out.push("## Blog yazıları", "");
  for (const p of posts) {
    out.push(`### ${p.title}`, `Adres: ${SITE_URL}/blog/${p.slug} · ${p.date} · ${p.category}`, "");
    if (p.excerpt) out.push(p.excerpt, "");
    for (const b of p.body) {
      if (b.heading) out.push(`#### ${b.heading}`, "");
      out.push(b.text, "");
    }
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n");
};
