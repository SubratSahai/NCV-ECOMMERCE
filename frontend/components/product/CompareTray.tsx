'use client'

import Image from 'next/image'
import Link from 'next/link'
import { X, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCompareStore } from '@/lib/store/compareStore'

export default function CompareTray() {
  const { items, removeItem, clearAll } = useCompareStore()

  if (items.length === 0) return null

  const compareUrl = `/compare?ids=${items.map((i) => i.id).join(',')}`

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-nvc-navy text-white shadow-2xl border-t border-white/10">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 overflow-x-auto">
          <div className="flex items-center gap-1.5 text-xs font-medium text-nvc-gold whitespace-nowrap">
            <BarChart3 className="h-4 w-4" />
            <span>Compare ({items.length}/4)</span>
          </div>

          <div className="flex items-center gap-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="relative flex items-center gap-2 bg-white/10 rounded-lg p-1.5 pr-7 max-w-[160px]"
              >
                <div className="relative h-9 w-12 rounded overflow-hidden bg-white flex-shrink-0">
                  <Image
                    src={item.image ?? 'https://placehold.co/400x300/0B1F3A/FFFFFF?text=NVC'}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                </div>
                <span className="text-xs truncate">{item.name}</span>
                <button
                  onClick={() => removeItem(item.id)}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 text-white/70 hover:text-white"
                  aria-label={`Remove ${item.name} from compare`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 ml-auto">
          <button
            onClick={clearAll}
            className="text-xs text-white/70 hover:text-white underline underline-offset-2"
          >
            Clear All
          </button>
          <Button size="sm" variant="gold" asChild>
            <Link href={compareUrl}>Compare Now</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
