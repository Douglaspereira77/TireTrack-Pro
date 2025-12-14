'use client'
import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'

// DEV MODE: Use demo data only, skip Supabase
const DEV_MODE = true

const DEMO_PRODUCTS = [
  { id: '1', brand: 'Michelin', model: 'Pilot Sport 4S', width: 245, ratio: 40, diameter: 19, price: 150, stock_quantity: 10 },
  { id: '2', brand: 'Bridgestone', model: 'Potenza Sport', width: 225, ratio: 45, diameter: 18, price: 120, stock_quantity: 15 },
  { id: '3', brand: 'Continental', model: 'ContiSportContact 5', width: 235, ratio: 40, diameter: 19, price: 140, stock_quantity: 8 },
  { id: '4', brand: 'Pirelli', model: 'P Zero', width: 255, ratio: 35, diameter: 20, price: 180, stock_quantity: 6 },
  { id: '5', brand: 'Goodyear', model: 'Eagle F1', width: 225, ratio: 40, diameter: 18, price: 110, stock_quantity: 20 },
  { id: '6', brand: 'Michelin', model: 'Primacy 4', width: 205, ratio: 55, diameter: 16, price: 85, stock_quantity: 25 },
  { id: '7', brand: 'Bridgestone', model: 'Turanza T005', width: 215, ratio: 50, diameter: 17, price: 95, stock_quantity: 18 },
  { id: '8', brand: 'Continental', model: 'PremiumContact 6', width: 225, ratio: 45, diameter: 17, price: 115, stock_quantity: 12 },
  { id: '9', brand: 'Pirelli', model: 'Cinturato P7', width: 205, ratio: 55, diameter: 16, price: 90, stock_quantity: 22 },
  { id: '10', brand: 'Goodyear', model: 'EfficientGrip', width: 195, ratio: 65, diameter: 15, price: 75, stock_quantity: 30 },
  { id: '11', brand: 'Michelin', model: 'CrossClimate 2', width: 225, ratio: 45, diameter: 18, price: 135, stock_quantity: 14 },
  { id: '12', brand: 'Hankook', model: 'Ventus S1 Evo3', width: 245, ratio: 40, diameter: 19, price: 125, stock_quantity: 9 },
]

interface Product {
  id: string
  brand: string
  model: string | null
  width: number | null
  ratio: number | null
  diameter: number | null
  price: number
  stock_quantity: number
}

interface CartItem extends Product {
  quantity: number
}

