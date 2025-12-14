'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

// DEV MODE: Skip Supabase, use demo data
const DEV_MODE = true

const DEMO_ORDERS = [
  {
    id: 'ord-001',
    total_amount: 300,
    payment_status: 'paid',
    fulfillment_type: 'showroom_visit',
    fulfillment_location: 'Shuwaikh Branch',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'ord-002',
    total_amount: 180,
    payment_status: 'completed',
    fulfillment_type: 'mobile_van',
    fulfillment_location: 'Home Delivery',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

export default function CustomerDashboard() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (DEV_MODE) {
      setOrders(DEMO_ORDERS)
      setLoading(false)
      return
    }

    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const { supabase } = await import('@/lib/supabase')
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        setOrders([])
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (!error && data) {
        setOrders(data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <h1 className="text-2xl font-bold mb-4 text-gray-900">My Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow-sm text-center">
          <p className="text-gray-600 mb-4">No orders yet.</p>
          <Link
            href="/"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold inline-block hover:bg-blue-700 transition"
          >
            Browse Tires
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-bold text-gray-900">{order.total_amount} KWD</p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    order.payment_status === 'paid'
                      ? 'bg-green-100 text-green-700'
                      : order.payment_status === 'completed'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {order.payment_status.toUpperCase()}
                </span>
              </div>
              <p className="text-sm text-gray-600">
                Service: {order.fulfillment_type === 'mobile_van' ? 'Mobile Van' : 'Showroom'}
              </p>
              <p className="text-sm text-gray-600">Location: {order.fulfillment_location}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}


