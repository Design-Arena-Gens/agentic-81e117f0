/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push({
        'whatsapp-web.js': 'commonjs whatsapp-web.js'
      });
    }
    return config;
  },
}

module.exports = nextConfig
