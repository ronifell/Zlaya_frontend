/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // API proxy lives in src/app/api/zlaya/[...path]/route.ts
  // (rewrites were producing relative /api/* destinations and 404s when env was empty).
};

export default nextConfig;
