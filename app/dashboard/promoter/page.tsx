'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

// DEV MODE: Skip Supabase, use demo data
const DEV_MODE = true

const PROMOTER_CODE = 'AHMED2024'
const PROMOTER_NAME = 'Ahmed Al-Rashid'

const DEMO_ORDERS = [
  {
    id: 'ord-p01',
    total_amount: 450,
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    payment_status: 'paid',
    profiles: { full_name: 'Khalid Al-Sabah', mobile_number: '+96511111111' },
    items: 3,
  },
  {
    id: 'ord-p02',
    total_amount: 300,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    payment_status: 'paid',
    profiles: { full_name: 'Mohammed Hassan', mobile_number: '+96522222222' },
    items: 2,
  },
  {
    id: 'ord-p03',
    total_amount: 180,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    payment_status: 'paid',
    profiles: { full_name: 'Fatima Al-Ahmad', mobile_number: '+96533333333' },
    items: 2,
  },
  {
    id: 'ord-p04',
    total_amount: 600,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    payment_status: 'paid',
    profiles: { full_name: 'Sara Al-Mutairi', mobile_number: '+96544444444' },
    items: 4,
  },
  {
    id: 'ord-p05',
    total_amount: 150,
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    payment_status: 'pending',
    profiles: { full_name: 'Omar Khaled', mobile_number: '+96555555555' },
    items: 1,
  },
  {
    id: 'ord-p06',
    total_amount: 280,
    created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    payment_status: 'paid',
    profiles: { full_name: 'Noor Al-Din', mobile_number: '+96566666666' },
    items: 2,
  },
  {
    id: 'ord-p07',
    total_amount: 520,
    created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    payment_status: 'paid',
    profiles: { full_name: 'Yusuf Ibrahim', mobile_number: '+96577777777' },
    items: 4,
  },
]

interface Order {
  id: string
  total_amount: number
  created_at: string
  payment_status: string
  items?: number
  profiles: {
    full_name: string | null
    mobile_number: string
  }
}

type Period = 'week' | 'month' | 'all'
type Tab = 'overview' | 'clients' | 'referral'

