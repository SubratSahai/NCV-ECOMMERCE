'use client'

import { useState } from 'react'
import { ProductForm } from '@/components/admin/ProductForm'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

const sampleProducts = [
  { id: 1, name: 'LUCASTA LED Batten 20W', sku: 'LUC-BAT-20W', category: 'LED Lighting', stock: 'in_stock' },
  { id: 2, name: 'LUCASTA LED Flood Light 100W IP65', sku: 'LUC-FLD-100W', category: 'Outdoor Lighting', stock: 'in_stock' },
  { id: 3, name: 'LUCASTA LED High Bay 150W', sku: 'LUC-HB-150W', category: 'Industrial Lighting', stock: 'low_stock' },
]

export default function AdminProductsPage() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<number[]>([])

  const filtered = sampleProducts.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  )

  const toggleSelect = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-manrope font-bold text-nvc-navy">Product Management</h1>

      <ProductForm />

      <div className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between gap-3">
          <Input
            placeholder="Filter by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
          {selected.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                toast.success(`Bulk action applied to ${selected.length} products`)
                setSelected([])
              }}
            >
              Bulk Mark In Stock ({selected.length})
            </Button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-nvc-grey text-nvc-navy">
              <tr>
                <th className="py-3 px-4 w-10"></th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      checked={selected.includes(p.id)}
                      onChange={() => toggleSelect(p.id)}
                    />
                  </td>
                  <td className="py-3 px-4 font-semibold text-nvc-navy">{p.name}</td>
                  <td className="py-3 px-4 text-gray-500">{p.sku}</td>
                  <td className="py-3 px-4">{p.category}</td>
                  <td className="py-3 px-4 text-nvc-blue font-medium">Price on Request</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
