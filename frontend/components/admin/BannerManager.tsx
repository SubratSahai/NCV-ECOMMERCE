'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'

const defaultBanners = [
  {
    id: 1,
    title: 'Powering Progress. Illuminating Possibilities.',
    subtitle: 'Discover innovative electrical and lighting solutions...',
    active: true,
  },
  {
    id: 2,
    title: 'Brighter Spaces. Smarter Living.',
    subtitle: 'Experience energy-efficient lighting solutions...',
    active: true,
  },
]

export function BannerManager() {
  const [banners, setBanners] = useState(defaultBanners)
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')

  const addBanner = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setBanners([...banners, { id: Date.now(), title, subtitle, active: true }])
    setTitle('')
    setSubtitle('')
    toast.success('Banner added')
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addBanner} className="bg-white rounded-xl p-6 shadow-sm space-y-4">
        <h3 className="font-manrope font-bold text-lg text-nvc-navy">Add Hero Banner</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input placeholder="Headline" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Input placeholder="Subtitle" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
        </div>
        <Button type="submit" variant="navy">Add Banner</Button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map((b) => (
          <div key={b.id} className="bg-nvc-navy text-white rounded-xl p-6 space-y-2">
            <span className="text-xs px-2 py-0.5 bg-nvc-gold text-nvc-navy rounded font-semibold">
              {b.active ? 'Active Preview' : 'Hidden'}
            </span>
            <h4 className="font-manrope font-bold text-lg">{b.title}</h4>
            <p className="text-sm text-white/75">{b.subtitle}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
