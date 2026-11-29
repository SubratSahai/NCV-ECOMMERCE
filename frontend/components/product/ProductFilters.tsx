'use client'

import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Brand, ProductFilters as ProductFiltersType } from '@/types'

interface ProductFiltersProps {
  filters: ProductFiltersType
  onChange: (filters: ProductFiltersType) => void
  brands: Brand[]
}

const COLOUR_TEMPS = [
  { label: 'Warm White (2700-3000K)', value: 'Warm White' },
  { label: 'Neutral White (4000K)', value: 'Neutral White' },
  { label: 'Cool White (5000-6500K)', value: 'Cool White' },
  { label: 'Daylight', value: 'Daylight' },
]

const IP_RATINGS = ['IP20', 'IP44', 'IP54', 'IP65', 'IP66', 'IP67']

const APPLICATIONS = ['Home', 'Office', 'Industrial', 'Outdoor', 'Retail', 'Hospitality']

export default function ProductFilters({ filters, onChange, brands }: ProductFiltersProps) {
  const hasActiveFilters = Boolean(
    (filters.brand && filters.brand.length > 0) ||
      filters.min_wattage !== undefined ||
      filters.max_wattage !== undefined ||
      (filters.colour_temperature && filters.colour_temperature.length > 0) ||
      (filters.ip_rating && filters.ip_rating.length > 0) ||
      (filters.application && filters.application.length > 0) ||
      filters.in_stock
  )

  const toggleArrayFilter = (
    key: 'brand' | 'colour_temperature' | 'ip_rating' | 'application',
    value: string
  ) => {
    const current = filters[key] ?? []
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    onChange({ ...filters, [key]: next.length > 0 ? next : undefined, page: 1 })
  }

  const handleClearAll = () => {
    onChange({
      category: filters.category,
      q: filters.q,
      sort: filters.sort,
      page: 1,
    })
  }

  const wattageRange: [number, number] = [
    filters.min_wattage ?? 0,
    filters.max_wattage ?? 500,
  ]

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
            Clear All Filters
          </Button>
        )}
      </div>

      {/* Price Note */}
      <div className="bg-nvc-grey rounded-lg p-3">
        <h3 className="font-medium text-xs text-nvc-navy mb-1">Pricing</h3>
        <p className="text-xs text-gray-600">
          All products are <span className="font-semibold text-nvc-blue">Price on Request</span> for
          tailored B2B &amp; project quotes.
        </p>
      </div>

      {/* Brands */}
      {brands.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-manrope font-semibold text-sm text-gray-900">Brands</h3>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {brands.slice(0, 10).map((brand) => {
              const checked = filters.brand?.includes(brand.slug) ?? false
              return (
                <label
                  key={brand.id}
                  className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer hover:text-nvc-navy"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleArrayFilter('brand', brand.slug)}
                    className="rounded border-gray-300 text-nvc-blue focus:ring-nvc-blue"
                  />
                  <span className="truncate">{brand.name}</span>
                </label>
              )
            })}
          </div>
        </div>
      )}

      {/* Wattage Range */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-manrope font-semibold text-sm text-gray-900">Wattage</h3>
          <span className="text-xs text-gray-500">
            {wattageRange[0]}W - {wattageRange[1]}W
          </span>
        </div>
        <Slider
          min={0}
          max={500}
          step={5}
          value={wattageRange}
          onValueChange={([min, max]) =>
            onChange({
              ...filters,
              min_wattage: min > 0 ? min : undefined,
              max_wattage: max < 500 ? max : undefined,
              page: 1,
            })
          }
        />
      </div>

      {/* Colour Temperature */}
      <div className="space-y-2">
        <h3 className="font-manrope font-semibold text-sm text-gray-900">Colour Temperature</h3>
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
        <div className="grid grid-cols-2 gap-1.5">
          {IP_RATINGS.map((ip) => {
            const checked = filters.ip_rating?.includes(ip) ?? false
            return (
              <label
                key={ip}
                className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer hover:text-nvc-navy"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleArrayFilter('ip_rating', ip)}
                  className="rounded border-gray-300 text-nvc-blue focus:ring-nvc-blue"
                />
                <span>{ip}</span>
              </label>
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
