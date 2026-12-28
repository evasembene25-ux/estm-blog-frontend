import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.ESTM_NEXT_DIST_DIR ?? ".next",
  // Keep the project's concise pedagogical AGENTS.md under explicit control.
  agentRules: false,
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