export default function PromoterDashboard() {
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<Order[]>([])
  const [period, setPeriod] = useState<Period>('month')
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [copied, setCopied] = useState(false)

  const referralLink = `https://tiretrack.pro/r/${PROMOTER_CODE}`

  useEffect(() => {
    if (DEV_MODE) {
      setOrders(DEMO_ORDERS)
      setLoading(false)
      return
    }
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const { supabase } = await import('@/lib/supabase')
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('orders')
        .select(`id, total_amount, created_at, payment_status, profiles:user_id ( full_name, mobile_number )`)
        .eq('promoter_attributed_id', user.id)
        .order('created_at', { ascending: false })

      if (!error && data) {
        setOrders(data.map(o => ({
          ...o,
          profiles: Array.isArray(o.profiles) ? o.profiles[0] : o.profiles
        })) as Order[])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Filter orders by period
  const getFilteredOrders = () => {
    const now = new Date()
    return orders.filter(order => {
      const orderDate = new Date(order.created_at)
      if (period === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        return orderDate >= weekAgo
      } else if (period === 'month') {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        return orderDate >= monthAgo
      }
      return true
    })
  }

  const filteredOrders = getFilteredOrders()
  const paidOrders = filteredOrders.filter(o => o.payment_status === 'paid')
  const totalSales = paidOrders.reduce((sum, o) => sum + o.total_amount, 0)
  const commissionRate = 0.10
  const commission = totalSales * commissionRate
  const clientCount = new Set(filteredOrders.map(o => o.profiles.mobile_number)).size
  const pendingOrders = filteredOrders.filter(o => o.payment_status === 'pending')

  // Weekly performance data for chart
  const getWeeklyData = () => {
    const weeks = []
    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date(Date.now() - (i + 1) * 7 * 24 * 60 * 60 * 1000)
      const weekEnd = new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000)
      const weekOrders = orders.filter(o => {
        const d = new Date(o.created_at)
        return d >= weekStart && d < weekEnd && o.payment_status === 'paid'
      })
      weeks.push({
        label: `W${4 - i}`,
        sales: weekOrders.reduce((sum, o) => sum + o.total_amount, 0),
        orders: weekOrders.length
      })
    }
    return weeks
  }

  const weeklyData = getWeeklyData()
  const maxSales = Math.max(...weeklyData.map(w => w.sales), 1)

  const copyReferralLink = () => {
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-blue-200 text-sm">Welcome back,</p>
              <h1 className="text-2xl font-bold">{PROMOTER_NAME}</h1>
            </div>
            <Link href="/" className="bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg text-sm">
              Home
            </Link>
          </div>

          {/* Period Selector */}
          <div className="flex gap-2 bg-white/10 p-1 rounded-lg w-fit">
            {(['week', 'month', 'all'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
                  period === p ? 'bg-white text-blue-600' : 'text-white hover:bg-white/10'
                }`}
              >
                {p === 'week' ? 'This Week' : p === 'month' ? 'This Month' : 'All Time'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="max-w-4xl mx-auto px-4 -mt-4">
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Total Sales</p>
                <p className="text-xl font-bold text-gray-900">{totalSales.toLocaleString()} KWD</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-4 rounded-xl shadow-sm text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-blue-200 uppercase">Commission (10%)</p>
                <p className="text-xl font-bold">{commission.toLocaleString()} KWD</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Clients</p>
                <p className="text-xl font-bold text-gray-900">{clientCount}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Orders</p>
                <p className="text-xl font-bold text-gray-900">{paidOrders.length}</p>
                {pendingOrders.length > 0 && (
                  <p className="text-xs text-orange-600">{pendingOrders.length} pending</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4 border-b">
          {(['overview', 'clients', 'referral'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium capitalize border-b-2 -mb-px transition ${
                activeTab === tab
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Performance Chart */}
            <div className="bg-white p-4 rounded-xl shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4">Weekly Performance</h3>
              <div className="flex items-end gap-3 h-32">
                {weeklyData.map((week, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center">
                    <div className="w-full bg-gray-100 rounded-t-lg relative" style={{ height: '100px' }}>
                      <div
                        className="absolute bottom-0 w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all"
                        style={{ height: `${(week.sales / maxSales) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">{week.label}</p>
                    <p className="text-xs font-semibold text-gray-700">{week.sales} KWD</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="p-4 border-b bg-gray-50">
                <h3 className="font-semibold text-gray-900">Recent Sales</h3>
              </div>
              <div className="divide-y">
                {filteredOrders.slice(0, 5).map((order) => (
                  <div key={order.id} className="p-4 flex items-center gap-4">
                    <div className={`w-2 h-12 rounded-full ${
                      order.payment_status === 'paid' ? 'bg-green-500' : 'bg-orange-400'
                    }`}></div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">
                        {order.profiles.full_name || order.profiles.mobile_number}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(order.created_at).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">{order.total_amount} KWD</p>
                      <p className="text-xs text-green-600">+{(order.total_amount * 0.1).toFixed(0)} KWD</p>
                    </div>
                  </div>
                ))}
              </div>
              {filteredOrders.length > 5 && (
                <div className="p-3 bg-gray-50 text-center">
                  <button
                    onClick={() => setActiveTab('clients')}
                    className="text-blue-600 text-sm font-medium hover:text-blue-800"
                  >
                    View all {filteredOrders.length} orders
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Clients Tab */}
        {activeTab === 'clients' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
              <h3 className="font-semibold text-gray-900">All Clients ({clientCount})</h3>
            </div>
            <div className="divide-y">
              {filteredOrders.map((order) => (
                <div key={order.id} className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                        <span className="text-gray-600 font-semibold">
                          {(order.profiles.full_name || 'U')[0].toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {order.profiles.full_name || 'Unknown'}
                        </p>
                        <p className="text-sm text-gray-500">{order.profiles.mobile_number}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      order.payment_status === 'paid'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {order.payment_status.toUpperCase()}
                    </span>
                  </div>
                  <div className="ml-13 pl-13 flex justify-between text-sm">
                    <span className="text-gray-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                    <div className="text-right">
                      <span className="font-semibold text-gray-900">{order.total_amount} KWD</span>
                      <span className="text-green-600 ml-2">(+{(order.total_amount * 0.1).toFixed(0)} KWD)</span>
                    </div>
                  </div>
                </div>
              ))}

              {filteredOrders.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  No clients in this period
                </div>
              )}
            </div>
          </div>
        )}

        {/* Referral Tab */}
        {activeTab === 'referral' && (
          <div className="space-y-4">
            {/* Referral Link Card */}
            <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-6 rounded-xl text-white">
              <h3 className="font-bold text-lg mb-2">Your Referral Link</h3>
              <p className="text-blue-100 text-sm mb-4">
                Share this link with customers. Every purchase they make earns you 10% commission!
              </p>
              <div className="bg-white/20 backdrop-blur rounded-lg p-3 flex items-center gap-2 mb-4">
                <input
                  type="text"
                  value={referralLink}
                  readOnly
                  className="flex-1 bg-transparent text-white text-sm outline-none"
                />
                <button
                  onClick={copyReferralLink}
                  className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-blue-50 transition"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>

              <div className="flex gap-3">
                <button className="flex-1 bg-green-500 hover:bg-green-600 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  WhatsApp
                </button>
                <button className="flex-1 bg-white/20 hover:bg-white/30 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  Share
                </button>
              </div>
            </div>

            {/* Promo Code */}
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <h3 className="font-bold text-gray-900 mb-2">Your Promo Code</h3>
              <p className="text-gray-500 text-sm mb-4">
                Customers can enter this code at checkout
              </p>
              <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl p-4 text-center">
                <p className="text-3xl font-bold text-gray-900 tracking-wider">{PROMOTER_CODE}</p>
              </div>
            </div>

            {/* How It Works */}
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4">How It Works</h3>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 font-bold text-sm">1</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Share Your Link</p>
                    <p className="text-sm text-gray-500">Send your referral link to friends and family</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 font-bold text-sm">2</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">They Purchase Tires</p>
                    <p className="text-sm text-gray-500">Customers browse and buy from TireTrack Pro</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-green-600 font-bold text-sm">3</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">You Earn 10%</p>
                    <p className="text-sm text-gray-500">Get 10% commission on every sale automatically</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

