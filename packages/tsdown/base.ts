import { defineConfig } from "tsdown";

const baseConfig = defineConfig({
  clean: true,
  minify: true,
  target: "node26",
});

export default baseConfig;
