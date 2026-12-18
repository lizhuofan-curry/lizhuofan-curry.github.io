import createMDX from "@next/mdx";

/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  outputFileTracingExcludes: { "/*": ["./.zhuo-local/**/*", "./.env*"] },
  devIndicators: false,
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
