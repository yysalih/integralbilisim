import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, MapPin } from "lucide-react";

import { CtaSection } from "@/components/home/CtaSection";
import { REGION_ACCENT } from "@/components/location/LocationPage";
import { COMPANY } from "@/lib/company";
import { BASE_PATH, CITIES, type Region } from "@/lib/locations";
import { breadcrumbSchema, jsonLd, pageHead, absoluteUrl } from "@/lib/seo";

const DESCRIPTION =
  "İstanbul, Ankara, İzmir, Bursa, Antalya ve 15 ilde daha web tasarım, e-ticaret ve dijital pazarlama. Şehrinizi seçin, yerel ihtiyaçlara göre hazırlanmış sayfayı inceleyin.";

export const Route = createFileRoute("/hizmet-bolgeleri/")({
  head: () => ({
    ...pageHead({
      title: "Hizmet Bölgeleri: 20 İlde Web Tasarım | İntegral Bilişim",
      description: DESCRIPTION,
      path: BASE_PATH,
    }),
    scripts: [
      jsonLd(
        breadcrumbSchema([
          { name: "Ana Sayfa", path: "/" },
          { name: "Hizmet Bölgeleri", path: BASE_PATH },
        ]),
      ),
      jsonLd({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Hizmet bölgeleri",
        itemListElement: CITIES.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.name,
          url: absoluteUrl(`${BASE_PATH}/${c.slug}`),
        })),
      }),
    ],
  }),
  component: RegionsIndexPage,
});

const REGIONS = Object.keys(REGION_ACCENT) as Region[];

function RegionsIndexPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-[#0a0a12] py-20 md:py-28">
        <div
          className="absolute -left-[10%] -top-[25%] h-[65%] w-[50%] rounded-full blur-[120px]"
          style={{ backgroundColor: "#2563EB40", animation: "orb-drift-a 15s ease-in-out infinite" }}
        />
        <div className="container relative mx-auto px-4">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              Hizmet Bölgeleri
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">
              Türkiye'nin 20 büyük ilinde web tasarım ve dijital pazarlama
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-white/65">
              Ofisimiz İstanbul Şişli'de; diğer illerdeki işletmelerle görüntülü görüşme, telefon ve
              WhatsApp üzerinden çalışıyoruz. Her il ve ilçe sayfası, o bölgenin iş dünyasına ve
              müşterilerin orada nasıl arama yaptığına göre ayrı hazırlandı.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-background py-16 md:py-24">
        <div className="container mx-auto space-y-14 px-4">
          {REGIONS.map((region) => {
            const cities = CITIES.filter((c) => c.region === region);
            if (!cities.length) return null;
            const accent = REGION_ACCENT[region];
            return (
              <div key={region}>
                <h2 className="flex items-center gap-3 text-xl font-bold tracking-tight text-foreground md:text-2xl">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
                  {region} Bölgesi
                </h2>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {cities.map((c) => (
                    <li key={c.slug}>
                      <Link
                        to="/hizmet-bolgeleri/$il"
                        params={{ il: c.slug }}
                        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-6 right-2 text-8xl font-bold leading-none"
                          style={{ color: `${accent}14` }}
                        >
                          {String(c.plate).padStart(2, "0")}
                        </span>
                        <span className="text-lg font-semibold text-foreground">{c.name}</span>
                        <span className="mt-1 text-sm text-muted-foreground">
                          {c.districts ? `${c.districts.length} ilçe sayfası` : "İl geneli"}
                        </span>
                        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground/70 group-hover:text-foreground">
                          İncele
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Listede olmayan bir ildeyseniz de çalışma biçimimiz aynı: {COMPANY.foundedYear}'den beri
            Türkiye'nin her yerinden işletmelerle uzaktan proje yürütüyoruz.
          </p>
        </div>
      </section>

      <CtaSection />
    </>
  );
}
