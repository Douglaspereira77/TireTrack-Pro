'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

// DEV MODE: Skip all Supabase auth
const DEV_MODE = true
const DEV_OTP = '123456'

export default function VerifyOTP() {
  const [otp, setOtp] = useState('')
  const [mobile, setMobile] = useState('')
  const [loading, setLoading] = useState(false)
  const [isDevMode, setIsDevMode] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Get mobile number from sessionStorage
    const storedMobile = sessionStorage.getItem('mobile')
    const devMode = sessionStorage.getItem('devMode') === 'true'
    setIsDevMode(devMode || DEV_MODE)

    if (storedMobile) {
      setMobile(storedMobile)
    } else if (!DEV_MODE) {
      router.push('/auth/login')
    } else {
      setMobile('+96567067633')
    }
  }, [router])

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // DEV MODE: Just redirect to home, skip all Supabase
    if (DEV_MODE || isDevMode) {
      if (otp === DEV_OTP) {
        sessionStorage.removeItem('devMode')
        sessionStorage.removeItem('mobile')
        router.push('/')
      } else {
        alert('Invalid code. Use 123456 in dev mode.')
        setLoading(false)
      }
      return
    }

    // Production: Use Supabase OTP verification
    try {
      const { supabase } = await import('@/lib/supabase')

      const { data, error } = await supabase.auth.verifyOtp({
        phone: mobile,
        token: otp,
        type: 'sms',
      })

      if (error) {
        alert('Invalid code. Please try again.')
      } else if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single()

        if (!profile) {
          await supabase.from('profiles').insert([{
            id: data.user.id,
            mobile_number: mobile,
            role: 'customer',
          }])
        }

        router.push('/')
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
        <h1 className="text-2xl font-bold mb-4 text-gray-900">Verify Code</h1>
        <p className="mb-4 text-gray-600">
          Enter the verification code sent to {mobile}
        </p>

        {isDevMode && (
          <div className="mb-4 p-3 bg-yellow-100 border border-yellow-400 rounded text-yellow-800 text-sm">
            Dev Mode: Use code <strong>123456</strong>
          </div>
        )}

        <form onSubmit={handleVerify}>
          <input
            type="text"
            placeholder="Enter 6-digit code"
            className="w-full p-3 border rounded mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-2xl tracking-widest"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            maxLength={6}
            required
          />
          
          <button 
            type="submit"
            disabled={loading || otp.length !== 6}
            className="w-full bg-blue-600 text-white p-3 rounded font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Verifying...' : 'Verify Code'}
          </button>
        </form>

        <button
          onClick={() => router.push('/auth/login')}
          className="w-full mt-4 text-gray-600 text-sm hover:text-gray-800"
        >
          Change phone number
        </button>
      </div>
    </div>
  )
}


