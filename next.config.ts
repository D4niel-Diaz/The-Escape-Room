import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

// `next dev` and `next build` write into separate folders. When they shared `.next`,
// running a build while the dev server was up (or the reverse) overwrote the dev
// server's CSS chunk, so the page showed as unstyled HTML.
export default function nextConfig(phase: string): NextConfig {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  };
}
