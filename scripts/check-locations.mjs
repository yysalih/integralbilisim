/**
 * Hizmet bölgesi içeriklerini denetler: şema, uzunluklar, hizmet slug'ları ve
 * sayfalar arası metin benzerliği (aynı cümlelerin tekrarlanmaması için).
 *
 *   node scripts/check-locations.mjs                 tüm dosyalar
 *   node scripts/check-locations.mjs ankara izmir    yalnızca bu dosyalar (benzerlik yine tümüne karşı)
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const DIR = resolve(ROOT, "src/lib/locations/data");
const SERVICE_SLUGS = [
  ...readFileSync(resolve(ROOT, "src/lib/services.ts"), "utf8").matchAll(/^\s{4}slug: "([^"]+)"/gm),
].map((m) => m[1]);

const slugify = (s) =>
  s
    .toLocaleLowerCase("tr")
    .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/i̇/g, "i")
    .replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const only = process.argv.slice(2);
const files = readdirSync(DIR).filter((f) => f.endsWith(".json"));
const errors = [];
const warn = [];
const pages = []; // { id, text }

const words = (s) => s.split(/\s+/).filter(Boolean).length;
const str = (v) => typeof v === "string" && v.trim().length > 0;

const checkPage = (p, id, kind) => {
  const e = (m) => errors.push(`${id}: ${m}`);
  for (const k of ["slug", "name", "title", "description", "h1", "lead"]) if (!str(p[k])) e(`${k} eksik`);
  if (p.slug !== slugify(p.name ?? "")) e(`slug "${p.slug}" ≠ "${slugify(p.name ?? "")}"`);
  if (p.title?.length > 60) e(`title ${p.title.length} karakter (en çok 60)`);
  if (p.description && (p.description.length < 120 || p.description.length > 158))
    e(`description ${p.description.length} karakter (120-158)`);
  if (!Array.isArray(p.intro) || p.intro.length < 2 || !p.intro.every(str)) e("intro en az 2 paragraf");
  for (const k of ["economy", "localSeo", ...(kind === "city" ? ["workingTogether"] : [])])
    if (!str(p[k]?.heading) || !str(p[k]?.text)) e(`${k} {heading,text} eksik`);
  if (!Array.isArray(p.needs) || p.needs.length < 3 || !p.needs.every((n) => str(n.heading) && str(n.text)))
    e("needs en az 3 {heading,text}");
  const minS = kind === "city" ? 4 : 3;
  if (!Array.isArray(p.services) || p.services.length < minS) e(`services en az ${minS}`);
  for (const s of p.services ?? []) {
    if (!SERVICE_SLUGS.includes(s.slug)) e(`bilinmeyen hizmet slug'ı: ${s.slug}`);
    if (!str(s.why)) e(`services.${s.slug}.why eksik`);
  }
  if (new Set((p.services ?? []).map((s) => s.slug)).size !== (p.services ?? []).length) e("services tekrar ediyor");
  const minF = kind === "city" ? 4 : 3;
  if (!Array.isArray(p.faqs) || p.faqs.length < minF || !p.faqs.every((f) => str(f.q) && str(f.a)))
    e(`faqs en az ${minF} {q,a}`);
  if (kind === "district" && (!Array.isArray(p.neighborhoods) || p.neighborhoods.length < 2))
    e("neighborhoods en az 2");

  const body = [
    p.lead, ...(p.intro ?? []), p.economy?.text, ...(p.needs ?? []).map((n) => n.text),
    ...(p.services ?? []).map((s) => s.why), p.localSeo?.text, p.workingTogether?.text,
    ...(p.faqs ?? []).map((f) => `${f.q} ${f.a}`),
  ].filter(Boolean).join(" ");
  const n = words(body);
  const min = kind === "city" ? 750 : 420;
  if (n < min) e(`metin ${n} kelime (en az ${min})`);
  const banned = /\ben iyi\b|\bnumara bir\b|\b1 numara\b|garanti(?:li|siyle)? (?:ilk|birinci)|%\s?\d|\d+\s?%/i;
  if (banned.test(body)) e(`yasak ifade: ${body.match(banned)[0]}`);
  pages.push({ id, text: body, check: !only.length || only.some((o) => id.startsWith(o)) });
};

for (const f of files) {
  let data;
  try {
    data = JSON.parse(readFileSync(resolve(DIR, f), "utf8"));
  } catch (err) {
    errors.push(`${f}: JSON okunamadı: ${err.message}`);
    continue;
  }
  const city = data;
  checkPage(city, city.slug ?? f, "city");
  if (`${city.slug}.json` !== f) errors.push(`${f}: dosya adı slug ile aynı olmalı`);
  if (["istanbul", "ankara", "izmir", "bursa", "antalya"].includes(city.slug) && !str(city.districtsIntro))
    errors.push(`${f}: districtsIntro eksik`);
}

// İlçeler: son düzen data/<il>/<ilce>.json; yazım aşamasında data/ilce/<il>[-parça].json (dizi).
const seen = new Set();
const district = (d, il, where) => {
  const id = `${il}/${d.slug}`;
  if (seen.has(id)) errors.push(`${id} iki kez var`);
  seen.add(id);
  if (where && where !== `${d.slug}.json`) errors.push(`${il}/${where}: dosya adı slug ile aynı olmalı`);
  checkPage(d, id, "district");
};
const readJson = (path, label) => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (err) {
    errors.push(`${label}: JSON okunamadı: ${err.message}`);
  }
};
for (const sub of readdirSync(DIR, { withFileTypes: true }).filter((e) => e.isDirectory())) {
  const sdir = resolve(DIR, sub.name);
  for (const f of readdirSync(sdir).filter((x) => x.endsWith(".json"))) {
    const data = readJson(resolve(sdir, f), `${sub.name}/${f}`);
    if (sub.name === "ilce") {
      const il = f.replace(/\.json$/, "").split("-")[0];
      if (!Array.isArray(data)) errors.push(`ilce/${f}: dizi olmalı`);
      for (const d of data ?? []) district(d, il);
    } else if (data) district(data, sub.name, f);
  }
}

// Menüdeki (src/lib/locations/index.ts) her il ve ilçenin içeriği olmalı.
const manifest = readFileSync(resolve(ROOT, "src/lib/locations/index.ts"), "utf8");
const listed = [...manifest.matchAll(/slug: "([a-z]+)",\s*name: "[^"]+",\s*plate: \d+,\s*region: "[^"]+",?(?:\s*districts: d\(\s*"([^"]+)")?/g)];
const missing = [];
for (const [, il, names] of listed) {
  if (!files.includes(`${il}.json`)) missing.push(il);
  for (const n of names ? names.split(",") : []) {
    const id = `${il}/${slugify(n.trim())}`;
    if (!seen.has(id)) missing.push(id);
  }
}
if (listed.length !== 20) errors.push(`index.ts'te 20 il bekleniyordu, ${listed.length} bulundu`);
if (missing.length) (process.env.STRICT ? errors : warn).push(`içeriği olmayan ${missing.length} sayfa: ${missing.join(", ")}`);

// Benzerlik: 6 kelimelik dizilerin (shingle) Jaccard oranı ve ortak cümleler.
const norm = (s) =>
  s.toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
const shingles = (s, k = 6) => {
  const w = norm(s);
  const out = new Set();
  for (let i = 0; i + k <= w.length; i++) out.add(w.slice(i, i + k).join(" "));
  return out;
};
const sets = pages.map((p) => ({ ...p, sh: shingles(p.text) }));
const LIMIT = 0.08;
let worst = 0;
for (let i = 0; i < sets.length; i++) {
  for (let j = i + 1; j < sets.length; j++) {
    const a = sets[i];
    const b = sets[j];
    if (!a.check && !b.check) continue;
    let inter = 0;
    for (const x of a.sh) if (b.sh.has(x)) inter++;
    const jac = inter / (a.sh.size + b.sh.size - inter || 1);
    worst = Math.max(worst, jac);
    if (jac > LIMIT) errors.push(`benzerlik ${a.id} ↔ ${b.id}: ${(jac * 100).toFixed(1)}% (en çok ${LIMIT * 100}%)`);
  }
}
// Birden fazla sayfada aynen geçen 8+ kelimelik ifadeler
const counts = new Map();
for (const p of sets) {
  const w = norm(p.text);
  const local = new Set();
  for (let i = 0; i + 8 <= w.length; i++) local.add(w.slice(i, i + 8).join(" "));
  for (const x of local) counts.set(x, (counts.get(x) ?? []).concat(p.id));
}
const repeated = [...counts].filter(([, ids]) => ids.length >= 3);
for (const [phrase, ids] of repeated.slice(0, 40))
  warn.push(`${ids.length} sayfada aynı ifade: "${phrase}" (${ids.slice(0, 4).join(", ")}${ids.length > 4 ? "…" : ""})`);

console.log(`${files.length} dosya, ${pages.length} sayfa; en yüksek benzerlik ${(worst * 100).toFixed(1)}%`);
for (const w of warn) console.warn("uyarı:", w);
for (const e of errors) console.error("HATA:", e);
process.exit(errors.length ? 1 : 0);
