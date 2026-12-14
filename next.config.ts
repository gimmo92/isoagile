import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      // La landing resta un file statico.
      beforeFiles: [{ source: "/", destination: "/landing.html" }],
      afterFiles: [],
      fallback: [],
    };
  },
  experimental: {
    // Lo stato di un percorso include il logo aziendale (fino a ~550 KB in base64).
    serverActions: { bodySizeLimit: "3mb" },
  },
};

export default nextConfig;
