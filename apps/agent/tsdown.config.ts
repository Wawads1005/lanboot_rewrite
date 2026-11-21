import { defineConfig } from "tsdown";
import nodeConfig from "@lanboot/tsdown/node";

const config = defineConfig({
  ...nodeConfig,
  entry: "./index.ts",
  outDir: "./build/",
  alias: {
    "@": "./",
  },
});

export default config;
