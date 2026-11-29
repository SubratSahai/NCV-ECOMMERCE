'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import api from '@/lib/api'

export default function BulkOrderPage() {
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    quantity: '',
    message: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await api.post('/enquiries', { type: 'bulk_order', ...form }).catch(() => null)
    setSubmitted(true)
    toast.success('Bulk order enquiry submitted!')
  }

  return (
    <div className="bg-nvc-grey min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm">
          <h1 className="text-3xl font-manrope font-bold text-nvc-navy mb-2">
            Bulk Order Enquiry
          </h1>
          <p className="text-sm text-gray-600 mb-6">
            Direct factory pricing, dedicated dispatch, and GST invoicing for high-volume electrical &amp; LED orders.
          </p>

          {submitted ? (
            <div className="p-6 bg-green-50 rounded-xl text-center space-y-2">
              <p className="font-semibold text-green-800">Enquiry Submitted Successfully</p>
              <p className="text-sm text-green-700">Our bulk sales manager will contact you within 4 business hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Full Name *</Label>
                  <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <Label>Company Name *</Label>
                  <Input required value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
                </div>
                <div>
                  <Label>Email *</Label>
                  <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div>
                  <Label>Phone *</Label>
                  <Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
              <div>
                <Label>Estimated Order Quantity / Value *</Label>
                <Input required placeholder="e.g. 500 units of 20W LED Batten" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              </div>
              <div>
                <Label>Requirement Details</Label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  placeholder="Share product models, delivery location, and timeline..."
                />
              </div>
              <Button type="submit" variant="navy" className="w-full">
                Submit Bulk Order Enquiry
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
