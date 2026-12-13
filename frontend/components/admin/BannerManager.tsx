'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Pencil, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import api from '@/lib/api'
import { uploadAdminImageFile } from '@/lib/upload'

interface BannerRow {
  id: string
  title: string
  image_url: string
  link_url: string | null
  position: string
  sort_order: number
  is_active: number
}

export function BannerManager() {
  const qc = useQueryClient()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [imageUrl, setImageUrl] = useState('/images/products/panel-conceal-alu.jpg')
  const [linkUrl, setLinkUrl] = useState('/search')
  const [position, setPosition] = useState('home_offer')
  const [uploadingImage, setUploadingImage] = useState(false)

  const { data: banners = [] } = useQuery<BannerRow[]>({
    queryKey: ['admin-banners'],
    queryFn: async () => {
      const { data } = await api.get('/admin/banners')
      return data?.data ?? []
    },
  })

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingId) {
        await api.put(`/admin/banners/${editingId}`, {
          title,
          image_url: imageUrl,
          link_url: linkUrl,
          position,
        })
      } else {
        await api.post('/admin/banners', {
          title,
          image_url: imageUrl,
          link_url: linkUrl,
          position,
          is_active: 1,
        })
      }
    },
    onSuccess: () => {
      toast.success(editingId ? 'Offer / Banner updated' : 'Offer / Banner added')
      setEditingId(null)
      setTitle('')
      setImageUrl('/images/products/panel-conceal-alu.jpg')
      setLinkUrl('/search')
      qc.invalidateQueries({ queryKey: ['admin-banners'] })
      qc.invalidateQueries({ queryKey: ['home-offers'] })
    },
    onError: () => toast.error('Failed to save offer/banner'),
  })

  const toggleMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: number }) => {
      await api.put(`/admin/banners/${id}`, { is_active })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-banners'] })
      qc.invalidateQueries({ queryKey: ['home-offers'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/banners/${id}`)
    },
    onSuccess: () => {
      toast.success('Deleted')
      qc.invalidateQueries({ queryKey: ['admin-banners'] })
      qc.invalidateQueries({ queryKey: ['home-offers'] })
    },
  })

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          saveMutation.mutate()
        }}
        className="bg-white rounded-xl p-6 shadow-sm space-y-4 border border-gray-100"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-manrope font-bold text-lg text-nvc-navy">
            {editingId ? 'Edit Offer / Banner' : 'Add Offer / Promotional Banner'}
          </h3>
          {editingId && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingId(null)
                setTitle('')
              }}
            >
              Cancel Edit
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Offer Headline *</Label>
            <Input
              required
              placeholder="e.g. Free Delivery on Orders Above ₹50,000"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <Label>Placement</Label>
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="home_offer">Home Offers Carousel</option>
              <option value="home_hero">Home Hero Banner</option>
            </select>
          </div>
          <div>
            <Label>Image URL or Upload Photo</Label>
            <div className="flex gap-2 mt-1">
              <Input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/products/panel-conceal-alu.jpg"
              />
              <label className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-md bg-nvc-navy text-white text-xs font-semibold cursor-pointer hover:bg-[#16335b] shrink-0">
                <Upload className="w-3.5 h-3.5 text-nvc-gold" />
                <span>{uploadingImage ? '...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  disabled={uploadingImage}
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    e.target.value = ''
                    if (!file) return
                    setUploadingImage(true)
                    try {
                      const url = await uploadAdminImageFile(file)
                      setImageUrl(url)
                      toast.success('Image uploaded! Click Add/Update Offer to save.')
                    } catch (err: unknown) {
                      toast.error((err as Error)?.message || 'Image upload failed')
                    } finally {
                      setUploadingImage(false)
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          <div>
            <Label>Link URL</Label>
            <Input
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="/c/led-panel-lights"
            />
          </div>
        </div>
        <Button type="submit" variant="navy" disabled={saveMutation.isPending}>
          {saveMutation.isPending ? 'Saving...' : editingId ? 'Update Offer' : 'Add Offer'}
        </Button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map((b) => (
          <div
            key={b.id}
            className="bg-nvc-navy text-white rounded-xl p-5 flex items-center justify-between gap-4 shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-white shrink-0">
                <Image
                  src={b.image_url || '/images/products/panel-conceal-alu.jpg'}
                  alt={b.title}
                  fill
                  className="object-contain p-1"
                  sizes="56px"
                />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] px-2 py-0.5 bg-nvc-gold text-nvc-navy rounded font-semibold">
                  {b.position === 'home_offer' ? 'Offers Carousel' : b.position}
                </span>
                <h4 className="font-manrope font-bold text-sm mt-1 line-clamp-2">{b.title}</h4>
                <p className="text-xs text-white/60 truncate">{b.link_url}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="text-xs text-nvc-navy bg-white"
                onClick={() =>
                  toggleMutation.mutate({ id: b.id, is_active: b.is_active ? 0 : 1 })
                }
              >
                {b.is_active ? 'Active' : 'Hidden'}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-white hover:text-nvc-gold"
                onClick={() => {
                  setEditingId(b.id)
                  setTitle(b.title)
                  setImageUrl(b.image_url)
                  setLinkUrl(b.link_url || '/search')
                  setPosition(b.position)
                }}
              >
                <Pencil className="w-4 h-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-red-300 hover:text-red-400"
                onClick={() => deleteMutation.mutate(b.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
