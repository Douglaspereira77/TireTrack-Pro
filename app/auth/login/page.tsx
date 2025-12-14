'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

// DEV MODE: Skip all Supabase calls
const DEV_MODE = true
const DEV_PHONE = '+96567067633'

export default function MobileLogin() {
  const [mobile, setMobile] = useState(DEV_MODE ? DEV_PHONE : '')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // DEV MODE: Skip Supabase, go directly to verify
    if (DEV_MODE) {
      sessionStorage.setItem('mobile', mobile)
      sessionStorage.setItem('devMode', 'true')
      router.push('/auth/verify')
      return
    }

    // Production: Use Supabase OTP
    try {
      const { supabase } = await import('@/lib/supabase')
      const { error } = await supabase.auth.signInWithOtp({
        phone: mobile,
      })

      if (error) {
        alert('Error sending OTP: ' + error.message)
      } else {
        sessionStorage.setItem('mobile', mobile)
        router.push('/auth/verify')
      }
    } catch (err) {
      alert('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-4 text-gray-900">Start Here</h1>
        <p className="mb-4 text-gray-600">
          Enter your mobile number to view tire prices.
        </p>
        
        <form onSubmit={handleLogin}>
          <input
            type="tel"
            placeholder="+965 XXXXXXXX"
            className="w-full p-3 border rounded mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
          />
          
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-3 rounded font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Sending Code...' : 'Get Verified'}
          </button>
        </form>
      </div>
    </div>
  )
}


