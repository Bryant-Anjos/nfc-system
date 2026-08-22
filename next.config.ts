import type { NextConfig } from "next";

const DISALLOW_ROBOTS = "noindex, nofollow, noarchive";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/p/:path*",
        headers: [{ key: "X-Robots-Tag", value: DISALLOW_ROBOTS }],
      },
      {
        source: "/manage/:path*",
        headers: [{ key: "X-Robots-Tag", value: DISALLOW_ROBOTS }],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: DISALLOW_ROBOTS }],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "X-Robots-Tag", value: DISALLOW_ROBOTS }],
      },
    ];
  },
};

export default nextConfig;
