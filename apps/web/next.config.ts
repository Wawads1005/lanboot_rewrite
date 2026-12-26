import { type NextConfig } from "next";

const config: NextConfig = {
  experimental: {
    agentUpgrade: false,
  },
  agentRules: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  typedRoutes: true,
};

export default config;
