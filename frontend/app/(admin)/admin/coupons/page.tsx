'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([
    { code: 'NVCBULK10', discount: '10% B2B Discount', status: 'Active' },
    { code: 'LUCASTA5', discount: '5% Launch Offer', status: 'Active' },
  ])
  const [code, setCode] = useState('')
  const [discount, setDiscount] = useState('')

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return
    setCoupons([...coupons, { code: code.toUpperCase(), discount, status: 'Active' }])
    setCode('')
    setDiscount('')
    toast.success('Coupon created')
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-manrope font-bold text-nvc-navy">Coupon Management</h1>
      <form onSubmit={handleAdd} className="bg-white rounded-xl p-6 shadow-sm flex flex-wrap gap-3">
        <Input placeholder="Coupon Code" value={code} onChange={(e) => setCode(e.target.value)} className="max-w-xs" required />
        <Input placeholder="Description / Discount" value={discount} onChange={(e) => setDiscount(e.target.value)} className="max-w-xs" required />
        <Button type="submit" variant="navy">Create Coupon</Button>
      </form>
      <div className="bg-white rounded-xl p-6 shadow-sm divide-y">
        {coupons.map((c) => (
          <div key={c.code} className="py-3 flex justify-between items-center text-sm">
            <div>
              <span className="font-bold text-nvc-navy">{c.code}</span>
              <span className="ml-3 text-gray-500">{c.discount}</span>
            </div>
            <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs">{c.status}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
