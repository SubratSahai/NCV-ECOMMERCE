'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Lock, Mail } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import { useAuthStore } from '@/lib/store/authStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  const router = useRouter()
  const { setAuth } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/auth/login', {
        email,
        password,
        type: 'customer',
      })
      const payload = res.data?.data ?? res.data
      const profile = payload.customer ?? payload.user
      const tokens = {
        access_token: payload.accessToken ?? payload.access_token,
        refresh_token: payload.refreshToken ?? payload.refresh_token,
      }

      if (!profile || !tokens.access_token) {
        throw new Error('Invalid login response')
      }

      setAuth(profile, tokens, false)
      toast.success('Welcome back!')
      router.push('/account')
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Invalid email or password'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] bg-gradient-to-br from-nvc-grey via-white to-blue-50/60 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md border border-gray-100 p-8 animate-fade-in-up">
        <div className="text-center mb-6">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-nvc-blue text-xs font-semibold mb-3">
            Customer Portal
          </span>
          <h1 className="text-2xl font-manrope font-bold text-nvc-navy">
            Sign in to Your Account
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Track orders, manage addresses, and request B2B quotes
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="pl-9"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-nvc-blue hover:bg-blue-700 text-white h-11 transition-all"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          New to NVC?{' '}
          <Link href="/auth/register" className="text-nvc-blue font-medium hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
