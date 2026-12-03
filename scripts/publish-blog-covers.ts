/**
 * Blog kapaklarını Bunny CDN'e yükler ve veritabanındaki yazının görselini
 * CDN'deki kapağa çevirir. Böylece otomasyonla eklenen yazının kapağı, site
 * yeniden yayına alınmadan görünür.
 *
 *   npx tsx scripts/publish-blog-covers.ts            yükler ve günceller
 *   npx tsx scripts/publish-blog-covers.ts --dry-run  yalnızca ne yapacağını yazar
 *
 * Ortam değişkenleri (GitHub Actions'ta repo secret'ı olarak tanımlanır):
 *   BUNNY_STORAGE_ZONE, BUNNY_STORAGE_KEY, BUNNY_STORAGE_HOST (isteğe bağlı)
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 * Eksikse betik uyarı verip başarıyla çıkar; iş akışı kırmızıya düşmez.
 *
 * Yollar (zone kökü = CDN kökü):
 *   kapak/<slug>-<özet>.webp  sayfadaki kapak; veritabanına "/kapak/..." yazılır.
 *                             Dosya adında içerik özeti olduğu için kapak yeniden
 *                             çizilince yeni adres oluşur, CDN önbelleği karışmaz.
 *   og/blog-<slug>.png        paylaşım kartı; site, kod paketinde kapağı olmayan
 *                             yazılar için bunu CDN'den gösterir.
 *
 * Kurallar:
 *   - Panelden elle yüklenmiş görsel (/uploads/...) hiçbir zaman değiştirilmez.
 *   - Görseli zaten bu kapağı gösteren yazıya dokunulmaz (tekrar çalıştırmak güvenli).
 *   - Veritabanında olup kapağı üretilmemiş yazılar yalnızca raporlanır.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { createClient } from "@supabase/supabase-js";

const ROOT = resolve(import.meta.dirname, "..");
const DRY = process.argv.includes("--dry-run");

const zone = process.env.BUNNY_STORAGE_ZONE;
const key = process.env.BUNNY_STORAGE_KEY;
const host = (process.env.BUNNY_STORAGE_HOST || "storage.bunnycdn.com").replace(/\/$/, "");
const storage = /^https?:\/\//.test(host) ? host : `https://${host}`;
const sbUrl = process.env.SUPABASE_URL;
const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const missing = Object.entries({
  BUNNY_STORAGE_ZONE: zone,
  BUNNY_STORAGE_KEY: key,
  SUPABASE_URL: sbUrl,
  SUPABASE_SERVICE_ROLE_KEY: sbKey,
})
  .filter(([, v]) => !v)
  .map(([k]) => k);
if (missing.length) {
  console.warn(`CDN yüklemesi atlandı; eksik değişken: ${missing.join(", ")}`);
  process.exit(0);
}

const db = createClient(sbUrl!, sbKey!, { auth: { persistSession: false } });
console.log(`hedef proje: ${new URL(sbUrl!).hostname.split(".")[0]}${DRY ? " (deneme)" : ""}`);

const upload = async (path: string, bytes: Buffer, type: string) => {
  if (DRY) return;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(`${storage}/${zone}/${path}`, {
      method: "PUT",
      headers: { AccessKey: key!, "Content-Type": type },
      body: bytes,
      signal: AbortSignal.timeout(30_000),
    }).catch((e: Error) => ({ ok: false, status: 0, text: async () => e.message }) as const);
    if (res.ok) return;
    const why = `${res.status} ${(await res.text()).slice(0, 160)}`;
    if (attempt === 3 || (res.status >= 400 && res.status < 500)) {
      throw new Error(`Bunny ${path} yüklenemedi: ${why}`);
    }
    await new Promise((r) => setTimeout(r, attempt * 2000));
  }
};

const { data: rows, error } = await db.from("posts").select("slug,image");
if (error) {
  console.error("Yazılar okunamadı:", error.message);
  process.exit(1);
}

let updated = 0;
let skipped = 0;
const noCover: string[] = [];
for (const { slug, image } of rows as { slug: string; image: string | null }[]) {
  const webp = resolve(ROOT, "public/blog", `${slug}-kapak.webp`);
  const og = resolve(ROOT, "public/og", `blog-${slug}.png`);
  if (!existsSync(webp)) {
    noCover.push(slug);
    continue;
  }
  const current = image ?? "";
  if (current.startsWith("/uploads/")) {
    console.log(`  = ${slug}: panelden yüklenmiş görsel korunuyor`);
    skipped++;
    continue;
  }
  const bytes = readFileSync(webp);
  const digest = createHash("sha256").update(bytes).digest("hex").slice(0, 10);
  const path = `kapak/${slug}-${digest}.webp`;
  if (current === `/${path}`) {
    skipped++;
    continue;
  }

  await upload(path, bytes, "image/webp");
  if (existsSync(og)) await upload(`og/blog-${slug}.png`, readFileSync(og), "image/png");

  if (!DRY) {
    // Arada panelden değiştirildiyse ezilmesin: yalnızca okunan değer hâlâ yerindeyse.
    const q = db.from("posts").update({ image: `/${path}` }).eq("slug", slug);
    const { error: e2 } = await (image === null ? q.is("image", null) : q.eq("image", current));
    if (e2) {
      console.error(`  ! ${slug}: veritabanı güncellenemedi: ${e2.message}`);
      process.exitCode = 1;
      continue;
    }
  }
  updated++;
  console.log(`  ✓ ${slug}: ${current || "(boş)"} → /${path}`);
}

if (noCover.length) {
  console.warn(`Kapağı üretilmemiş ${noCover.length} yazı: ${noCover.join(", ")}`);
  console.warn("  Yazının JSON'u content/blog-yazilari/ altında değilse kapak üretilemez.");
}
console.log(`Bitti: ${updated} yazı CDN kapağına geçti, ${skipped} yazı zaten güncel ya da korunuyor.`);
