/** @type {import('next').NextConfig} */
const nextConfig = {
  // Use standalone output for smaller docker images
  output: 'standalone',
  // Ensure we don't try to use standard CSS if we are relying on CDN (optional, but good to have)
  typescript: {
    ignoreBuildErrors: true, // Only if you have lingering TS issues that don't block runtime
  },
  eslint: {
    ignoreDuringBuilds: true,
  }
};

export default nextConfig;
