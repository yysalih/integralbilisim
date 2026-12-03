import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

export default defineConfig({
  server: { port: 3000 },
  build: {
    // Rolldown sunucu girişini paylaşılan parçanın içine koyabiliyor; parçalar
    // birbirini döngüsel içe aktarınca modüller yanlış sırada çalışıp
    // (ör. COMPANY henüz tanımsızken Footer) her sayfa 500 veriyordu.
    // Bu ayar modüllerin kaynak koddaki sırayla çalışmasını garanti eder.
    rolldownOptions: { output: { strictExecutionOrder: true } },
  },
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
    // Kendi sunucumuzda Node ile çalışan çıktı (.output/server/index.mjs).
    nitro({ preset: process.env.NITRO_PRESET ?? "node-server" }),
  ],
});
