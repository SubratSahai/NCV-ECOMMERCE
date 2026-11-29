'use client'

import { Package, ShoppingBag, MessageSquare, Users } from 'lucide-react'

const kpis = [
  { label: 'Total Products', value: '124', change: '+12 this month', icon: Package },
  { label: 'Quote & Order Requests', value: '48', change: '8 pending review', icon: ShoppingBag },
  { label: 'B2B Enquiries', value: '19', change: '5 dealer applications', icon: MessageSquare },
  { label: 'Registered Customers', value: '312', change: '+24% vs last month', icon: Users },
]

const monthlyVolume = [
  { month: 'Jun', quotes: 18 },
  { month: 'Jul', quotes: 24 },
  { month: 'Aug', quotes: 31 },
  { month: 'Sep', quotes: 29 },
  { month: 'Oct', quotes: 42 },
  { month: 'Nov', quotes: 48 },
]

export function AnalyticsDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div key={kpi.label} className="bg-white rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-gray-500">{kpi.label}</span>
                <Icon className="w-4 h-4 text-nvc-blue" />
              </div>
              <p className="text-2xl font-manrope font-bold text-nvc-navy">{kpi.value}</p>
              <p className="text-xs text-gray-400 mt-1">{kpi.change}</p>
            </div>
          )
        })}
      </div>

      {/* Lightweight bar chart (no external chart dependency needed) */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="font-manrope font-bold text-lg text-nvc-navy mb-4">
          Monthly Quote &amp; Order Volume
        </h3>
        <div className="flex items-end gap-4 h-48 pt-4 border-b">
          {monthlyVolume.map((item) => (
            <div key={item.month} className="flex-1 flex flex-col items-center gap-2">
              <span className="text-xs font-semibold text-nvc-navy">{item.quotes}</span>
              <div
                className="w-full max-w-[48px] bg-nvc-blue rounded-t-md transition-all"
                style={{ height: `${(item.quotes / 50) * 100}%` }}
              />
              <span className="text-xs text-gray-500">{item.month}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
