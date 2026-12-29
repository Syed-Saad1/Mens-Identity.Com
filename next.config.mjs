import { getDevelopmentOrigins } from "./src/config/development-origins.mjs";

const developmentOrigins = getDevelopmentOrigins(
  process.env.DEV_ALLOWED_ORIGINS,
  process.env.NODE_ENV,
);

const nextConfig = {
  allowedDevOrigins: developmentOrigins.map((origin) => new URL(origin).hostname),
  experimental: {
    agentFeedback: true,
  },
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
