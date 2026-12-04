import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // 将体积大的第三方依赖拆成独立 vendor chunk，避免单 chunk 超过 500 kB；
        // 应用自身代码留在主 chunk。
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "react-vendor";
            if (/node_modules\/(radix-ui|@radix-ui)\//.test(id)) return "radix-vendor";
            if (/node_modules\/(motion|framer-motion|motion-dom|motion-utils)\//.test(id)) return "motion-vendor";
          }
        },
      },
    },
  },
});
