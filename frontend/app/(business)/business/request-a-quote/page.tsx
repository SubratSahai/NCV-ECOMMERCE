'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Trash2, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'

interface LineItem {
  product: string
  wattage: string
  quantity: string
}

export default function RequestAQuotePage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [gst, setGst] = useState('')
  const [city, setCity] = useState('')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState<LineItem[]>([
    { product: '', wattage: '', quantity: '100' },
  ])
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const addLine = () => {
    setItems([...items, { product: '', wattage: '', quantity: '' }])
  }

  const removeLine = (idx: number) => {
    if (items.length === 1) return
    setItems(items.filter((_, i) => i !== idx))
  }

  const updateLine = (idx: number, field: keyof LineItem, val: string) => {
    setItems(items.map((item, i) => (i === idx ? { ...item, [field]: val } : item)))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api
        .post('/enquiries', {
          type: 'rfq',
          name,
          email,
          phone,
          company,
          gst_number: gst,
          city,
          products: JSON.stringify(items),
          message: notes,
        })
        .catch(() => null)
      setSubmitted(true)
      toast.success('Quote request submitted! Our B2B desk will respond shortly.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="bg-nvc-grey min-h-screen py-16 px-4">
        <div className="max-w-lg mx-auto bg-white rounded-xl p-8 text-center shadow-sm space-y-4">
          <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto" />
          <h1 className="text-2xl font-manrope font-bold text-nvc-navy">
            RFQ Received
          </h1>
          <p className="text-sm text-gray-600">
            Thank you, {name}. Our B2B team is preparing your custom quotation and will reach out to {email}.
          </p>
          <Button variant="navy" onClick={() => setSubmitted(false)}>
            Submit Another RFQ
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-nvc-grey min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm">
          <h1 className="text-3xl font-manrope font-bold text-nvc-navy mb-2">
            Request a Quote (RFQ)
          </h1>
          <p className="text-gray-600 text-sm mb-8">
            Need custom pricing for commercial, industrial, or institutional requirements? Add your product lines below.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="rfq-name">Full Name *</Label>
                <Input id="rfq-name" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="rfq-company">Company / Organization *</Label>
                <Input id="rfq-company" required value={company} onChange={(e) => setCompany(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="rfq-email">Business Email *</Label>
                <Input id="rfq-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="rfq-phone">Phone / WhatsApp *</Label>
                <Input id="rfq-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="rfq-gst">GSTIN (Optional)</Label>
                <Input id="rfq-gst" value={gst} onChange={(e) => setGst(e.target.value.toUpperCase())} />
              </div>
              <div>
                <Label htmlFor="rfq-city">Delivery City *</Label>
                <Input id="rfq-city" required value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold text-nvc-navy">
                  Product Requirements
                </Label>
                <Button type="button" variant="outline" size="sm" onClick={addLine}>
                  <Plus className="w-4 h-4 mr-1" /> Add Item
                </Button>
              </div>
              {items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-12 sm:col-span-6">
                    <Input
                      placeholder="Product Name / SKU (e.g. LUCASTA LED Batten)"
                      required
                      value={item.product}
                      onChange={(e) => updateLine(idx, 'product', e.target.value)}
                    />
                  </div>
                  <div className="col-span-5 sm:col-span-3">
                    <Input
                      placeholder="Wattage / Spec"
                      value={item.wattage}
                      onChange={(e) => updateLine(idx, 'wattage', e.target.value)}
                    />
                  </div>
                  <div className="col-span-5 sm:col-span-2">
                    <Input
                      placeholder="Qty"
                      required
                      value={item.quantity}
                      onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1 text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeLine(idx)}
                      disabled={items.length === 1}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <Label htmlFor="rfq-notes">Project / Delivery Notes</Label>
              <textarea
                id="rfq-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Mention expected timeline, IP rating, colour temperature, or OEM needs..."
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            <Button type="submit" variant="navy" size="lg" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Quote Request'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
