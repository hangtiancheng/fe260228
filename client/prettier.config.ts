import type { Config } from "prettier";

export default {
  tailwindStylesheet: "./src/index.css",
  plugins: ["prettier-plugin-tailwindcss"],
} satisfies Config;
