import { BLOG_POSTS } from "@/lib/blog";
import type { FeedPost } from "@/lib/seo-files";
import { supabaseRead } from "@/lib/supabase.server";

const TTL_MS = 5 * 60_000;
let cache: { at: number; posts: FeedPost[] } | null = null;

const fromSnapshot = (): FeedPost[] =>
  BLOG_POSTS.map((p) => ({ slug: p.slug, title: p.title, date: p.date }));

/**
 * Sitemap ve llms.txt için yayımlanmış yazılar. Panelden eklenen/silinen yazı
 * en geç birkaç dakika içinde yansır. Veritabanı yapılandırılmamışsa ya da
 * erişilemiyorsa koddaki anlık görüntüye düşülür (blog listesiyle aynı kural).
 */
export const loadFeedPosts = async (): Promise<FeedPost[]> => {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.posts;

  const db = supabaseRead();
  if (!db) return fromSnapshot();

  const { data, error } = await db
    .from("posts")
    .select("slug,title,published_at,updated_at")
    .eq("is_published", true)
    .order("published_at", { ascending: false });

  if (error) {
    console.error("[seo] Yazı listesi okunamadı:", error.message);
    return fromSnapshot();
  }

  const posts = (data as { slug: string; title: string; published_at: string; updated_at: string }[]).map(
    (r) => ({ slug: r.slug, title: r.title, date: r.published_at, updated: r.updated_at }),
  );
  cache = { at: Date.now(), posts };
  return posts;
};

/** llms-full.txt için tam metinli yazı. */
export interface FullPost {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  body: { heading?: string; text: string }[];
}

let fullCache: { at: number; posts: FullPost[] } | null = null;

/** Yayımlanmış yazıların tam metni; aynı önbellek ve aynı düşme kuralı. */
export const loadFullPosts = async (): Promise<FullPost[]> => {
  if (fullCache && Date.now() - fullCache.at < TTL_MS) return fullCache.posts;
  const snapshot = () =>
    BLOG_POSTS.map(({ slug, title, date, category, excerpt, body }) => ({
      slug,
      title,
      date,
      category,
      excerpt,
      body,
    }));

  const db = supabaseRead();
  if (!db) return snapshot();
  const { data, error } = await db
    .from("posts")
    .select("slug,title,published_at,category,excerpt,body")
    .eq("is_published", true)
    .order("published_at", { ascending: false });
  if (error) {
    console.error("[seo] Tam metin okunamadı:", error.message);
    return snapshot();
  }
  const posts = (
    data as {
      slug: string;
      title: string;
      published_at: string;
      category: string;
      excerpt: string;
      body: FullPost["body"] | null;
    }[]
  ).map((r) => ({
    slug: r.slug,
    title: r.title,
    date: r.published_at,
    category: r.category,
    excerpt: r.excerpt,
    body: r.body ?? [],
  }));
  fullCache = { at: Date.now(), posts };
  return posts;
};
