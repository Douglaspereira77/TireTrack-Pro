'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

// DEV MODE: Skip all Supabase calls
const DEV_MODE = true

interface CartItem {
  id: string
  brand: string
  model: string | null
  price: number
  quantity: number
  width?: number | null
  ratio?: number | null
  diameter?: number | null
}

export default function Checkout() {
  const [serviceType, setServiceType] = useState<'showroom' | 'van'>('showroom')
  const [location, setLocation] = useState('Shuwaikh')
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const storedCart = localStorage.getItem('cart')
    if (storedCart) {
      setCartItems(JSON.parse(storedCart))
    }
  }, [])

  const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  const updateQuantity = (index: number, delta: number) => {
    const newCart = cartItems.map((item, i) => {
      if (i === index) {
        const newQty = Math.max(1, item.quantity + delta)
        return { ...item, quantity: newQty }
      }
      return item
    })
    setCartItems(newCart)
    localStorage.setItem('cart', JSON.stringify(newCart))
  }

  const removeFromCart = (index: number) => {
    const newCart = cartItems.filter((_, i) => i !== index)
    setCartItems(newCart)
    localStorage.setItem('cart', JSON.stringify(newCart))
  }

  const getTireSize = (item: CartItem) => {
    if (item.width && item.ratio && item.diameter) {
      return `${item.width}/${item.ratio}R${item.diameter}`
    }
    return null
  }

  const handlePayment = async () => {
    setLoading(true)

    if (DEV_MODE) {
      const orderId = 'ORD-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      alert(`Order created!\nOrder ID: ${orderId}\nTotal: ${cartTotal} KWD\n\nIn production, you would be redirected to payment gateway.`)
      localStorage.removeItem('cart')
      router.push('/dashboard/customer')
      return
    }

    try {
      const { supabase } = await import('@/lib/supabase')
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        alert('Please log in to complete your order')
        setLoading(false)
        return
      }

      const { data: order, error } = await supabase
        .from('orders')
        .insert([{
          user_id: user.id,
          total_amount: cartTotal,
          fulfillment_type: serviceType === 'van' ? 'mobile_van' : 'showroom_visit',
          fulfillment_location: location,
          payment_status: 'pending',
        }])
        .select()
        .single()

      if (error) {
        alert('Order creation failed: ' + error.message)
        setLoading(false)
        return
      }

      alert(`Order created! Order ID: ${order.id}`)
      localStorage.removeItem('cart')
      router.push('/dashboard/customer')
    } catch {
      alert('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/products" className="text-gray-600 hover:text-gray-900">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-xl font-bold text-gray-900">Checkout</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Cart Items */}
        <div className="bg-white rounded-xl shadow-sm mb-6 overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <h2 className="font-semibold text-gray-900">Your Cart ({totalItems} items)</h2>
          </div>

          {cartItems.length === 0 ? (
            <div className="p-8 text-center">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <p className="text-gray-500 mb-4">Your cart is empty</p>
              <Link href="/products" className="text-blue-600 hover:text-blue-800 font-medium">
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="divide-y">
              {cartItems.map((item, index) => (
                <div key={`${item.id}-${index}`} className="p-4 flex gap-4">
                  {/* Tire icon */}
                  <div className="w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
                    <div className="w-10 h-10 rounded-full border-4 border-gray-600 flex items-center justify-center">
                      <div className="w-4 h-4 rounded-full bg-gray-400"></div>
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{item.brand}</h3>
                        <p className="text-sm text-gray-600">{item.model}</p>
                        {getTireSize(item) && (
                          <p className="text-sm text-blue-600">{getTireSize(item)}</p>
                        )}
                      </div>
                      <button
                        onClick={() => removeFromCart(index)}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>

                    <div className="flex justify-between items-center mt-2">
                      <div className="flex items-center border rounded-lg">
                        <button
                          onClick={() => updateQuantity(index, -1)}
                          className="px-3 py-1 hover:bg-gray-100"
                          disabled={item.quantity <= 1}
                        >
                          -
                        </button>
                        <span className="px-3 py-1 font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(index, 1)}
                          className="px-3 py-1 hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-bold text-gray-900">{item.price * item.quantity} KWD</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <>
            {/* Service Selection */}
            <div className="bg-white rounded-xl shadow-sm mb-6 overflow-hidden">
              <div className="p-4 border-b bg-gray-50">
                <h2 className="font-semibold text-gray-900">Service Method</h2>
              </div>

              <div className="p-4">
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <button
                    onClick={() => setServiceType('showroom')}
                    className={`p-4 rounded-xl border-2 text-left transition ${
                      serviceType === 'showroom'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        serviceType === 'showroom' ? 'bg-blue-600 text-white' : 'bg-gray-100'
                      }`}>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Visit Showroom</p>
                        <p className="text-xs text-gray-500">Come to our location</p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => setServiceType('van')}
                    className={`p-4 rounded-xl border-2 text-left transition ${
                      serviceType === 'van'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        serviceType === 'van' ? 'bg-blue-600 text-white' : 'bg-gray-100'
                      }`}>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Mobile Van</p>
                        <p className="text-xs text-gray-500">We come to you - FREE</p>
                      </div>
                    </div>
                  </button>
                </div>

                {serviceType === 'showroom' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Select Branch</label>
                    <select
                      className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    >
                      <option value="Shuwaikh">Shuwaikh Branch</option>
                      <option value="Ahmadi">Ahmadi Branch</option>
                      <option value="Jahra">Jahra Branch</option>
                    </select>
                  </div>
                )}

                {serviceType === 'van' && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-sm text-green-800">
                      Our mobile van will come to your location. Installation included for free!
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="p-4 border-b bg-gray-50">
                <h2 className="font-semibold text-gray-900">Order Summary</h2>
              </div>

              <div className="p-4">
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({totalItems} items)</span>
                    <span>{cartTotal} KWD</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Installation</span>
                    <span className="text-green-600">FREE</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Service Fee</span>
                    <span className="text-green-600">FREE</span>
                  </div>
                </div>

                <div className="border-t pt-4 mb-4">
                  <div className="flex justify-between text-xl font-bold text-gray-900">
                    <span>Total</span>
                    <span>{cartTotal} KWD</span>
                  </div>
                </div>

                <button
                  onClick={handlePayment}
                  disabled={loading}
                  className="w-full bg-green-600 text-white p-4 rounded-xl font-bold text-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Pay {cartTotal} KWD
                    </>
                  )}
                </button>

                <p className="text-xs text-center text-gray-500 mt-3">
                  Secure payment powered by TireTrack Pro
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

