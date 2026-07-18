import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          // Prevent MIME-type sniffing
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Referrer policy
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Block framing by other origins
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Restrict sensitive browser APIs
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          // Force HTTPS for 1 year (includeSubDomains); remove preload if not submitting to HSTS preload list
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          // Content Security Policy — strict allowlist
          {
            key: "Content-Security-Policy",
            value: [
              // Default: only same-origin
              "default-src 'self'",
              // Scripts: only same-origin + Next.js inline scripts + eval in dev mode for HMR
              process.env.NODE_ENV === "development"
                ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
                : "script-src 'self' 'unsafe-inline'",
              // Styles: same-origin + Google Fonts
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              // Fonts: same-origin + Google Fonts CDN
              "font-src 'self' https://fonts.gstatic.com",
              // Images: same-origin + data URIs for inline SVGs/base64
              "img-src 'self' data:",
              // Fetch/XHR: same-origin + Groq API (server-side only, but defence-in-depth)
              "connect-src 'self' https://api.groq.com",
              // Media, objects, frames: deny all external
              "media-src 'none'",
              "object-src 'none'",
              "frame-ancestors 'self'",
              // Block all base tag overrides
              "base-uri 'self'",
              // Require same-origin for form submissions
              "form-action 'self'"
            ].join("; ")
          }
        ]
      }
    ];
  }
};

export default nextConfig;