/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.CLEANCHECK_DIST_DIR || ".next",
  typedRoutes: false,
  // TypeScript and ESLint are executed explicitly before every production build.
  // Skipping the duplicate Next workers keeps constrained CI environments stable.
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    webpackBuildWorker: false
  },
  webpack(config, { dev }) {
    // Keep production minification enabled by default. This escape hatch is only
    // intended for diagnosing constrained build containers.
    if (!dev && process.env.CLEANCHECK_DISABLE_MINIFY === "true") config.optimization.minimize = false;
    return config;
  }
};

export default nextConfig;
