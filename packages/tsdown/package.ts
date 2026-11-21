import { defineConfig } from "tsdown";
import baseConfig from "./base.ts";

const packageConfig = defineConfig({
  ...baseConfig,
  platform: "neutral",
  dts: true,
  format: ["cjs", "esm"],
});

export default packageConfig;
