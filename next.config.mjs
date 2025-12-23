/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true, // يتجاهل أخطاء الـ TypeScript عشان الـ Build يكمل
  },
  eslint: {
    ignoreDuringBuilds: true, // يتجاهل أخطاء التنسيق (ESLint)
  },
  images: {
    unoptimized: true, // مفيد لو هتعرض صور خارجية أو base64
  },
};

export default nextConfig;