import { defineConfig, passthroughImageService } from "astro/config";
import svelte from "@astrojs/svelte";
import { satteri } from "@astrojs/markdown-satteri";
import tailwindcss from "@tailwindcss/vite";
import Icons from "unplugin-icons/vite";
import satteriNoblogChildLinks from "./src/lib/satteri-noblog-child-links.js";
import satteriNoblogSummary from "./src/lib/satteri-noblog-summary.js";

// Pages project sites live under /<repo>; set BASE_PATH for those builds.
// A custom domain serves from the root and keeps the default.
const base = process.env.BASE_PATH || "/";

// https://astro.build/config
export default defineConfig({
  integrations: [svelte()],
  vite: {
    resolve: {
      alias: {
        "@icons": "~icons",
      },
    },
    plugins: [tailwindcss(), Icons({ compiler: "svelte" })],
  },
  redirects: {
    "/blog": "/",
  },
  compressHTML: true,
  site: process.env.SITE_URL || "https://blog.leodnlv.com",
  base,
  prefetch: {
    prefetchAll: true,
  },
  image: {
    service: passthroughImageService(),
  },
  markdown: {
    processor: satteri({
      features: {
        rawHtml: true,
      },
      hastPlugins: [satteriNoblogChildLinks({ base }), satteriNoblogSummary()],
    }),
    shikiConfig: {
      theme: "css-variables",
    },
  },
});
