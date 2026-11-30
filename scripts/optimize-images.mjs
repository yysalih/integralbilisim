/**
 * Sitede gösterilen JPG/PNG görsellerin WebP kopyalarını üretir; site yalnızca
 * WebP'yi sunar (src/lib/media.ts → mediaUrl). Özgün dosyalar yerinde kalır.
 *
 *   node scripts/optimize-images.mjs          eksik/eskimiş WebP'leri üretir
 *   node scripts/optimize-images.mjs --check  eksik varsa derlemeyi durdurur (prebuild)
 *
 * Üretim macOS araçlarıyla yapılır (sips + cwebp: `brew install webp`); --check
 * hiçbir araç gerektirmez, sunucuda da çalışır.
 *
 * Bunny'deki /images ve /covers görselleri indirilip WebP olarak public/ altına
 * konur: CDN'de görsel dönüştürme (Optimizer) kapalı, orada 145 KB'lık JPG geliyordu.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const PUB = join(ROOT, "public");
const CDN = "https://integralbilisim.b-cdn.net";
const CHECK = process.argv.includes("--check");

/** public/ içinde taranan klasörler ve en büyük genişlik. */
const LOCAL_DIRS = ["isler", "videolar", "blog", "app"];
const MAX_WIDTH = 1600;
/** Hero vitrinindeki görseller telefonda küçük gösterilir: ek bir 800 px kopya (srcset). */
const SMALL_VARIANT_DIRS = ["isler"];
const SMALL_WIDTH = 800;
/** Logolar en fazla 40 px yükseklikte gösterilir; 3x ekran için 400 px genişlik yeter. */
const LOGOS = ["logo-dark.png", "logo-light.png", "logo-white.png"];
const LOGO_WIDTH = 400;

const RASTER = /\.(jpe?g|png)$/i;
const webpOf = (p) => p.replace(RASTER, ".webp");
const smallOf = (p) => p.replace(RASTER, `-${SMALL_WIDTH}.webp`);

/** Kaynak kodda başvurulan Bunny görselleri (ör. "/images/a.jpeg"). */
const cdnRefs = () => {
  const found = new Set();
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(name)) {
        for (const m of readFileSync(p, "utf8").matchAll(/"(\/(?:images|covers)\/[^"]+\.(?:jpe?g|png))"/g)) {
          found.add(m[1]);
        }
      }
    }
  };
  walk(join(ROOT, "src"));
  return [...found].sort();
};

const jobs = [];
for (const dir of LOCAL_DIRS) {
  const abs = join(PUB, dir);
  if (!existsSync(abs)) continue;
  for (const name of readdirSync(abs)) {
    if (!RASTER.test(name)) continue;
    const src = join(abs, name);
    jobs.push({ src, out: webpOf(src), width: MAX_WIDTH });
    if (SMALL_VARIANT_DIRS.includes(dir)) jobs.push({ src, out: smallOf(src), width: SMALL_WIDTH });
  }
}
for (const name of LOGOS) {
  const src = join(PUB, name);
  if (existsSync(src)) jobs.push({ src, out: webpOf(src), width: LOGO_WIDTH });
}
/** Hizmet görselleri teklif sihirbazında 44 px simge olarak da gösterilir. */
const THUMB_WIDTH = 160;
const thumbOf = (p) => p.replace(RASTER, `-${THUMB_WIDTH}.webp`);
for (const ref of cdnRefs()) {
  jobs.push({ remote: `${CDN}${ref}`, out: webpOf(join(PUB, ref)), width: MAX_WIDTH });
  if (ref.startsWith("/images/")) {
    jobs.push({ remote: `${CDN}${ref}`, out: thumbOf(join(PUB, ref)), width: THUMB_WIDTH });
  }
}

const stale = (job) =>
  !existsSync(job.out) || (job.src && statSync(job.src).mtimeMs > statSync(job.out).mtimeMs);

if (CHECK) {
  const missing = jobs.filter((j) => !existsSync(j.out)).map((j) => j.out.replace(ROOT + "/", ""));
  if (missing.length) {
    console.error(`WebP eksik (${missing.length}). Üretmek için: node scripts/optimize-images.mjs`);
    for (const m of missing) console.error("  - " + m);
    process.exit(1);
  }
  console.log(`Görseller tamam: ${jobs.length} WebP mevcut.`);
  process.exit(0);
}

const widthOf = (file) =>
  Number(/pixelWidth: (\d+)/.exec(execFileSync("sips", ["-g", "pixelWidth", file]).toString())?.[1] ?? 0);

let made = 0;
let before = 0;
let after = 0;
for (const job of jobs) {
  if (!stale(job)) continue;
  mkdirSync(dirname(job.out), { recursive: true });
  let src = job.src;
  if (job.remote) {
    src = join(process.env.TMPDIR ?? "/tmp", `ib-${job.remote.split("/").slice(-2).join("-")}`);
    const res = await fetch(job.remote);
    if (!res.ok) throw new Error(`${job.remote} indirilemedi: ${res.status}`);
    writeFileSync(src, Buffer.from(await res.arrayBuffer()));
  }
  const w = widthOf(src);
  const args = ["-quiet", "-q", "78", "-m", "6", "-metadata", "none"];
  if (w > job.width) args.push("-resize", String(job.width), "0");
  // Logo gibi saydam PNG'lerde kenar kalitesi için kayıpsız alfa.
  if (/\.png$/i.test(src)) args.push("-alpha_q", "100", "-exact");
  execFileSync("cwebp", [...args, src, "-o", job.out]);
  before += statSync(src).size;
  after += statSync(job.out).size;
  made++;
}
console.log(
  made
    ? `${made} WebP üretildi: ${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB`
    : "Güncel: üretilecek WebP yok.",
);
