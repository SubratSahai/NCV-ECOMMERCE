'use client'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Brand, ProductFilters as ProductFiltersType } from '@/types'

interface ProductFiltersProps {
  filters: ProductFiltersType
  onChange: (filters: ProductFiltersType) => void
  brands: Brand[]
}

const WATTAGE_OPTIONS = [
  3, 4, 5, 6, 7, 8, 9, 12, 15, 18, 20, 22, 24, 30, 40, 50, 72, 100, 150, 200, 300, 400,
]

const COLOUR_TEMPS = [
  { label: 'Warm White (3000K)', value: 'Warm' },
  { label: 'Cool White (6500K)', value: 'Cool' },
  { label: '3-in-1 (WW/NW/CW)', value: '3IN1' },
  { label: 'RGB', value: 'RGB' },
]

const IP_RATINGS = ['IP20', 'IP65', 'IP66']

const APPLICATIONS = ['Home', 'Office', 'Industrial', 'Outdoor', 'Retail', 'Warehouse', 'Hospitality']

export default function ProductFilters({ filters, onChange }: ProductFiltersProps) {
  const hasActiveFilters = Boolean(
    (filters.wattages && filters.wattages.length > 0) ||
      filters.min_wattage !== undefined ||
      filters.max_wattage !== undefined ||
      (filters.colour_temperature && filters.colour_temperature.length > 0) ||
      (filters.ip_rating && filters.ip_rating.length > 0) ||
      (filters.application && filters.application.length > 0) ||
      filters.in_stock
  )

  const toggleArrayFilter = (
    key: 'colour_temperature' | 'ip_rating' | 'application',
    value: string
  ) => {
    const current = filters[key] ?? []
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    onChange({ ...filters, [key]: next.length > 0 ? next : undefined, page: 1 })
  }

  const toggleWattage = (watt: number) => {
    const current = filters.wattages ?? []
    const next = current.includes(watt)
      ? current.filter((w) => w !== watt)
      : [...current, watt]
    onChange({ ...filters, wattages: next.length > 0 ? next : undefined, page: 1 })
  }

  const handleClearAll = () => {
    onChange({
      category: filters.category,
      q: filters.q,
      sort: filters.sort,
      page: 1,
    })
  }

  return (
    <aside className="space-y-6 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <h2 className="font-manrope font-semibold text-base text-nvc-navy">Filters</h2>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            className="text-xs text-nvc-blue hover:text-blue-700 h-auto px-2 py-1"
          >
            Clear All
          </Button>
        )}
      </div>

      {/* Wattage Number Chips */}
      <div className="space-y-2.5">
        <h3 className="font-manrope font-semibold text-sm text-gray-900">Wattage (W)</h3>
        <div className="flex flex-wrap gap-1.5">
          {WATTAGE_OPTIONS.map((w) => {
            const active = filters.wattages?.includes(w) ?? false
            return (
              <button
                key={w}
                type="button"
                onClick={() => toggleWattage(w)}
                className={cn(
                  'text-xs px-2.5 py-1 rounded-md border font-medium transition-all duration-150 active:scale-90',
                  active
                    ? 'bg-nvc-navy text-white border-nvc-navy shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-nvc-blue hover:text-nvc-blue'
                )}
              >
                {w}W
              </button>
            )
          })}
        </div>
      </div>

      {/* Colour Temperature */}
      <div className="space-y-2">
        <h3 className="font-manrope font-semibold text-sm text-gray-900">Colour / Variant</h3>
        <div className="flex flex-wrap gap-1.5">
          {COLOUR_TEMPS.map((ct) => {
            const active = filters.colour_temperature?.includes(ct.value) ?? false
            return (
              <button
                key={ct.value}
                type="button"
                onClick={() => toggleArrayFilter('colour_temperature', ct.value)}
                className={cn(
                  'text-xs px-2.5 py-1.5 rounded-full border transition-colors text-left',
                  active
                    ? 'bg-nvc-blue text-white border-nvc-blue'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-nvc-blue'
                )}
              >
                {ct.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* IP Rating */}
      <div className="space-y-2">
        <h3 className="font-manrope font-semibold text-sm text-gray-900">IP Rating</h3>
        <div className="flex flex-wrap gap-2">
          {IP_RATINGS.map((ip) => {
            const checked = filters.ip_rating?.includes(ip) ?? false
            return (
              <button
                key={ip}
                type="button"
                onClick={() => toggleArrayFilter('ip_rating', ip)}
                className={cn(
                  'text-xs px-2.5 py-1 rounded-md border font-medium transition-colors',
                  checked
                    ? 'bg-nvc-blue text-white border-nvc-blue'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-nvc-blue'
                )}
              >
                {ip}
              </button>
            )
          })}
        </div>
      </div>

      {/* Application */}
      <div className="space-y-2">
        <h3 className="font-manrope font-semibold text-sm text-gray-900">Application</h3>
        <div className="space-y-1.5">
          {APPLICATIONS.map((app) => {
            const checked = filters.application?.includes(app) ?? false
            return (
              <label
                key={app}
                className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer hover:text-nvc-navy"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleArrayFilter('application', app)}
                  className="rounded border-gray-300 text-nvc-blue focus:ring-nvc-blue"
                />
                <span>{app}</span>
              </label>
            )
          })}
        </div>
      </div>

      {/* Availability */}
      <div className="pt-2 border-t border-gray-100">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="font-manrope font-semibold text-sm text-gray-900">In Stock Only</span>
          <input
            type="checkbox"
            checked={Boolean(filters.in_stock)}
            onChange={(e) =>
              onChange({
                ...filters,
                in_stock: e.target.checked ? true : undefined,
                page: 1,
              })
            }
            className="h-4 w-4 rounded border-gray-300 text-nvc-blue focus:ring-nvc-blue"
          />
        </label>
      </div>
    </aside>
  )
}
