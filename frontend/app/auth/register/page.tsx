'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import api from '@/lib/api'
import { useAuthStore } from '@/lib/store/authStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function RegisterPage() {
  const router = useRouter()
  const { setAuth } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    company_name: '',
    customer_type: 'retail' as 'retail' | 'dealer' | 'oem' | 'project',
    password: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/auth/register', form)
      const payload = res.data?.data ?? res.data
      const tokens = {
        access_token: payload.accessToken ?? payload.access_token,
        refresh_token: payload.refreshToken ?? payload.refresh_token,
      }

      if (payload.customer && tokens.access_token) {
        setAuth(payload.customer, tokens, false)
        toast.success('Account created successfully!')
        router.push('/account')
      } else {
        toast.success('Account created! Please sign in.')
        router.push('/auth/login')
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Registration failed. Please check your details.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] bg-nvc-grey flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-manrope font-bold text-nvc-navy">
            Create Your NVC Account
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Shop retail or register as a business / dealer account
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="first_name">First Name</Label>
              <Input
                id="first_name"
                required
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                placeholder="Rajesh"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="last_name">Last Name</Label>
              <Input
                id="last_name"
                required
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                placeholder="Sharma"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@company.com"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone (Optional)</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="customer_type">Account Type</Label>
              <select
                id="customer_type"
                value={form.customer_type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    customer_type: e.target.value as 'retail' | 'dealer' | 'oem' | 'project',
                  })
                }
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="retail">Individual / Retail</option>
                <option value="dealer">Dealer / Distributor</option>
                <option value="project">Builder / Project</option>
                <option value="oem">OEM / Corporate</option>
              </select>
            </div>
          </div>

          {form.customer_type !== 'retail' && (
            <div className="space-y-1.5">
              <Label htmlFor="company_name">Company / Business Name</Label>
              <Input
                id="company_name"
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                placeholder="Enter registered business name"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="password">Password (min 6 characters)</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Create a strong password"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-nvc-blue hover:bg-blue-700 text-white h-11"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-nvc-blue font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
