'use client'

import { useState } from 'react'
import { Plus, Trash2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import api from '@/lib/api'

const PRODUCT_TYPES = [
  'LED Panel Lights (Conceal / Surface / 2x2)',
  'T5 LED Batten & Tube Lights',
  'LED Bulbs & Emergency Bulbs',
  'COB Spotlights & Deep Downlights',
  'LED Flood Lights (Back-Choke / RGB / Lens)',
  'LED Street Lights',
  'LED High Bay Lights',
  'Foot Lamps & Bulk Heads',
  'Immersion Rods, Flex Boxes & Accessories',
]

interface BulkItemRow {
  product_type: string
  product_detail: string
  quantity: string
}

export default function BulkOrderPage() {
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    gstin: '',
    address_line: '',
    city: '',
    state: '',
    pincode: '',
    notes: '',
  })
  const [items, setItems] = useState<BulkItemRow[]>([
    { product_type: PRODUCT_TYPES[0], product_detail: '', quantity: '' },
  ])

  const addItemRow = () => {
    setItems([...items, { product_type: PRODUCT_TYPES[0], product_detail: '', quantity: '' }])
  }

  const removeItemRow = (idx: number) => {
    if (items.length === 1) return
    setItems(items.filter((_, i) => i !== idx))
  }

  const updateItemRow = (idx: number, field: keyof BulkItemRow, value: string) => {
    setItems(items.map((row, i) => (i === idx ? { ...row, [field]: value } : row)))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const summary = items
        .map(
          (i, idx) =>
            `${idx + 1}. ${i.product_type}${i.product_detail ? ` (${i.product_detail})` : ''} — Qty: ${i.quantity}`
        )
        .join('\n')

      await api.post('/enquiries', {
        type: 'bulk_order',
        name: form.name,
        company: form.company || form.name,
        email: form.email,
        phone: form.phone,
        gstin: form.gstin || undefined,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        address: `${form.address_line}, ${form.city}, ${form.state} - ${form.pincode}`,
        items,
        message: `Delivery Address: ${form.address_line}, ${form.city}, ${form.state} - ${form.pincode}\n${
          form.gstin ? `GSTIN: ${form.gstin}\n` : ''
        }Requested Products:\n${summary}${form.notes ? `\nNotes: ${form.notes}` : ''}`,
      })
      setSubmitted(true)
      toast.success('Bulk order enquiry submitted!')
    } catch {
      toast.error('Failed to submit bulk order enquiry. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-nvc-grey min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 animate-fade-in-up">
          <h1 className="text-3xl font-manrope font-bold text-nvc-navy mb-2">
            Bulk Order Enquiry
          </h1>
          <p className="text-sm text-gray-600 mb-6">
            Direct factory DLP pricing, GST invoicing, and free delivery on orders above ₹50,000.
          </p>

          {submitted ? (
            <div className="p-8 bg-green-50 rounded-xl text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto" />
              <p className="font-manrope font-bold text-lg text-green-900">
                Bulk Order Enquiry Submitted!
              </p>
              <p className="text-sm text-green-700">
                Our bulk sales manager will send a formal quote to <strong>{form.email}</strong> within 4 business hours.
              </p>
              <Button variant="outline" onClick={() => setSubmitted(false)}>
                Submit Another Enquiry
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Contact & Business */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Full Name *</Label>
                  <Input
                    required
                    placeholder="Rajesh Sharma"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Company / Business Name</Label>
                  <Input
                    placeholder="Optional for individual bulk buyers"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Email Address *</Label>
                  <Input
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Phone Number *</Label>
                  <Input
                    required
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>GST Number (Optional)</Label>
                  <Input
                    placeholder="e.g. 27AABCU9603R1ZM (for GST tax invoice)"
                    value={form.gstin}
                    onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                  />
                </div>
              </div>

              {/* Delivery Address */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <h2 className="font-manrope font-semibold text-base text-nvc-navy">
                  Delivery Address *
                </h2>
                <div>
                  <Label>Street / Site Address *</Label>
                  <Input
                    required
                    placeholder="Plot / Building, Road, Area"
                    value={form.address_line}
                    onChange={(e) => setForm({ ...form, address_line: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label>City *</Label>
                    <Input
                      required
                      placeholder="Pune"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>State *</Label>
                    <Input
                      required
                      placeholder="Maharashtra"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>PIN Code *</Label>
                    <Input
                      required
                      maxLength={6}
                      placeholder="411057"
                      value={form.pincode}
                      onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })}
                    />
                  </div>
                </div>
              </div>

              {/* Products & Quantities */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="font-manrope font-semibold text-base text-nvc-navy">
                    Product Types &amp; Quantities *
                  </h2>
                  <Button type="button" variant="outline" size="sm" onClick={addItemRow} className="gap-1">
                    <Plus className="w-3.5 h-3.5" /> Add Product
                  </Button>
                </div>

                <div className="space-y-3">
                  {items.map((row, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3 rounded-xl bg-nvc-grey/60 items-end"
                    >
                      <div className="md:col-span-5">
                        <Label className="text-xs">Product Type *</Label>
                        <select
                          value={row.product_type}
                          onChange={(e) => updateItemRow(idx, 'product_type', e.target.value)}
                          className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-xs"
                        >
                          {PRODUCT_TYPES.map((pt) => (
                            <option key={pt} value={pt}>
                              {pt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-4">
                        <Label className="text-xs">Model / Wattage (Optional)</Label>
                        <Input
                          placeholder="e.g. 15W Conceal / 100W Flood"
                          value={row.product_detail}
                          onChange={(e) => updateItemRow(idx, 'product_detail', e.target.value)}
                          className="bg-white text-xs"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Label className="text-xs">Quantity *</Label>
                        <Input
                          type="number"
                          min={1}
                          required
                          placeholder="100"
                          value={row.quantity}
                          onChange={(e) => updateItemRow(idx, 'quantity', e.target.value)}
                          className="bg-white text-xs"
                        />
                      </div>
                      <div className="md:col-span-1 flex justify-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={items.length === 1}
                          onClick={() => removeItemRow(idx)}
                          aria-label="Remove row"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label>Timeline &amp; Additional Notes</Label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  placeholder="Preferred delivery date, colour temperature (3000K/6500K), or special instructions..."
                />
              </div>

              <Button type="submit" variant="navy" className="w-full h-11" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Bulk Order Enquiry'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
