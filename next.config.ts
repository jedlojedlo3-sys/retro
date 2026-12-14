import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

const config: NextConfig = {
  outputFileTracingRoot: projectRoot,
  turbopack: { root: projectRoot },
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default config;
