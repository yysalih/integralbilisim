import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, MapPin, Plus } from "lucide-react";

import { CtaSection } from "@/components/home/CtaSection";
import { COMPANY, whatsappLink } from "@/lib/company";
import { CITIES, tr, type CityMeta, type Region } from "@/lib/locations";
import type { CityContent, DistrictContent, Faq, Section } from "@/lib/locations/types";
import { getService } from "@/lib/services";
import { accentInk } from "@/lib/utils";

/** Bölgeye göre vurgu rengi: sayfalar birbirinden görsel olarak da ayrışsın. */
export const REGION_ACCENT: Record<Region, string> = {
  Marmara: "#2563EB",
  "İç Anadolu": "#D97706",
  Ege: "#0891B2",
  Akdeniz: "#EA580C",
  "Güneydoğu Anadolu": "#B45309",
  "Doğu Anadolu": "#7C3AED",
  Karadeniz: "#059669",
};

interface Crumb {
  name: string;
  to: string;
}

interface Props {
  city: CityMeta;
  content: CityContent | DistrictContent;
  /** İlçe sayfasında ilçe adı. */
  district?: string;
  crumbs: Crumb[];
}

export function LocationPage({ city, content, district, crumbs }: Props) {
  const accent = REGION_ACCENT[city.region];
  const place = district ?? city.name;
  const isCity = !district;
  const cityContent = isCity ? (content as CityContent) : undefined;
  const neighborhoods = !isCity ? (content as DistrictContent).neighborhoods : undefined;

  return (
    <>
      {/* Koyu hero */}
      <section data-track-location="location_page" className="relative overflow-hidden bg-[#0a0a12] py-20 md:py-28">
        <div
          className="absolute -left-[10%] -top-[25%] h-[65%] w-[50%] rounded-full blur-[120px]"
          style={{ backgroundColor: `${accent}40`, animation: "orb-drift-a 15s ease-in-out infinite" }}
        />
        <div
          className="absolute inset-0"
          style={{ background: `radial-gradient(circle at 85% 80%, ${accent}22, transparent 55%)` }}
        />
        {/* Plaka kodu: süs; ekran okuyucudan gizli. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 bottom-[-0.18em] select-none font-bold leading-none text-white/[0.04] md:right-6"
          style={{ fontSize: "clamp(10rem, 28vw, 22rem)", letterSpacing: "-0.06em" }}
        >
          {String(city.plate).padStart(2, "0")}
        </span>
        <div className="container relative mx-auto px-4">
          <nav aria-label="Sayfa yolu" className="mb-8">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-white/50">
              {crumbs.map((c, i) => (
                <li key={c.to} className="flex items-center gap-1.5">
                  {i > 0 && <ChevronRight className="h-3 w-3" aria-hidden="true" />}
                  {i < crumbs.length - 1 ? (
                    <Link to={c.to} className="transition-colors hover:text-white">
                      {c.name}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-white/80">
                      {c.name}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <div className="max-w-3xl">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white"
              style={{ backgroundColor: `${accent}33`, boxShadow: `inset 0 0 0 1px ${accent}66` }}
            >
              <MapPin className="h-3 w-3" aria-hidden="true" />
              {district ? `${district}, ${city.name}` : `${city.name} · ${city.region}`}
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">
              {content.h1}
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-white/65">{content.lead}</p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/teklif"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black shadow-lg transition-transform hover:scale-105"
              >
                Teklif Alın
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={whatsappLink(`Merhaba, ${place} için web sitesi / dijital hizmet hakkında bilgi almak istiyorum.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/15 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                WhatsApp'tan Sorun
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Giriş + öne çıkan hizmetler */}
      <section data-track-location="location_page" className="bg-background py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid gap-12 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <div className="space-y-5 text-lg leading-relaxed text-muted-foreground">
                {content.intro.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <TextBlock section={content.economy} className="mt-14" />
            </div>
            <aside className="lg:col-span-2">
              <div
                className="rounded-3xl border p-7 lg:sticky lg:top-28"
                style={{ borderColor: `${accent}30`, backgroundColor: `${accent}0c` }}
              >
                <h2 className="text-lg font-semibold text-foreground">{place} için öne çıkan hizmetler</h2>
                <ul className="mt-5 space-y-5">
                  {content.services.map((pick) => {
                    const s = getService(pick.slug);
                    if (!s) return null;
                    return (
                      <li key={pick.slug}>
                        <Link
                          to="/hizmetler/$slug"
                          params={{ slug: s.slug }}
                          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-foreground"
                        >
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.accent }} />
                          {s.title}
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </Link>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{pick.why}</p>
                      </li>
                    );
                  })}
                </ul>
                <Link
                  to="/hizmetler"
                  className="mt-6 inline-block text-sm font-semibold"
                  style={{ color: accentInk(accent) }}
                >
                  Tüm hizmetler →
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* İhtiyaçlar */}
      <section data-track-location="location_page" className="bg-muted/40 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="max-w-2xl text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            {place} işletmelerinin dijitalde öncelikleri
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {content.needs.map((n, i) => (
              <article key={n.heading} className="rounded-3xl border border-border bg-card p-7">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold"
                  style={{ backgroundColor: `${accent}18`, color: accentInk(accent) }}
                >
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-foreground">{n.heading}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{n.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Yerel arama + çalışma biçimi */}
      <section data-track-location="location_page" className="bg-background py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-5xl gap-14 md:grid-cols-2">
            <div>
              <TextBlock section={content.localSeo} />
              {neighborhoods && neighborhoods.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-foreground">Hizmet verdiğimiz başlıca mahalleler</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {neighborhoods.map((n) => (
                      <li
                        key={n}
                        className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground"
                      >
                        {n}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <TextBlock section={cityContent?.workingTogether ?? workingTogether(city, place)} />
          </div>
        </div>
      </section>

      {/* İlçeler */}
      {isCity && city.districts && (
        <section data-track-location="location_page" className="bg-muted/40 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl">
              <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                {city.name} ilçelerinde hizmetlerimiz
              </h2>
              {cityContent?.districtsIntro && (
                <p className="mt-4 leading-relaxed text-muted-foreground">{cityContent.districtsIntro}</p>
              )}
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {city.districts.map((x) => (
                <li key={x.slug}>
                  <Link
                    to="/hizmet-bolgeleri/$il/$ilce"
                    params={{ il: city.slug, ilce: x.slug }}
                    className="group flex items-center justify-between gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-foreground/30"
                  >
                    {x.name}
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* SSS */}
      <section data-track-location="location_page" className="bg-background py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl">
            <FaqList faqs={content.faqs} title={`${place} için sık sorulan sorular`} accent={accent} />
          </div>
        </div>
      </section>

      <Nearby city={city} district={district} accent={accent} />

      <CtaSection />
    </>
  );
}

/** İlçe sayfalarında çalışma biçimi; il sayfalarında metin içerikten gelir. */
const workingTogether = (city: CityMeta, place: string): Section =>
  city.slug === "istanbul"
    ? {
        heading: "Nasıl çalışıyoruz?",
        text: `Ofisimiz Şişli Esentepe'de. ${place} bölgesindeki işletmelerle ilk görüşmeyi dilerseniz ofisimizde yüz yüze, dilerseniz görüntülü görüşmeyle yapıyoruz. Kapsam netleşince yazılı teklif, ardından tasarım taslağı ve onay geliyor; yayın sonrası destek için telefon ve WhatsApp hattımız ${COMPANY.workingHours.toLowerCase()} açık.`,
      }
    : {
        heading: "Uzaktan, ama yakın takipte",
        text: `${tr(city.name, "de")} ofisimiz yok; ${place} bölgesindeki müşterilerimizle görüntülü görüşme, telefon ve WhatsApp üzerinden çalışıyoruz. Ofisimiz İstanbul Şişli'de. Taslakları ekran paylaşımıyla birlikte inceliyor, her aşamayı yazılı onayınızla ilerletiyoruz; yayın sonrası destek ${COMPANY.workingHours.toLowerCase()} arasında aynı hattan veriliyor.`,
      };

function TextBlock({ section, className }: { section: Section; className?: string }) {
  return (
    <div className={className}>
      <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">{section.heading}</h2>
      <p className="mt-5 leading-[1.75] text-muted-foreground">{section.text}</p>
    </div>
  );
}

function FaqList({ faqs, title, accent }: { faqs: Faq[]; title: string; accent: string }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">{title}</h2>
      <div className="mt-8 space-y-3">
        {faqs.map((f, i) => {
          const isOpen = open === i;
          return (
            <div
              key={f.q}
              className="overflow-hidden rounded-2xl border border-border bg-card transition-colors"
              style={isOpen ? { borderColor: `${accent}55` } : undefined}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left md:px-6"
              >
                <h3 className="text-base font-semibold text-foreground">{f.q}</h3>
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-300"
                  style={{
                    backgroundColor: `${accent}18`,
                    color: accentInk(accent),
                    transform: isOpen ? "rotate(45deg)" : "none",
                  }}
                >
                  <Plus className="h-4 w-4" />
                </span>
              </button>
              {/* Kapalıyken de DOM'da: arama motorları cevabı okuyabilsin. */}
              <div
                className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground md:px-6 md:text-base">
                    {f.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Komşu sayfalara iç bağlantı: ilçede aynı ilin diğer ilçeleri, ilde diğer iller. */
function Nearby({ city, district, accent }: { city: CityMeta; district?: string; accent: string }) {
  const links: { name: string; to: string; params: Record<string, string> }[] = district
    ? [
        { name: `${city.name} geneli`, to: "/hizmet-bolgeleri/$il", params: { il: city.slug } },
        ...(city.districts ?? [])
          .filter((x) => x.name !== district)
          .map((x) => ({
            name: x.name,
            to: "/hizmet-bolgeleri/$il/$ilce",
            params: { il: city.slug, ilce: x.slug },
          })),
      ]
    : CITIES.filter((c) => c.slug !== city.slug).map((c) => ({
        name: c.name,
        to: "/hizmet-bolgeleri/$il",
        params: { il: c.slug },
      }));

  return (
    <section data-track-location="location_page" className="bg-[#0a0a12] py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
            {district ? `${tr(city.name, "in")} diğer ilçeleri` : "Hizmet verdiğimiz diğer iller"}
          </h2>
          <Link
            to="/hizmet-bolgeleri"
            className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            Tüm Bölgeler
          </Link>
        </div>
        <ul className="flex flex-wrap gap-2">
          {links.map((l) => (
            <li key={l.name}>
              <Link
                to={l.to}
                params={l.params}
                className="inline-block rounded-full px-4 py-2 text-sm text-white/75 ring-1 ring-white/10 transition-colors hover:text-white"
                style={{ backgroundColor: `${accent}14` }}
              >
                {l.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
