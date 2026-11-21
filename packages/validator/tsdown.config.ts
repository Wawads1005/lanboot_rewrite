import { defineConfig } from "tsdown";
import packageConfig from "@lanboot/tsdown/package";

const config = defineConfig({
  ...packageConfig,
  entry: "./index.ts",
  outDir: "./build/",
  alias: {
    "@": "./",
  },
});

export default config;
