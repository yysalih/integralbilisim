import { createFileRoute, notFound } from "@tanstack/react-router";

import { LocationPage } from "@/components/location/LocationPage";
import { BASE_PATH, cityPath, districtPath, getCity, getDistrict } from "@/lib/locations";
import { loadDistrict } from "@/lib/locations/load";
import { areaServiceSchema, breadcrumbSchema, faqSchema, jsonLd, pageHead, titleWithBrand } from "@/lib/seo";

export const Route = createFileRoute("/hizmet-bolgeleri/$il/$ilce")({
  loader: async ({ params }) => {
    const city = getCity(params.il);
    const district = getDistrict(params.il, params.ilce);
    const content = city && district && (await loadDistrict(city.slug, district.slug));
    if (!city || !district || !content) throw notFound();
    return { city, district, content };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { city, district, content } = loaderData;
    const path = districtPath(city.slug, district.slug);
    return {
      ...pageHead({ title: titleWithBrand(content.title), description: content.description, path }),
      scripts: [
        jsonLd(
          areaServiceSchema({
            path,
            name: content.title,
            description: content.description,
            area: { name: `${district.name}, ${city.name}`, type: "AdministrativeArea", containedIn: city.name },
          }),
        ),
        jsonLd(
          breadcrumbSchema([
            { name: "Ana Sayfa", path: "/" },
            { name: "Hizmet Bölgeleri", path: BASE_PATH },
            { name: city.name, path: cityPath(city.slug) },
            { name: district.name, path },
          ]),
        ),
        jsonLd(faqSchema(content.faqs.map((f) => ({ question: f.q, answer: f.a })))),
      ],
    };
  },
  component: DistrictPage,
});

function DistrictPage() {
  const { city, district, content } = Route.useLoaderData();
  return (
    <LocationPage
      city={city}
      content={content}
      district={district.name}
      crumbs={[
        { name: "Ana Sayfa", to: "/" },
        { name: "Hizmet Bölgeleri", to: BASE_PATH },
        { name: city.name, to: cityPath(city.slug) },
        { name: district.name, to: districtPath(city.slug, district.slug) },
      ]}
    />
  );
}
