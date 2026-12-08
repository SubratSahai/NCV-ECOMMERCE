'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import api from '@/lib/api'

export default function BecomeADealerPage() {
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    city: '',
    gst_number: '',
    message: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const composedMessage = [
        form.city ? `City / Region: ${form.city}` : null,
        form.gst_number ? `GSTIN: ${form.gst_number}` : null,
        form.message ? `Details: ${form.message}` : null,
      ]
        .filter(Boolean)
        .join('\n')

      await api.post('/enquiries', {
        type: 'dealer',
        name: form.name,
        company: form.company,
        email: form.email,
        phone: form.phone,
        message: composedMessage || 'Dealer partnership enquiry',
      })
      setSubmitted(true)
      toast.success('Dealer application submitted! Our team will reach out shortly.')
    } catch {
      toast.error('Failed to submit application. Please check all required fields.')
    }
  }

  return (
    <div className="bg-nvc-grey min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-nvc-gold mb-1">
            Partner with NVC &amp; LUCASTA
          </p>
          <h1 className="text-3xl font-manrope font-bold text-nvc-navy mb-2">
            Become an Authorized Dealer
          </h1>
          <p className="text-sm text-gray-600 mb-6">
            Join our pan-India distribution network with attractive dealer margins, marketing support, and reliable supply.
          </p>

          {submitted ? (
            <div className="p-6 bg-green-50 rounded-xl text-center space-y-2">
              <p className="font-semibold text-green-800">Application Received</p>
              <p className="text-sm text-green-700">
                Our channel partnership team will review your application and get in touch.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Applicant Name *</Label>
                  <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <Label>Firm / Store Name *</Label>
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
                <div>
                  <Label>City &amp; State *</Label>
                  <Input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </div>
                <div>
                  <Label>GSTIN *</Label>
                  <Input required value={form.gst_number} onChange={(e) => setForm({ ...form, gst_number: e.target.value.toUpperCase() })} />
                </div>
              </div>
              <div>
                <Label>Current Business Profile &amp; Experience</Label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  placeholder="Years in electrical trade, current brands stocked, annual turnover..."
                />
              </div>
              <Button type="submit" variant="navy" className="w-full">
                Submit Dealer Application
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
