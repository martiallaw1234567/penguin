import { defineConfig } from "vite";
import vinext from "vinext";
import { sites } from "./build/sites-vite-plugin.ts";

export default defineConfig({
  plugins: [vinext({ prerender: { routes: "*" } }), sites()],
});
