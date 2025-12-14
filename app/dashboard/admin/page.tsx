'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

// DEV MODE
const DEV_MODE = true

const DEMO_ORDERS = [
  {
    id: 'ORD-001',
    total_amount: 450,
    payment_status: 'pending',
    fulfillment_type: 'showroom_visit',
    fulfillment_location: 'Shuwaikh Branch',
    promoter_attributed_id: null,
    created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    profiles: { full_name: 'Ahmed Al-Sabah', mobile_number: '+96512345678' },
    items: [{ name: 'Michelin Pilot Sport 4S', qty: 2, price: 150 }, { name: 'Bridgestone Potenza', qty: 1, price: 150 }],
  },
  {
    id: 'ORD-002',
    total_amount: 300,
    payment_status: 'paid',
    fulfillment_type: 'mobile_van',
    fulfillment_location: 'Hawalli - Block 5',
    promoter_attributed_id: 'AHMED2024',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    profiles: { full_name: 'Fatima Hassan', mobile_number: '+96598765432' },
    items: [{ name: 'Continental ContiSportContact 5', qty: 2, price: 150 }],
  },
  {
    id: 'ORD-003',
    total_amount: 540,
    payment_status: 'paid',
    fulfillment_type: 'showroom_visit',
    fulfillment_location: 'Ahmadi Branch',
    promoter_attributed_id: null,
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    profiles: { full_name: 'Mohammed Ali', mobile_number: '+96555555555' },
    items: [{ name: 'Pirelli P Zero', qty: 3, price: 180 }],
  },
  {
    id: 'ORD-004',
    total_amount: 170,
    payment_status: 'completed',
    fulfillment_type: 'mobile_van',
    fulfillment_location: 'Salmiya - Sea Side',
    promoter_attributed_id: 'SARA2024',
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    profiles: { full_name: 'Noor Al-Din', mobile_number: '+96566666666' },
    items: [{ name: 'Michelin Primacy 4', qty: 2, price: 85 }],
  },
  {
    id: 'ORD-005',
    total_amount: 220,
    payment_status: 'completed',
    fulfillment_type: 'showroom_visit',
    fulfillment_location: 'Shuwaikh Branch',
    promoter_attributed_id: null,
    created_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    profiles: { full_name: 'Khalid Ibrahim', mobile_number: '+96577777777' },
    items: [{ name: 'Goodyear Eagle F1', qty: 2, price: 110 }],
  },
]

const DEMO_PRODUCTS = [
  { id: '1', brand: 'Michelin', model: 'Pilot Sport 4S', size: '245/40R19', price: 150, stock: 10, sold: 24 },
  { id: '2', brand: 'Bridgestone', model: 'Potenza Sport', size: '225/45R18', price: 120, stock: 15, sold: 18 },
  { id: '3', brand: 'Continental', model: 'ContiSportContact 5', size: '235/40R19', price: 140, stock: 8, sold: 12 },
  { id: '4', brand: 'Pirelli', model: 'P Zero', size: '255/35R20', price: 180, stock: 6, sold: 8 },
  { id: '5', brand: 'Goodyear', model: 'Eagle F1', size: '225/40R18', price: 110, stock: 20, sold: 15 },
  { id: '6', brand: 'Michelin', model: 'Primacy 4', size: '205/55R16', price: 85, stock: 25, sold: 32 },
  { id: '7', brand: 'Hankook', model: 'Ventus S1 Evo3', size: '245/40R19', price: 125, stock: 9, sold: 6 },
]

const DEMO_PROMOTERS = [
  { id: '1', name: 'Ahmed Al-Rashid', code: 'AHMED2024', sales: 2480, orders: 12, clients: 8, commission: 248 },
  { id: '2', name: 'Sara Al-Mutairi', code: 'SARA2024', sales: 1850, orders: 9, clients: 6, commission: 185 },
  { id: '3', name: 'Omar Hassan', code: 'OMAR2024', sales: 920, orders: 5, clients: 4, commission: 92 },
]

type Tab = 'overview' | 'orders' | 'products' | 'promoters'
type OrderFilter = 'all' | 'pending' | 'paid' | 'completed'
type FulfillmentFilter = 'all' | 'showroom' | 'van'

