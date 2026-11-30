const CDN_BASE = (import.meta.env.VITE_MEDIA_CDN_URL ?? "https://integralbilisim.b-cdn.net").replace(
  /\/$/,
  "",
);

/**
 * Projede (public/) duran varlıklar CDN'e yönlendirilmez. /images ve /covers
 * Bunny'den indirilip WebP olarak buraya kondu (CDN'de görsel dönüştürme kapalı).
 */
const LOCAL_PREFIXES = [
  "/app/",
  "/blog/",
  "/isler/",
  "/referanslar/",
  "/videolar/",
  "/images/",
  "/covers/",
  "/logo-",
];

const RASTER = /\.(jpe?g|png)$/i;

/** Hero vitrinindeki görsellerin telefon boyu kopyası (scripts/optimize-images.mjs). */
const SMALL_VARIANT_PREFIXES = ["/isler/"];
const SMALL_WIDTH = 800;
const FULL_WIDTH = 1600;

const normalize = (path: string) => (path.startsWith("/") ? path : `/${path}`);
const isLocal = (p: string) => LOCAL_PREFIXES.some((prefix) => p.startsWith(prefix));

/**
 * Tüm asset URL'leri buradan geçer; hiçbir src hardcode edilmez.
 * Yerel JPG/PNG yerine WebP kopyası verilir; kopyaların varlığını prebuild
 * (`optimize-images.mjs --check`) garanti eder.
 */
export const mediaUrl = (path: string) => {
  const p = normalize(path);
  if (isLocal(p)) return p.replace(RASTER, ".webp");
  return `${CDN_BASE}${p}`;
};

/** Telefon boyu kopyası olan görseller için srcset; yoksa undefined. */
export const mediaSrcSet = (path: string) => {
  const p = normalize(path);
  if (!RASTER.test(p) || !SMALL_VARIANT_PREFIXES.some((prefix) => p.startsWith(prefix))) {
    return undefined;
  }
  return `${p.replace(RASTER, `-${SMALL_WIDTH}.webp`)} ${SMALL_WIDTH}w, ${p.replace(RASTER, ".webp")} ${FULL_WIDTH}w`;
};

/** Küçük simge kopyası (160 px); yalnızca /images için üretilir. */
export const mediaThumb = (path: string) => {
  const p = normalize(path);
  return p.startsWith("/images/") && RASTER.test(p)
    ? p.replace(RASTER, "-160.webp")
    : mediaUrl(p);
};

/** Hero vitrin kartının gösterim genişliği (lg: 8/12 sütun, üst sınır konteyner). */
export const SHOWCASE_SIZES = "(min-width: 1280px) 820px, (min-width: 1024px) 60vw, 92vw";
