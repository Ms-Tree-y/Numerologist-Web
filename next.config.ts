import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // App Router
  experimental: {
    // 如需 server actions 等功能
  },

  // 图片配置 (大师形象等)
  images: {
    remotePatterns: [],
    unoptimized: false,
  },

  // 环境变量 (客户端可访问的)
  env: {},
};

export default nextConfig;