interface Order {
  id: string
  total_amount: number
  payment_status: string
  fulfillment_type: string
  fulfillment_location: string
  promoter_attributed_id: string | null
  created_at: string
  profiles: { full_name: string | null; mobile_number: string } | null
  items?: { name: string; qty: number; price: number }[]
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('all')
  const [fulfillmentFilter, setFulfillmentFilter] = useState<FulfillmentFilter>('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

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
      const { data, error } = await supabase
        .from('orders')
        .select(`*, profiles:user_id ( full_name, mobile_number )`)
        .order('created_at', { ascending: false })

      if (!error && data) {
        setOrders(data as Order[])
      }
    } catch {
      setOrders(DEMO_ORDERS)
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = (orderId: string, newStatus: string) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, payment_status: newStatus } : o))
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, payment_status: newStatus })
    }
  }

  // Stats
  const totalRevenue = orders.filter(o => o.payment_status !== 'pending').reduce((sum, o) => sum + o.total_amount, 0)
  const pendingOrders = orders.filter(o => o.payment_status === 'pending')
  const todayOrders = orders.filter(o => {
    const orderDate = new Date(o.created_at).toDateString()
    return orderDate === new Date().toDateString()
  })
  const vanOrders = orders.filter(o => o.fulfillment_type === 'mobile_van')

  // Filtered orders
  const filteredOrders = orders.filter(o => {
    const matchesStatus = orderFilter === 'all' || o.payment_status === orderFilter
    const matchesFulfillment = fulfillmentFilter === 'all' ||
      (fulfillmentFilter === 'van' && o.fulfillment_type === 'mobile_van') ||
      (fulfillmentFilter === 'showroom' && o.fulfillment_type === 'showroom_visit')
    return matchesStatus && matchesFulfillment
  })

  const getTimeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 60) return `${mins}m ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h ago`
    return `${Math.floor(hours / 24)}d ago`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin panel...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold">TireTrack Admin</h1>
              {pendingOrders.length > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                  {pendingOrders.length} Pending
                </span>
              )}
            </div>
            <Link href="/" className="text-gray-400 hover:text-white text-sm">
              Exit Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            {(['overview', 'orders', 'products', 'promoters'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-4 font-medium capitalize border-b-2 transition ${
                  activeTab === tab
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">{totalRevenue.toLocaleString()} KWD</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Orders</p>
                    <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Pending</p>
                    <p className="text-2xl font-bold text-gray-900">{pendingOrders.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Mobile Van</p>
                    <p className="text-2xl font-bold text-gray-900">{vanOrders.length}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Orders + Quick Actions */}
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Recent Orders */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                  <h3 className="font-semibold text-gray-900">Recent Orders</h3>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-blue-600 text-sm hover:text-blue-800"
                  >
                    View All
                  </button>
                </div>
                <div className="divide-y">
                  {orders.slice(0, 5).map((order) => (
                    <div key={order.id} className="p-4 flex items-center gap-4 hover:bg-gray-50">
                      <div className={`w-2 h-10 rounded-full ${
                        order.payment_status === 'pending' ? 'bg-orange-400' :
                        order.payment_status === 'paid' ? 'bg-blue-500' : 'bg-green-500'
                      }`}></div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{order.profiles?.full_name}</p>
                        <p className="text-sm text-gray-500">{getTimeAgo(order.created_at)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">{order.total_amount} KWD</p>
                        <p className="text-xs text-gray-500 capitalize">{order.payment_status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Stats */}
              <div className="space-y-4">
                <div className="bg-white rounded-xl shadow-sm p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Today&apos;s Activity</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Orders</span>
                      <span className="font-bold">{todayOrders.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Revenue</span>
                      <span className="font-bold">{todayOrders.reduce((s, o) => s + o.total_amount, 0)} KWD</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Top Promoters</h3>
                  <div className="space-y-3">
                    {DEMO_PROMOTERS.slice(0, 3).map((p, i) => (
                      <div key={p.id} className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          i === 0 ? 'bg-yellow-100 text-yellow-700' :
                          i === 1 ? 'bg-gray-100 text-gray-700' : 'bg-orange-100 text-orange-700'
                        }`}>{i + 1}</span>
                        <span className="flex-1 text-gray-700">{p.name}</span>
                        <span className="font-bold text-gray-900">{p.sales} KWD</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-sm p-4 text-white">
                  <h3 className="font-semibold mb-2">Low Stock Alert</h3>
                  <p className="text-sm text-blue-100 mb-3">
                    {DEMO_PRODUCTS.filter(p => p.stock < 10).length} products running low
                  </p>
                  <button
                    onClick={() => setActiveTab('products')}
                    className="text-sm bg-white/20 hover:bg-white/30 px-3 py-1 rounded"
                  >
                    View Inventory
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm flex flex-wrap gap-4">
              <div className="flex gap-2">
                {(['all', 'pending', 'paid', 'completed'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setOrderFilter(status)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition ${
                      orderFilter === status
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
              <div className="border-l pl-4 flex gap-2">
                {(['all', 'showroom', 'van'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setFulfillmentFilter(type)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      fulfillmentFilter === type
                        ? 'bg-gray-800 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {type === 'van' ? 'Mobile Van' : type === 'showroom' ? 'Showroom' : 'All Types'}
                  </button>
                ))}
              </div>
            </div>

            {/* Orders List */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="divide-y">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 hover:bg-gray-50 cursor-pointer"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-12 rounded-full ${
                        order.payment_status === 'pending' ? 'bg-orange-400' :
                        order.payment_status === 'paid' ? 'bg-blue-500' : 'bg-green-500'
                      }`}></div>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-gray-900">{order.profiles?.full_name}</span>
                          <span className="text-sm text-gray-500">{order.profiles?.mobile_number}</span>
                          {order.promoter_attributed_id && (
                            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                              Via {order.promoter_attributed_id}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>{order.fulfillment_type === 'mobile_van' ? '🚐 Mobile Van' : '🏢 Showroom'}</span>
                          <span>{order.fulfillment_location}</span>
                          <span>{getTimeAgo(order.created_at)}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xl font-bold text-gray-900">{order.total_amount} KWD</p>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium uppercase ${
                          order.payment_status === 'pending' ? 'bg-orange-100 text-orange-700' :
                          order.payment_status === 'paid' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {order.payment_status}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        {order.payment_status === 'pending' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); updateOrderStatus(order.id, 'paid'); }}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
                          >
                            Confirm
                          </button>
                        )}
                        {order.payment_status === 'paid' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); updateOrderStatus(order.id, 'completed'); }}
                            className="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium"
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {filteredOrders.length === 0 && (
                  <div className="p-8 text-center text-gray-500">
                    No orders match the current filters
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Inventory ({DEMO_PRODUCTS.length} products)</h2>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Product
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left p-4 font-semibold text-gray-600">Product</th>
                    <th className="text-left p-4 font-semibold text-gray-600">Size</th>
                    <th className="text-left p-4 font-semibold text-gray-600">Price</th>
                    <th className="text-left p-4 font-semibold text-gray-600">Stock</th>
                    <th className="text-left p-4 font-semibold text-gray-600">Sold</th>
                    <th className="text-left p-4 font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {DEMO_PRODUCTS.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="p-4">
                        <p className="font-semibold text-gray-900">{product.brand}</p>
                        <p className="text-sm text-gray-500">{product.model}</p>
                      </td>
                      <td className="p-4 text-gray-700">{product.size}</td>
                      <td className="p-4 font-bold text-gray-900">{product.price} KWD</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                          product.stock > 10 ? 'bg-green-100 text-green-700' :
                          product.stock > 5 ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {product.stock} units
                        </span>
                      </td>
                      <td className="p-4 text-gray-700">{product.sold}</td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">Edit</button>
                          <button className="text-red-600 hover:text-red-800 text-sm font-medium">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PROMOTERS TAB */}
        {activeTab === 'promoters' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Promoters ({DEMO_PROMOTERS.length})</h2>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Add Promoter
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {DEMO_PROMOTERS.map((promoter) => (
                <div key={promoter.id} className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                      {promoter.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{promoter.name}</p>
                      <p className="text-sm text-gray-500">Code: {promoter.code}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Total Sales</p>
                      <p className="text-lg font-bold text-gray-900">{promoter.sales} KWD</p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Commission</p>
                      <p className="text-lg font-bold text-blue-600">{promoter.commission} KWD</p>
                    </div>
                  </div>

                  <div className="flex justify-between text-sm text-gray-600 mb-4">
                    <span>{promoter.orders} orders</span>
                    <span>{promoter.clients} clients</span>
                  </div>

                  <div className="flex gap-2">
                    <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg text-sm font-medium">
                      View Details
                    </button>
                    <button className="flex-1 bg-green-100 hover:bg-green-200 text-green-700 py-2 rounded-lg text-sm font-medium">
                      Pay Commission
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedOrder(null)}>
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg">Order {selectedOrder.id}</h3>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-500 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <p className="text-sm text-gray-500">Customer</p>
                <p className="font-semibold">{selectedOrder.profiles?.full_name}</p>
                <p className="text-gray-600">{selectedOrder.profiles?.mobile_number}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Service Type</p>
                  <p className="font-medium">{selectedOrder.fulfillment_type === 'mobile_van' ? 'Mobile Van' : 'Showroom'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Location</p>
                  <p className="font-medium">{selectedOrder.fulfillment_location}</p>
                </div>
              </div>

              {selectedOrder.items && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Items</p>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, i) => (
                      <div key={i} className="flex justify-between bg-gray-50 p-2 rounded">
                        <span>{item.name} x{item.qty}</span>
                        <span className="font-medium">{item.price * item.qty} KWD</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t pt-4 flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Total</p>
                  <p className="text-2xl font-bold">{selectedOrder.total_amount} KWD</p>
                </div>
                <span className={`px-3 py-1 rounded-full font-medium uppercase ${
                  selectedOrder.payment_status === 'pending' ? 'bg-orange-100 text-orange-700' :
                  selectedOrder.payment_status === 'paid' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                }`}>
                  {selectedOrder.payment_status}
                </span>
              </div>

              <div className="flex gap-2">
                {selectedOrder.payment_status === 'pending' && (
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, 'paid')}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium"
                  >
                    Confirm Payment
                  </button>
                )}
                {selectedOrder.payment_status === 'paid' && (
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, 'completed')}
                    className="flex-1 bg-gray-800 hover:bg-gray-900 text-white py-3 rounded-lg font-medium"
                  >
                    Mark as Completed
                  </button>
                )}
                {selectedOrder.payment_status === 'completed' && (
                  <div className="flex-1 bg-green-50 text-green-700 py-3 rounded-lg font-medium text-center">
                    Order Completed
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

