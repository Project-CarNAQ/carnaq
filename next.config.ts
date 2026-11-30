import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    // The privacy page moved to the blueprint's /privacy-policy; keep old links working.
    return [{ source: "/privacy", destination: "/privacy-policy", permanent: true }];
  },
};

export default nextConfig;
