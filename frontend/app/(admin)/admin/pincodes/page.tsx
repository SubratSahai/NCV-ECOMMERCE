'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { MapPin, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface PincodeRow {
  id: string
  pincode: string
  city: string
  state: string
  estimated_days: number
  is_serviceable: number
}

export default function AdminPincodesPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({
    pincode: '',
    city: '',
    state: '',
    estimated_days: '3',
  })

  const { data: pincodes = [], isLoading } = useQuery<PincodeRow[]>({
    queryKey: ['admin-pincodes'],
    queryFn: async () => {
      const { data } = await api.get('/admin/pincodes')
      return data?.data ?? []
    },
  })

  const addMutation = useMutation({
    mutationFn: async () => {
      await api.post('/admin/pincodes', {
        pincode: form.pincode.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        estimated_days: Number(form.estimated_days) || 3,
        is_serviceable: 1,
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-pincodes'] })
      setForm({ pincode: '', city: '', state: '', estimated_days: '3' })
      toast.success('Delivery PIN added / updated')
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message || 'Enter a valid 6-digit PIN, city, and state'),
  })

  const toggleMutation = useMutation({
    mutationFn: async (row: PincodeRow) => {
      await api.put(`/admin/pincodes/${row.id}`, {
        is_serviceable: row.is_serviceable ? 0 : 1,
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-pincodes'] })
      toast.success('Delivery PIN status updated')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/pincodes/${id}`)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-pincodes'] })
      toast.success('Delivery PIN deleted')
    },
  })

  const filtered = pincodes.filter((p) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return (
      p.pincode.includes(q) ||
      p.city.toLowerCase().includes(q) ||
      p.state.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-manrope font-bold text-nvc-navy">
          Serviceable Delivery Areas (PIN Codes)
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage all 6-digit Indian PIN codes where LUCASTA LED LIGHTS delivery is available. Customer PIN checks use this list live.
        </p>
      </div>

      {/* Add new PIN */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          addMutation.mutate()
        }}
        className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="text-xs font-semibold text-gray-700">6-Digit PIN *</label>
          <Input
            required
            maxLength={6}
            value={form.pincode}
            onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })}
            placeholder="411057"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-700">City *</label>
          <Input
            required
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="Pune"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-700">State *</label>
          <Input
            required
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            placeholder="Maharashtra"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-700">Est. Days</label>
          <Input
            type="number"
            min={1}
            max={30}
            value={form.estimated_days}
            onChange={(e) => setForm({ ...form, estimated_days: e.target.value })}
          />
        </div>
        <Button type="submit" variant="gold" disabled={addMutation.isPending}>
          <Plus className="w-4 h-4 mr-1" />
          {addMutation.isPending ? 'Saving...' : 'Add Delivery PIN'}
        </Button>
      </form>

      {/* Search & Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search PIN, city or state..."
              className="pl-9"
            />
          </div>
          <span className="text-xs text-gray-500 font-medium">
            {filtered.length} serviceable PINs configured
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">PIN Code</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Est. Delivery</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    Loading PIN codes...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    No delivery PIN codes match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50/70">
                    <td className="px-4 py-3 font-mono font-semibold text-nvc-navy flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-nvc-gold" />
                      {row.pincode}
                    </td>
                    <td className="px-4 py-3">{row.city}</td>
                    <td className="px-4 py-3 text-gray-600">{row.state}</td>
                    <td className="px-4 py-3">{row.estimated_days} days</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleMutation.mutate(row)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          row.is_serviceable
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {row.is_serviceable ? 'Serviceable' : 'Paused'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => deleteMutation.mutate(row.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                        aria-label={`Delete ${row.pincode}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
