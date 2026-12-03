/**
 * Hizmet bölgeleri: nüfusça en büyük 20 il ve ilk 5 ilin ilçeleri.
 * Bu dosya yalnızca adları taşır (menü, sitemap, bağlantılar); sayfa metinleri
 * data/ altındaki JSON'lardadır ve sayfa açılınca yüklenir (load.ts).
 */

export const slugify = (s: string) =>
  s
    .toLocaleLowerCase("tr")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/i̇/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export type Region =
  | "Marmara"
  | "İç Anadolu"
  | "Ege"
  | "Akdeniz"
  | "Güneydoğu Anadolu"
  | "Doğu Anadolu"
  | "Karadeniz";

export interface CityMeta {
  slug: string;
  name: string;
  plate: number;
  region: Region;
  /** İlçe sayfası olan illerde ilçe adları. */
  districts?: { slug: string; name: string }[];
}

const d = (names: string) =>
  names.split(",").map((n) => ({ slug: slugify(n.trim()), name: n.trim() }));

/** Nüfus sırasıyla (TÜİK ADNKS). */
export const CITIES: CityMeta[] = [
  {
    slug: "istanbul",
    name: "İstanbul",
    plate: 34,
    region: "Marmara",
    districts: d(
      "Adalar, Arnavutköy, Ataşehir, Avcılar, Bağcılar, Bahçelievler, Bakırköy, Başakşehir, Bayrampaşa, Beşiktaş, Beykoz, Beylikdüzü, Beyoğlu, Büyükçekmece, Çatalca, Çekmeköy, Esenler, Esenyurt, Eyüpsultan, Fatih, Gaziosmanpaşa, Güngören, Kadıköy, Kağıthane, Kartal, Küçükçekmece, Maltepe, Pendik, Sancaktepe, Sarıyer, Silivri, Sultanbeyli, Sultangazi, Şile, Şişli, Tuzla, Ümraniye, Üsküdar, Zeytinburnu",
    ),
  },
  {
    slug: "ankara",
    name: "Ankara",
    plate: 6,
    region: "İç Anadolu",
    districts: d(
      "Akyurt, Altındağ, Ayaş, Bala, Beypazarı, Çamlıdere, Çankaya, Çubuk, Elmadağ, Etimesgut, Evren, Gölbaşı, Güdül, Haymana, Kahramankazan, Kalecik, Keçiören, Kızılcahamam, Mamak, Nallıhan, Polatlı, Pursaklar, Sincan, Şereflikoçhisar, Yenimahalle",
    ),
  },
  {
    slug: "izmir",
    name: "İzmir",
    plate: 35,
    region: "Ege",
    districts: d(
      "Aliağa, Balçova, Bayındır, Bayraklı, Bergama, Beydağ, Bornova, Buca, Çeşme, Çiğli, Dikili, Foça, Gaziemir, Güzelbahçe, Karabağlar, Karaburun, Karşıyaka, Kemalpaşa, Kınık, Kiraz, Konak, Menderes, Menemen, Narlıdere, Ödemiş, Seferihisar, Selçuk, Tire, Torbalı, Urla",
    ),
  },
  {
    slug: "bursa",
    name: "Bursa",
    plate: 16,
    region: "Marmara",
    districts: d(
      "Büyükorhan, Gemlik, Gürsu, Harmancık, İnegöl, İznik, Karacabey, Keles, Kestel, Mudanya, Mustafakemalpaşa, Nilüfer, Orhaneli, Orhangazi, Osmangazi, Yenişehir, Yıldırım",
    ),
  },
  {
    slug: "antalya",
    name: "Antalya",
    plate: 7,
    region: "Akdeniz",
    districts: d(
      "Akseki, Aksu, Alanya, Demre, Döşemealtı, Elmalı, Finike, Gazipaşa, Gündoğmuş, İbradı, Kaş, Kemer, Kepez, Konyaaltı, Korkuteli, Kumluca, Manavgat, Muratpaşa, Serik",
    ),
  },
  { slug: "konya", name: "Konya", plate: 42, region: "İç Anadolu" },
  { slug: "adana", name: "Adana", plate: 1, region: "Akdeniz" },
  { slug: "sanliurfa", name: "Şanlıurfa", plate: 63, region: "Güneydoğu Anadolu" },
  { slug: "gaziantep", name: "Gaziantep", plate: 27, region: "Güneydoğu Anadolu" },
  { slug: "kocaeli", name: "Kocaeli", plate: 41, region: "Marmara" },
  { slug: "mersin", name: "Mersin", plate: 33, region: "Akdeniz" },
  { slug: "diyarbakir", name: "Diyarbakır", plate: 21, region: "Güneydoğu Anadolu" },
  { slug: "hatay", name: "Hatay", plate: 31, region: "Akdeniz" },
  { slug: "manisa", name: "Manisa", plate: 45, region: "Ege" },
  { slug: "kayseri", name: "Kayseri", plate: 38, region: "İç Anadolu" },
  { slug: "samsun", name: "Samsun", plate: 55, region: "Karadeniz" },
  { slug: "balikesir", name: "Balıkesir", plate: 10, region: "Marmara" },
  { slug: "van", name: "Van", plate: 65, region: "Doğu Anadolu" },
  { slug: "aydin", name: "Aydın", plate: 9, region: "Ege" },
  { slug: "tekirdag", name: "Tekirdağ", plate: 59, region: "Marmara" },
];

export const getCity = (slug: string) => CITIES.find((c) => c.slug === slug);

export const getDistrict = (il: string, ilce: string) =>
  getCity(il)?.districts?.find((x) => x.slug === ilce);

export const BASE_PATH = "/hizmet-bolgeleri";
export const cityPath = (il: string) => `${BASE_PATH}/${il}`;
export const districtPath = (il: string, ilce: string) => `${BASE_PATH}/${il}/${ilce}`;

/** Sitemap ve llms.txt için tüm bölge sayfası yolları. */
export const locationPaths = () => [
  BASE_PATH,
  ...CITIES.flatMap((c) => [
    cityPath(c.slug),
    ...(c.districts ?? []).map((x) => districtPath(c.slug, x.slug)),
  ]),
];

/**
 * Yer adına Türkçe hâl eki (ses uyumu ve kaynaştırma harfiyle):
 * tr("Ankara", "in") → "Ankara'nın", tr("İzmir", "de") → "İzmir'de",
 * tr("Kocaeli", "in") → "Kocaeli'nin", tr("Kocaeli", "de") → "Kocaeli'de".
 */
export const tr = (name: string, ek: "in" | "de" | "den") => {
  const lower = name.toLocaleLowerCase("tr");
  const vowels = lower.match(/[aeıioöuü]/g) ?? ["e"];
  const v = vowels[vowels.length - 1];
  const last = lower[lower.length - 1];
  const endsVowel = /[aeıioöuü]/.test(last);
  const hard = /[fstkçşhp]/.test(last);
  const back = /[aıou]/.test(v);
  if (ek === "in") {
    const iv = { a: "ı", ı: "ı", o: "u", u: "u", e: "i", i: "i", ö: "ü", ü: "ü" }[v] ?? "i";
    return `${name}'${endsVowel ? "n" : ""}${iv}n`;
  }
  const d = hard ? "t" : "d";
  const vowel = back ? "a" : "e";
  return `${name}'${d}${vowel}${ek === "den" ? "n" : ""}`;
};
