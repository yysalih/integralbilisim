/**
 * Hizmet bölgesi sayfalarının içerik şeması. İçerik src/lib/locations/data/
 * altındaki JSON dosyalarındadır (il başına bir dosya); her sayfanın metni
 * kendine özgüdür, şablonla şehir adı değiştirilerek üretilmez.
 * Denetim: node scripts/check-locations.mjs
 */

export interface Section {
  heading: string;
  text: string;
}

/** Sayfada öne çıkan hizmet ve o bölgede neden işe yaradığı. */
export interface ServicePick {
  /** src/lib/services.ts içindeki hizmet slug'ı. */
  slug: string;
  why: string;
}

export interface Faq {
  q: string;
  a: string;
}

interface PageContent {
  slug: string;
  name: string;
  /** Marka eki hariç sayfa başlığı (en çok 60 karakter). */
  title: string;
  /** Meta açıklama (120-158 karakter). */
  description: string;
  h1: string;
  /** Hero'daki kısa giriş. */
  lead: string;
  intro: string[];
  economy: Section;
  needs: Section[];
  services: ServicePick[];
  localSeo: Section;
  faqs: Faq[];
}

export interface DistrictContent extends PageContent {
  /** Yerel aramalarda geçen gerçek mahalle, semt ve yer adları. */
  neighborhoods: string[];
}

export interface CityContent extends PageContent {
  /** Bu ildeki müşterilerle nasıl çalıştığımız (dürüst: ofis Şişli'de). */
  workingTogether: Section;
  /** Yalnızca ilçe sayfası olan illerde: ilçe listesinin girişi. */
  districtsIntro?: string;
  districts?: DistrictContent[];
}
