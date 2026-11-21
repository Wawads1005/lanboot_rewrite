import { defineConfig } from "tsdown";
import baseConfig from "./base.ts";

const nodeConfig = defineConfig({
  ...baseConfig,
  platform: "node",
  shims: true,
});

export default nodeConfig;
