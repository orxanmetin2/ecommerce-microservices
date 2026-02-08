'use client'
import { useEffect, useState } from 'react'
import axios from 'axios'

export default function Home() {
  const [products, setProducts] = useState([])
  const [authStatus, setAuthStatus] = useState(null)

  useEffect(() => {
    // Check Auth API
    axios.get(`${process.env.NEXT_PUBLIC_AUTH_API}/health`)
      .then(res => setAuthStatus(res.data.status))
      .catch(() => setAuthStatus('error'))

    // Get Products
    axios.get(`${process.env.NEXT_PUBLIC_PRODUCT_API}/api/products`)
      .then(res => setProducts(res.data))
      .catch(err => console.error(err))
  }, [])

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold">🛒 E-Commerce</h1>
            <nav className="flex gap-4">
              <a href="/login" className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition">
                Login
              </a>
              <a href="/register" className="px-4 py-2 bg-blue-700 rounded-lg hover:bg-blue-800 transition">
                Register
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-purple-50 to-blue-50 py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-5xl font-bold text-gray-800 mb-4">
            Welcome to Modern E-Commerce
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Microservices architecture with Kubernetes
          </p>
          <div className="inline-flex gap-4 text-sm">
            <span className={`px-4 py-2 rounded-full ${authStatus === 'healthy' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              Auth API: {authStatus || 'loading...'}
            </span>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="container mx-auto px-4 py-16">
        <h3 className="text-3xl font-bold text-gray-800 mb-8">Products</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {products.length === 0 ? (
            <div className="col-span-3 text-center text-gray-500 py-12">
              <p className="text-xl">No products available yet</p>
              <p className="text-sm mt-2">Products will appear here once the database is populated</p>
            </div>
          ) : (
            products.map(product => (
              <div key={product.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition">
                <div className="h-48 bg-gradient-to-br from-blue-400 to-purple-500"></div>
                <div className="p-6">
                  <h4 className="text-xl font-bold text-gray-800 mb-2">{product.name}</h4>
                  <p className="text-gray-600 mb-4">{product.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-blue-600">${product.price}</span>
                    <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p>© 2026 E-Commerce Platform - Microservices DevOps Project</p>
        </div>
      </footer>
    </div>
  )
}
