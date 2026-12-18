import createMDX from "@next/mdx";

/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  outputFileTracingExcludes: { "/*": ["./.zhuo-local/**/*", "./.env*"] },
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/admin",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'none'; form-action 'self'; base-uri 'self'",
          },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
  async redirects() {
    return [{ source: "/about", destination: "/", permanent: true }];
  },
  pageExtensions: ["js", "jsx", "md", "mdx"],
  images: {
    unoptimized: true,
  },
};

const withMDX = createMDX({
  options: {
    rehypePlugins: ["rehype-highlight"],
  },
});

export default withMDX(nextConfig);
