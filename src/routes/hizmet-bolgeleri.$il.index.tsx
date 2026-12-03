import { createFileRoute, notFound } from "@tanstack/react-router";

import { LocationPage } from "@/components/location/LocationPage";
import { BASE_PATH, cityPath, getCity } from "@/lib/locations";
import { loadCity } from "@/lib/locations/load";
import { areaServiceSchema, breadcrumbSchema, faqSchema, jsonLd, pageHead, titleWithBrand } from "@/lib/seo";

export const Route = createFileRoute("/hizmet-bolgeleri/$il/")({
  loader: async ({ params }) => {
    const city = getCity(params.il);
    const content = city && (await loadCity(city.slug));
    if (!city || !content) throw notFound();
    return { city, content };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { city, content } = loaderData;
    const path = cityPath(city.slug);
    return {
      ...pageHead({ title: titleWithBrand(content.title), description: content.description, path }),
      scripts: [
        jsonLd(
          areaServiceSchema({
            path,
            name: content.title,
            description: content.description,
            area: { name: city.name, type: "City" },
          }),
        ),
        jsonLd(
          breadcrumbSchema([
            { name: "Ana Sayfa", path: "/" },
            { name: "Hizmet Bölgeleri", path: BASE_PATH },
            { name: city.name, path },
          ]),
        ),
        jsonLd(faqSchema(content.faqs.map((f) => ({ question: f.q, answer: f.a })))),
      ],
    };
  },
  component: CityPage,
});

function CityPage() {
  const { city, content } = Route.useLoaderData();
  return (
    <LocationPage
      city={city}
      content={content}
      crumbs={[
        { name: "Ana Sayfa", to: "/" },
        { name: "Hizmet Bölgeleri", to: BASE_PATH },
        { name: city.name, to: cityPath(city.slug) },
      ]}
    />
  );
}
