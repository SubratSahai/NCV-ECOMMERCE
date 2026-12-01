'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Pencil, Trash2 } from 'lucide-react'
import { ProductForm, type AdminProduct, type CategoryOption } from '@/components/admin/ProductForm'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import api from '@/lib/api'

export default function AdminProductsPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null)

  const { data: products = [], isLoading } = useQuery<AdminProduct[]>({
    queryKey: ['admin-products'],
    queryFn: async () => {
      const { data } = await api.get('/admin/products', { params: { limit: 200 } })
      return data?.data?.data ?? data?.data ?? []
    },
  })

  const { data: categories = [] } = useQuery<CategoryOption[]>({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories')
      const list = data?.data ?? []
      // Flatten parent & child categories if nested
      const flat: CategoryOption[] = []
      for (const c of list) {
        flat.push({ id: String(c.id), name: c.name, slug: c.slug })
        if (Array.isArray(c.children)) {
          for (const child of c.children) {
            flat.push({ id: String(child.id), name: `${c.name} → ${child.name}`, slug: child.slug })
          }
        }
      }
      return flat
    },
  })

  const { data: brands = [] } = useQuery<Array<{ id: string; name: string }>>({
    queryKey: ['admin-brands'],
    queryFn: async () => {
      const { data } = await api.get('/brands')
      return data?.data ?? []
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/products/${id}`)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] })
      qc.invalidateQueries({ queryKey: ['products'] })
      toast.success('Product deleted')
    },
    onError: () => {
      toast.error('Failed to delete product')
    },
  })

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.sku ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (p.category_name ?? '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-manrope font-bold text-nvc-navy">
          Product Management ({products.length})
        </h1>
      </div>

      <ProductForm
        editingProduct={editingProduct}
        categories={categories}
        defaultBrandId={brands[0]?.id ?? ''}
        onSaved={() => {
          setEditingProduct(null)
          qc.invalidateQueries({ queryKey: ['admin-products'] })
          qc.invalidateQueries({ queryKey: ['products'] })
        }}
        onCancelEdit={() => setEditingProduct(null)}
      />

      <div className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between gap-3">
          <Input
            placeholder="Filter by name, SKU, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <span className="text-xs text-gray-500 self-center">
            Showing {filtered.length} of {products.length} products
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-nvc-grey text-nvc-navy">
                <tr>
                  <th className="py-3 px-4 rounded-l-lg">Product</th>
                  <th className="py-3 px-4">Item Code / SKU</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">DLP (₹)</th>
                  <th className="py-3 px-4">MRP (₹)</th>
                  <th className="py-3 px-4">Warranty</th>
                  <th className="py-3 px-4 rounded-r-lg text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-nvc-grey/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded-md overflow-hidden bg-nvc-grey shrink-0">
                          <Image
                            src={
                              p.primary_image ||
                              'https://placehold.co/80x80/0B1F3A/FFFFFF?text=NVC'
                            }
                            alt={p.name}
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        </div>
                        <span className="font-semibold text-nvc-navy line-clamp-1">
                          {p.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-gray-600">{p.sku}</td>
                    <td className="py-3 px-4 text-gray-600">{p.category_name}</td>
                    <td className="py-3 px-4 font-semibold text-nvc-navy">
                      {p.price != null ? `₹${Number(p.price).toLocaleString('en-IN')}` : 'On Request'}
                    </td>
                    <td className="py-3 px-4 text-gray-500">
                      {p.mrp != null ? `₹${Number(p.mrp).toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="py-3 px-4 text-gray-500">
                      {p.warranty_months ? `${p.warranty_months} mo` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingProduct(p)
                            window.scrollTo({ top: 0, behavior: 'smooth' })
                          }}
                          aria-label={`Edit ${p.name}`}
                        >
                          <Pencil className="w-4 h-4 text-nvc-blue" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={deleteMutation.isPending}
                          onClick={() => deleteMutation.mutate(p.id)}
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
