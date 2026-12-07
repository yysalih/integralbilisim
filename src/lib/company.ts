/**
 * İntegral Bilişim — gerçek şirket bilgileri.
 * Kaynak: integralbilisim.com (Ağustos 2026). Uydurma veri YOK.
 */
export const COMPANY = {
  name: "İntegral Bilişim",
  fullName: "İntegral Bilişim ve Yazılım Hizmetleri",
  logoTagline: "Bilişim ve Tasarım",
  foundedYear: 2007,
  phoneMobile: "+90 533 590 35 32",
  email: "info@integralbilisim.com",
  address: "Esentepe Mah. Şht. Mehmet Mikdat Uluünlü Sok. No: 7, 34394 Şişli / İstanbul",
  /** Harita ve yol tarifi aramasında kullanılan, Google'ın kendi biçimindeki adres. */
  mapQuery: "Esentepe, Şht. Mehmet Mikdat Uluünlü Sok. No:7, 34394 Şişli/İstanbul",
  /** Yapısal veri (schema.org PostalAddress) için adresin parçaları; address ile aynı kalmalı. */
  addressParts: {
    streetAddress: "Esentepe Mah. Şht. Mehmet Mikdat Uluünlü Sok. No: 7",
    postalCode: "34394",
    addressLocality: "Şişli",
    addressRegion: "İstanbul",
    addressCountry: "TR",
  },
  workingHours: "Pazartesi - Cuma, 09:00 - 18:00",
  whatsappNumber: "905335903532",
  social: {
    facebook: "https://www.facebook.com/integralbilisimm",
    twitter: "https://x.com/integralbilisim",
    instagram: "https://www.instagram.com/integralbilisim",
    tiktok: "https://www.tiktok.com/@integralbilisimm",
    pinterest: "https://tr.pinterest.com/integralbilisim",
  },
  mission:
    "Web tasarım, web yazılım ve hazır web sitesi hizmeti verdiğimiz kuruluşlara sunduğumuz altyapı, yazılım ve tasarımın kalitesini her geçen gün artırmak; hem kendimiz hem de müşterilerimiz için verimliliği yükselterek kurumsal gelişimi hızlandırmak.",
  vision:
    "Web yazılım, web tasarım, hazır web siteleri ve bilişim sektöründe önce ülkemizde, sonra tüm dünyada en iyi altyapı, tasarım ve yazılım hizmetlerini sunan öncü kuruluş olmak.",
} as const;

export const yearsInBusiness = () => new Date().getFullYear() - COMPANY.foundedYear;

export const whatsappLink = (message?: string) =>
  `https://wa.me/${COMPANY.whatsappNumber}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

/**
 * Aynı gruptaki şirketler. Gerçek ve karşılıklı bir ilişki: integralgeo.ai de
 * /referanslar sayfasında integralbilisim.com'a "Grup şirketi" olarak bağlanır.
 * Bağlantılara nofollow/sponsored konmaz; metin her yerde yalnızca marka adıdır.
 */
export const GROUP_COMPANIES = [
  {
    name: "Integral GEO",
    url: "https://integralgeo.ai/",
    field: "Yapay zeka görünürlüğü (GEO)",
  },
] as const;

export const INTEGRAL_GEO = GROUP_COMPANIES[0];
/** Integral GEO'daki kavram rehberi; hizmetler sayfasındaki GEO bölümünden bağlanır. */
export const GEO_GUIDE_URL = "https://integralgeo.ai/geo-nedir";

/**
 * Hizmetler sayfasındaki "Yapay zeka görünürlüğü (GEO)" bölümünün metni.
 * llms-full.txt de aynı metni kullanır; ikisi ayrışmasın diye tek yerde durur.
 */
export const GEO_SERVICE = {
  heading: "Yapay zeka görünürlüğü (GEO)",
  paragraphs: [
    "Müşterileriniz bir ürünü ya da hizmeti artık yalnızca arama motorunda aramıyor; ChatGPT ve Gemini gibi yapay zeka asistanlarına da soruyor. Bu asistanların verdiği cevapta markanızın adı geçiyor mu, işiniz doğru anlatılıyor mu, siteniz kaynak olarak gösteriliyor mu? GEO (generative engine optimization), bu üç sorunun cevabını takip edip iyileştirme çalışmasıdır.",
    "Bu hizmeti grup şirketimiz Integral GEO'nun platformuyla birlikte sunuyoruz. Platform, markanızın yapay zeka cevaplarındaki yerini düzenli olarak takip eder; biz de çıkan bulgulara göre sitenizin içeriğini, teknik yapısını ve yapısal verisini düzenliyoruz.",
  ],
} as const;