type SortOption = 'brand-asc' | 'brand-desc' | 'price-asc' | 'price-desc'

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [cart, setCart] = useState<CartItem[]>([])

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedBrand, setSelectedBrand] = useState<string>('all')
  const [selectedDiameter, setSelectedDiameter] = useState<string>('all')
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500])
  const [sortBy, setSortBy] = useState<SortOption>('brand-asc')
  const [showFilters, setShowFilters] = useState(false)

  // Quantity state for each product
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  // Get unique brands and diameters for filters
  const brands = useMemo(() => {
    const uniqueBrands = [...new Set(products.map(p => p.brand))]
    return uniqueBrands.sort()
  }, [products])

  const diameters = useMemo(() => {
    const uniqueDiameters = [...new Set(products.map(p => p.diameter).filter(Boolean))]
    return (uniqueDiameters as number[]).sort((a, b) => a - b)
  }, [products])

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = products.filter(product => {
      // Search filter
      const searchLower = searchQuery.toLowerCase()
      const matchesSearch = !searchQuery ||
        product.brand.toLowerCase().includes(searchLower) ||
        (product.model?.toLowerCase().includes(searchLower))

      // Brand filter
      const matchesBrand = selectedBrand === 'all' || product.brand === selectedBrand

      // Diameter filter
      const matchesDiameter = selectedDiameter === 'all' ||
        product.diameter?.toString() === selectedDiameter

      // Price filter
      const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1]

      return matchesSearch && matchesBrand && matchesDiameter && matchesPrice
    })

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'brand-asc':
          return a.brand.localeCompare(b.brand)
        case 'brand-desc':
          return b.brand.localeCompare(a.brand)
        case 'price-asc':
          return a.price - b.price
        case 'price-desc':
          return b.price - a.price
        default:
          return 0
      }
    })

    return result
  }, [products, searchQuery, selectedBrand, selectedDiameter, priceRange, sortBy])

  useEffect(() => {
    // Load cart from localStorage
    const storedCart = localStorage.getItem('cart')
    if (storedCart) {
      setCart(JSON.parse(storedCart))
    }

    if (DEV_MODE) {
      setProducts(DEMO_PRODUCTS)
      setLoading(false)
      return
    }

    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const { supabase } = await import('@/lib/supabase')
      const { data, error } = await supabase.from('products').select('*').order('brand')
      if (error || !data) {
        setProducts(DEMO_PRODUCTS)
      } else {
        setProducts(data)
      }
    } catch {
      setProducts(DEMO_PRODUCTS)
    } finally {
      setLoading(false)
    }
  }

  const getQuantity = (productId: string) => quantities[productId] || 1

  const updateQuantity = (productId: string, delta: number) => {
    setQuantities(prev => ({
      ...prev,
      [productId]: Math.max(1, Math.min(10, (prev[productId] || 1) + delta))
    }))
  }

  const addToCart = (product: Product) => {
    const qty = getQuantity(product.id)
    const existingIndex = cart.findIndex(item => item.id === product.id)

    let newCart: CartItem[]
    if (existingIndex >= 0) {
      newCart = cart.map((item, idx) =>
        idx === existingIndex
          ? { ...item, quantity: item.quantity + qty }
          : item
      )
    } else {
      newCart = [...cart, { ...product, quantity: qty }]
    }

    setCart(newCart)
    localStorage.setItem('cart', JSON.stringify(newCart))

    // Reset quantity for this product
    setQuantities(prev => ({ ...prev, [product.id]: 1 }))
  }

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const getTireSize = (product: Product) => {
    if (product.width && product.ratio && product.diameter) {
      return `${product.width}/${product.ratio}R${product.diameter}`
    }
    return 'Size N/A'
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedBrand('all')
    setSelectedDiameter('all')
    setPriceRange([0, 500])
    setSortBy('brand-asc')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading products...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center mb-4">
            <Link href="/" className="text-2xl font-bold text-gray-900">TireTrack Pro</Link>
            <Link
              href="/checkout"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Cart ({cartItemCount})
            </Link>
          </div>

          {/* Search Bar */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search by brand or model..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 ${
                showFilters ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filters
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* Brand Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Brands</option>
                    {brands.map(brand => (
                      <option key={brand} value={brand}>{brand}</option>
                    ))}
                  </select>
                </div>

                {/* Diameter Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rim Size</label>
                  <select
                    value={selectedDiameter}
                    onChange={(e) => setSelectedDiameter(e.target.value)}
                    className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Sizes</option>
                    {diameters.map(d => (
                      <option key={d} value={d}>{d}&quot;</option>
                    ))}
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Price: {priceRange[1]} KWD
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="500"
                    step="10"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                    className="w-full"
                  />
                </div>

                {/* Sort */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="brand-asc">Brand A-Z</option>
                    <option value="brand-desc">Brand Z-A</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>
              </div>

              <button
                onClick={clearFilters}
                className="mt-4 text-sm text-blue-600 hover:text-blue-800"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <p className="text-gray-600 mb-4">
          Showing {filteredProducts.length} of {products.length} tires
        </p>

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition">
              {/* Tire Image Placeholder */}
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 h-40 flex items-center justify-center relative">
                <div className="w-24 h-24 rounded-full border-8 border-gray-600 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-gray-400"></div>
                </div>
                <span className="absolute top-2 left-2 bg-white/90 text-xs font-bold px-2 py-1 rounded">
                  {product.brand}
                </span>
                {product.stock_quantity <= 5 && product.stock_quantity > 0 && (
                  <span className="absolute top-2 right-2 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded">
                    Low Stock
                  </span>
                )}
              </div>

              <div className="p-4">
                <h3 className="font-bold text-lg text-gray-900">{product.brand}</h3>
                <p className="text-gray-600 text-sm mb-1">{product.model}</p>
                <p className="text-blue-600 font-semibold text-sm mb-3">{getTireSize(product)}</p>

                <div className="flex justify-between items-center mb-3">
                  <span className="text-2xl font-bold text-gray-900">{product.price} <span className="text-sm font-normal">KWD</span></span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    product.stock_quantity > 5
                      ? 'bg-green-100 text-green-700'
                      : product.stock_quantity > 0
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-red-100 text-red-700'
                  }`}>
                    {product.stock_quantity > 0 ? `${product.stock_quantity} left` : 'Out of Stock'}
                  </span>
                </div>

                {/* Quantity Selector */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-gray-600">Qty:</span>
                  <div className="flex items-center border rounded-lg">
                    <button
                      onClick={() => updateQuantity(product.id, -1)}
                      className="px-3 py-1 hover:bg-gray-100 transition"
                      disabled={getQuantity(product.id) <= 1}
                    >
                      -
                    </button>
                    <span className="px-3 py-1 font-semibold">{getQuantity(product.id)}</span>
                    <button
                      onClick={() => updateQuantity(product.id, 1)}
                      className="px-3 py-1 hover:bg-gray-100 transition"
                      disabled={getQuantity(product.id) >= product.stock_quantity}
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => addToCart(product)}
                  disabled={product.stock_quantity === 0}
                  className="w-full bg-green-600 text-white py-2.5 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-16 bg-white rounded-lg">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-gray-500 text-lg mb-2">No tires found</p>
            <p className="text-gray-400">Try adjusting your search or filters</p>
            <button
              onClick={clearFilters}
              className="mt-4 text-blue-600 hover:text-blue-800 font-medium"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

