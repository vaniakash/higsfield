import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.VERCEL ? {} : { turbopack: { root: process.cwd() } }),
  serverExternalPackages: ["sharp", "mammoth", "cloudinary"],
  images: {
    formats: ["image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  // Primary domain: higsfield.in
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.higsfield\\.in" }],
        destination: "https://higsfield.in/:path*",
        permanent: true,
      },
      {
        source: "/auth/login",
        destination: "/login",
        permanent: true,
      },
      {
        source: "/auth/signup",
        destination: "/login",
        permanent: true,
      },
      {
        source: "/auth/forgot-password",
        destination: "/login",
        permanent: true,
      },
      {
        source: "/auth/reset-password",
        destination: "/login",
        permanent: true,
      },
      {
        source: "/tools/creator/video-generator",
        destination: "/video-generation",
        permanent: true,
      },
    ];
  },
  /**
   * Rewrites — map OAuth/MCP paths that Claude constructs from the issuer URL
   * to the real Next.js route handlers.
   *
   * Claude builds token URL as {issuer}/token instead of reading token_endpoint.
   * Claude builds authorize URL as {issuer}/authorize instead of reading authorization_endpoint.
   * Both are handled by rewrites here so no self-calling proxy is needed.
   */
  async rewrites() {
    return [
      // Claude calls {issuer}/token — rewrite to our real token handler
      {
        source: "/token",
        destination: "/api/oauth/token",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:section(admin|dashboard|account|api|login|blocked|payment-failed|payment-success)/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

