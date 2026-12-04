import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { BLOG_POSTS, type BlogPost } from "@/lib/blog";
import { BLOG_COVERS } from "@/lib/blog-covers";

interface PostRow {
  slug: string;
  title: string;
  category: string;
  accent: string;
  excerpt: string;
  image: string;
  body: BlogPost["body"];
  reading_minutes: number;
  published_at: string;
}

/**
 * Kapak ve alt metin. Yazıya özel üretilmiş kapak (scripts/gen-blog-covers.ts)
 * veritabanındaki görselin önüne geçer; otomasyonla eklenen yazılar da böylece
 * kendi kapağını alır. Panelden bilerek yüklenmiş görsel (/uploads/...) korunur.
 */
const withCover = <T extends { slug: string; title: string; image: string }>(
  p: T,
): T & { imageAlt: string } => {
  const cover = BLOG_COVERS[p.slug];
  const uploaded = p.image.startsWith("/uploads/");
  if (cover && !uploaded) return { ...p, image: cover.image, imageAlt: cover.alt };
  return { ...p, image: p.image || "/covers/3.jpeg", imageAlt: `${p.title} yazısının kapak görseli` };
};

const toPost = (r: PostRow): BlogPost => ({
  slug: r.slug,
  title: r.title,
  category: r.category,
  accent: r.accent,
  date: r.published_at,
  readingMinutes: r.reading_minutes,
  excerpt: r.excerpt,
  image: r.image,
  body: r.body ?? [],
});
const toPostWithCover = (r: PostRow) => withCover(toPost(r));

const COLUMNS = "slug,title,category,accent,excerpt,image,body,reading_minutes,published_at";
/** Liste ve ilgili yazılar için gövde gereksiz; sayfaya gömülen veri küçülür. */
const SUMMARY_COLUMNS = "slug,title,category,accent,excerpt,image,reading_minutes,published_at";

/** Kart görünümü için gereken alanlar. */
export type PostSummary = Omit<BlogPost, "body">;

const toSummary = (r: Omit<PostRow, "body">): PostSummary => ({
  slug: r.slug,
  title: r.title,
  category: r.category,
  accent: r.accent,
  date: r.published_at,
  readingMinutes: r.reading_minutes,
  excerpt: r.excerpt,
  image: r.image,
});
const toSummaryWithCover = (r: Omit<PostRow, "body">) => withCover(toSummary(r));

/**
 * Supabase istemcisi yalnızca sunucuda yüklenir. Statik içe aktarım, bu modül
 * rotalardan çağrıldığı için istemci paketinde yasaklanıyor.
 */
let warned = false;
const readClient = async () => {
  const db = (await import("@/lib/supabase.server")).supabaseRead();
  if (!db && !warned) {
    warned = true;
    console.warn(
      "[blog] Supabase yapılandırılmamış (SUPABASE_URL / SUPABASE_ANON_KEY yok); koddaki statik yazılar gösteriliyor.",
    );
  }
  return db;
};

/**
 * Yazı listesi.
 *
 * Supabase yapılandırılmamışsa ya da erişilemiyorsa koddaki statik anlık
 * görüntü kullanılır. Veritabanı erişilebilir olduğunda tek doğru kaynak odur.
 */
export const listPosts = createServerFn({ method: "GET" }).handler(
  async (): Promise<PostSummary[]> => {
    const db = await readClient();
    const fallback = () => BLOG_POSTS.map(({ body: _body, ...rest }) => withCover(rest));
    if (!db) return fallback();

    const { data, error } = await db
      .from("posts")
      .select(SUMMARY_COLUMNS)
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    // Yalnızca hata durumunda statik anlık görüntüye düşülür. Veritabanı
    // erişilebilir ve boşsa blog da boştur: panelden silinen yazı geri dirilmez.
    if (error) {
      console.error("[blog] Supabase listesi okunamadı:", error.message);
      return fallback();
    }
    return (data as Omit<PostRow, "body">[]).map(toSummaryWithCover);
  },
);

const staticPost = (slug: string) => {
  const p = BLOG_POSTS.find((x) => x.slug === slug);
  return p ? withCover(p) : null;
};

/** Tek yazı; bulunamazsa null döner (rota 404 gösterir). */
export const readPost = createServerFn({ method: "GET" })
  .validator((data: { slug: string }) => z.object({ slug: z.string().max(200) }).parse(data))
  .handler(async ({ data }): Promise<BlogPost | null> => {
    const db = await readClient();
    if (!db) return staticPost(data.slug);

    const { data: row, error } = await db
      .from("posts")
      .select(COLUMNS)
      .eq("slug", data.slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error) {
      console.error("[blog] Supabase yazısı okunamadı:", error.message);
      return staticPost(data.slug);
    }
    return row ? toPostWithCover(row as PostRow) : null;
  });
