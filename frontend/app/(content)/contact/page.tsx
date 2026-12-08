'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Mail, Phone, MapPin, Clock } from 'lucide-react'
import api from '@/lib/api'
import { useSiteSettings } from '@/lib/queries/settings'

export default function ContactPage() {
  const { data } = useSiteSettings()
  const c = data.company_info
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/enquiries', { type: 'general', ...form })
      setSubmitted(true)
      toast.success('Message sent! We will get back to you soon.')
    } catch {
      toast.error('Failed to send message. Please check all required fields.')
    }
  }

  return (
    <div className="bg-nvc-grey min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-5xl">
        <h1 className="text-3xl font-manrope font-bold text-nvc-navy mb-8">
          Contact {c.company_name}
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-nvc-navy text-white rounded-xl p-6 space-y-6 h-fit">
            <h2 className="font-manrope font-bold text-xl">Get in Touch</h2>
            <div className="space-y-4 text-sm text-white/80">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-nvc-gold flex-shrink-0 mt-0.5" />
                <span>{c.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-nvc-gold flex-shrink-0" />
                <span>
                  {c.phone}
                  {c.secondary_phone ? ` / ${c.secondary_phone}` : ''}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-nvc-gold flex-shrink-0" />
                <span>{c.email}</span>
              </div>
              {c.working_hours && (
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-nvc-gold flex-shrink-0" />
                  <span>{c.working_hours}</span>
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-2 bg-white rounded-xl p-6 shadow-sm">
            {submitted ? (
              <div className="p-8 text-center space-y-2">
                <p className="text-lg font-bold text-nvc-navy">Thank you for reaching out!</p>
                <p className="text-sm text-gray-600">Our support team will respond within 1 business day.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Name *</Label>
                    <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div>
                    <Label>Phone *</Label>
                    <Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                </div>
                <div>
                  <Label>Email *</Label>
                  <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div>
                  <Label>Message *</Label>
                  <textarea
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <Button type="submit" variant="navy">Send Message</Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
