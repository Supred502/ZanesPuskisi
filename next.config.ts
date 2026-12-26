import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Cloud Run's disk is the server's own memory: without this, every made-up /produkti/… address or photo
  // link leaves files there until it crashes. Pages use the size-limited memory cache; the CDN caches photos.
  experimental: { isrFlushToDisk: false },
  images: {
    // Product photos live in Firebase Storage; next/image resizes them to WebP per screen size.
    // No `search` key: Firebase links carry ?alt=media&token=…, which a URL() pattern would reject.
    remotePatterns: [{ protocol: "https", hostname: "firebasestorage.googleapis.com", pathname: "/v0/b/zanes-puskisi-web.firebasestorage.app/o/**" }],
    unoptimized: false, // Firebase App Hosting turns resizing off unless this is set explicitly
    formats: ["image/webp"], // no AVIF: too slow to encode on the one small server
  },
  // Old site links still shared around (WhatsApp, TikTok, Google) keep working.
  async redirects() {
    return [
      // The old domain and www forward to zanesmagija.lv. Not /sw.js: old visitors' browsers must still find the old-worker remover there.
      {
        source: "/:path((?!sw\\.js$).*)",
        has: [{ type: "header", key: "x-forwarded-host", value: "(?:www\\.zanesmagija|(?:www\\.)?zanespuskisi)\\.lv" }],
        destination: "https://zanesmagija.lv/:path",
        permanent: true,
      },
      { source: "/produkti", has: [{ type: "query", key: "p", value: "(?<id>[^/]+)" }], destination: "/produkti/:id", permanent: true },
      { source: "/s/:id", destination: "/produkti/:id", permanent: true },
      { source: "/share/:id", destination: "/produkti/:id", permanent: true },
      { source: "/about", destination: "/par-mani", permanent: true },
      { source: "/privacy", destination: "/privatums", permanent: true },
      { source: "/wishlist", destination: "/velmes", permanent: true },
    ];
  },
  // Basic hardening: no framing, no MIME sniffing, no full URLs leaked to other sites, HTTPS only
  async headers() {
    return [{
      source: "/sw.js", // never cache the old-worker remover, so browsers always see it
      headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
    }, {
      // Pages (no dot in the path): Google's CDN would keep handing out the old page after an admin save, and can't be told to drop it
      source: "/((?!_next/)[^.]*)",
      headers: [{ key: "Cache-Control", value: "private, no-cache" }],
    }, {
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      ],
    }];
  },
};

export default nextConfig;
