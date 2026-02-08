/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  env: {
    NEXT_PUBLIC_AUTH_API: process.env.NEXT_PUBLIC_AUTH_API || 'http://localhost:8000',
    NEXT_PUBLIC_PRODUCT_API: process.env.NEXT_PUBLIC_PRODUCT_API || 'http://localhost:8080',
    NEXT_PUBLIC_ORDER_API: process.env.NEXT_PUBLIC_ORDER_API || 'http://localhost:8001',
  }
}

module.exports = nextConfig
