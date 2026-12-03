import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // GitHub Pages serves the site from /<repository name>/.
  base: "/Grants-Finder/",
  plugins: [react()],
  resolve: {
    // @core is the framework-free grant logic shared with the rest of the repository.
    alias: { "@core": fileURLToPath(new URL("../src/lib", import.meta.url)) },
    dedupe: ["zod"],
  },
  server: { fs: { allow: [".."] } },
});
