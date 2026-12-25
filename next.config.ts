import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Blogger serves the article media from its own image CDN. Keeping those
    // URLs direct avoids a Vercel transformation/cache-write for every
    // responsive Next Image variant (and applies consistently to local UI
    // images as well). Layout, intrinsic sizing, alt text, lazy loading, and
    // priority hints supplied by <Image> are preserved.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.googleusercontent.com" },
      { protocol: "https", hostname: "googleusercontent.com" },
      { protocol: "https", hostname: "*.blogspot.com" },
      { protocol: "https", hostname: "*.bp.blogspot.com" },
    ],
  },
};
export default nextConfig;
