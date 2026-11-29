'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export function ProductForm({ onSaved }: { onSaved?: () => void }) {
  const [name, setName] = useState('')
  const [sku, setSku] = useState('')
  const [wattage, setWattage] = useState('')
  const [category, setCategory] = useState('LED Lighting')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success(`Product "${name}" saved (Price on Request)`)
    setName('')
    setSku('')
    setWattage('')
    onSaved?.()
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-sm space-y-4">
      <h3 className="font-manrope font-bold text-lg text-nvc-navy">Add / Edit Product</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Product Name *</Label>
          <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="LUCASTA 20W LED Batten" />
        </div>
        <div>
          <Label>SKU *</Label>
          <Input required value={sku} onChange={(e) => setSku(e.target.value)} placeholder="LUC-BAT-20W" />
        </div>
        <div>
          <Label>Category</Label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option>LED Lighting</option>
            <option>Energy Meters</option>
            <option>Indoor Lighting</option>
            <option>Outdoor Lighting</option>
            <option>Industrial Lighting</option>
          </select>
        </div>
        <div>
          <Label>Wattage</Label>
          <Input value={wattage} onChange={(e) => setWattage(e.target.value)} placeholder="20W" />
        </div>
      </div>
      <p className="text-xs text-gray-500">Pricing is automatically set to &ldquo;Price on Request&rdquo;.</p>
      <Button type="submit" variant="navy">Save Product</Button>
    </form>
  )
}
