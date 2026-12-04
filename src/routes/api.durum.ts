import { createFileRoute } from "@tanstack/react-router";

/**
 * Sunucu durum sayfası: canlı sunucuda ortam değişkenlerinin uygulamaya
 * ulaşıp ulaşmadığını ve Supabase'den okuma yapılabildiğini gösterir.
 * Anahtarların kendisi asla yazılmaz; yalnızca var/yok, uzunluk ve biçim.
 */
const describeKey = (value: string | undefined) => {
  if (value === undefined) return { tanimli: false };
  const bare = value.trim().replace(/^["']|["']$/g, "");
  return {
    tanimli: value.length > 0,
    uzunluk: value.length,
    bastaSondaBosluk: value !== value.trim(),
    tirnakIcinde: /^["'].*["']$/.test(value.trim()),
    bicim: bare.startsWith("eyJ")
      ? "JWT (eski tip anahtar)"
      : bare.startsWith("sb_")
        ? "sb_ (yeni tip anahtar)"
        : bare.startsWith("http")
          ? "adres"
          : "tanınmayan",
  };
};

const hostOf = (value: string | undefined) => {
  if (!value) return null;
  try {
    return new URL(value.trim()).host;
  } catch {
    return "geçersiz adres";
  }
};

export const Route = createFileRoute("/api/durum")({
  server: {
    handlers: {
      GET: async () => {
        const env = process.env;
        const okuma: Record<string, unknown> = {};

        try {
          const { supabaseRead } = await import("@/lib/supabase.server");
          const db = supabaseRead();
          if (!db) {
            okuma.sonuc = "Supabase yapılandırılmamış: SUPABASE_URL ya da SUPABASE_ANON_KEY uygulamaya ulaşmıyor";
          } else {
            const { data, error, count } = await db
              .from("posts")
              .select("slug,published_at", { count: "exact" })
              .eq("is_published", true)
              .order("published_at", { ascending: false })
              .limit(1);
            if (error) okuma.sonuc = `hata: ${error.message}`;
            else {
              okuma.sonuc = "tamam";
              okuma.yayindakiYazi = count;
              okuma.enYeniYazi = data?.[0] ?? null;
            }
          }
        } catch (err) {
          okuma.sonuc = `istisna: ${err instanceof Error ? err.message : String(err)}`;
        }

        const body = {
          zaman: new Date().toISOString(),
          node: process.version,
          calismaSuresiSn: Math.round(process.uptime()),
          supabase: {
            adres: hostOf(env.SUPABASE_URL),
            SUPABASE_URL: describeKey(env.SUPABASE_URL),
            SUPABASE_ANON_KEY: describeKey(env.SUPABASE_ANON_KEY),
            SUPABASE_SERVICE_ROLE_KEY: describeKey(env.SUPABASE_SERVICE_ROLE_KEY),
            okuma,
          },
        };

        return new Response(JSON.stringify(body, null, 2), {
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex",
          },
        });
      },
    },
  },
});
