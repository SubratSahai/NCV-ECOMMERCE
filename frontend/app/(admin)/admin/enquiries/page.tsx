'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import api from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'

type EnquiryStatus = 'new' | 'in_progress' | 'quoted' | 'negotiation' | 'won' | 'closed'

interface EnquiryRow {
  id: string
  type: string
  name: string
  email: string
  phone?: string | null
  company?: string | null
  message: string
  status: EnquiryStatus
  created_at: string
}

const COLUMNS: Array<{ status: EnquiryStatus; label: string }> = [
  { status: 'new', label: 'New' },
  { status: 'quoted', label: 'Quoted' },
  { status: 'negotiation', label: 'Negotiation' },
  { status: 'won', label: 'Won / Closed' },
]

export default function AdminEnquiriesKanbanPage() {
  const qc = useQueryClient()
  const [typeFilter, setTypeFilter] = useState<'all' | 'bulk_order' | 'dealer' | 'other'>('all')

  const { data: enquiries = [], isLoading } = useQuery<EnquiryRow[]>({
    queryKey: ['admin-enquiries'],
    queryFn: async () => {
      const { data } = await api.get('/enquiries', { params: { limit: 100 } })
      return data?.data?.data ?? data?.data ?? []
    },
  })

  const filteredEnquiries = enquiries.filter((e) => {
    if (typeFilter === 'all') return true
    if (typeFilter === 'bulk_order') return e.type === 'bulk_order'
    if (typeFilter === 'dealer') return e.type === 'dealer'
    return e.type !== 'bulk_order' && e.type !== 'dealer'
  })

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: EnquiryStatus }) => {
      await api.patch(`/enquiries/${id}/status`, { status })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-enquiries'] })
      toast.success('Enquiry stage updated')
    },
    onError: () => toast.error('Failed to update stage'),
  })

  const normalizeColumn = (status: string): EnquiryStatus => {
    if (status === 'in_progress') return 'new'
    if (status === 'closed') return 'won'
    return (status as EnquiryStatus) || 'new'
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-manrope font-bold text-nvc-navy">
            Bulk Orders, Dealer Applications &amp; Enquiries ({filteredEnquiries.length})
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Track bulk order quotes, Become a Dealer applications, and customer enquiries.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: `All (${enquiries.length})` },
            {
              key: 'bulk_order',
              label: `Bulk Orders (${enquiries.filter((e) => e.type === 'bulk_order').length})`,
            },
            {
              key: 'dealer',
              label: `Dealer Applications (${enquiries.filter((e) => e.type === 'dealer').length})`,
            },
            {
              key: 'other',
              label: `Other (${enquiries.filter((e) => e.type !== 'bulk_order' && e.type !== 'dealer').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTypeFilter(tab.key as typeof typeFilter)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                typeFilter === tab.key
                  ? 'bg-nvc-navy text-nvc-gold'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {COLUMNS.map((col) => {
            const colCards = filteredEnquiries.filter((e) => normalizeColumn(e.status) === col.status)
            return (
              <div key={col.status} className="bg-white rounded-xl p-4 shadow-sm space-y-3">
                <h2 className="font-manrope font-bold text-nvc-navy border-b pb-2 flex items-center justify-between">
                  <span>{col.label}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-nvc-grey">
                    {colCards.length}
                  </span>
                </h2>
                <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
                  {colCards.length === 0 ? (
                    <p className="text-xs text-gray-400 py-6 text-center">No enquiries</p>
                  ) : (
                    colCards.map((card) => (
                      <div
                        key={card.id}
                        className="p-3 rounded-lg border border-gray-200 bg-nvc-grey/40 space-y-2 hover:border-nvc-blue/40 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-nvc-navy text-nvc-gold">
                            {card.type.replace('_', ' ')}
                          </span>
                          <span className="text-[10px] text-gray-400">
                            {formatDate(card.created_at)}
                          </span>
                        </div>
                        <p className="font-semibold text-sm text-nvc-navy">
                          {card.company || card.name}
                        </p>
                        <p className="text-xs text-gray-600">
                          {card.name} &middot; {card.phone || card.email}
                        </p>
                        <p className="text-xs text-gray-700 whitespace-pre-line bg-white p-2 rounded border border-gray-100 max-h-32 overflow-y-auto">
                          {card.message}
                        </p>
                        <select
                          value={normalizeColumn(card.status)}
                          disabled={updateStatusMutation.isPending}
                          onChange={(e) =>
                            updateStatusMutation.mutate({
                              id: card.id,
                              status: e.target.value as EnquiryStatus,
                            })
                          }
                          className="w-full text-xs border rounded px-2 py-1.5 bg-white"
                        >
                          <option value="new">New</option>
                          <option value="quoted">Quoted</option>
                          <option value="negotiation">Negotiation</option>
                          <option value="won">Won / Closed</option>
                        </select>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
