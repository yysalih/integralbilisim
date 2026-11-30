import { createFileRoute } from "@tanstack/react-router";

import { renderLlmsFull } from "@/lib/seo-files";

/** Yapay zekâ asistanları için sitenin tam metni; blog yazıları veritabanından canlı gelir. */
export const Route = createFileRoute("/llms-full.txt")({
  server: {
    handlers: {
      GET: async () => {
        const { loadFullPosts } = await import("@/lib/seo-content.server");
        return new Response(renderLlmsFull(await loadFullPosts()), {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=600",
          },
        });
      },
    },
  },
});
