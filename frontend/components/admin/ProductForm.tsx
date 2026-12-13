'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Upload } from 'lucide-react'
import api from '@/lib/api'
import { uploadAdminImageFile } from '@/lib/upload'
import { slugify } from '@/lib/utils'

export interface AdminProduct {
  id: string
  brand_id: string
  category_id: string
  category_name?: string
  name: string
  slug: string
  sku: string | null
  short_description: string | null
  description: string | null
  price: number | null
  mrp: number | null
  wattage: number | null
  warranty_months: number | null
  application?: string | null
  primary_image?: string | null
  is_featured?: number
  is_best_seller?: number
  is_new?: number
  is_trending?: number
}

export interface CategoryOption {
  id: string
  name: string
  slug: string
}

const UPLOADED_IMAGES = [
  { label: 'Aluminium Conceal Panel', value: '/images/products/panel-conceal-alu.jpg' },
  { label: 'Aluminium Surface Panel', value: '/images/products/panel-surface-alu.jpg' },
  { label: 'PVC Backlit Panel', value: '/images/products/panel-pvc-backlit.jpg' },
  { label: 'T5 LED Batten', value: '/images/products/batten-t5.jpg' },
  { label: 'LED Bulb (A-Type)', value: '/images/products/bulb-a-type.jpg' },
  { label: 'LED Bulb 20W', value: '/images/products/bulb-20w.jpg' },
  { label: 'High-Wattage LED Bulb', value: '/images/products/bulb-high-watt.jpg' },
  { label: 'LED Emergency Bulb', value: '/images/products/bulb-emergency.jpg' },
  { label: 'COB-MOV (Metal)', value: '/images/products/cob-mov-metal.jpg' },
  { label: 'COB-FIX (Metal)', value: '/images/products/cob-fix-metal.jpg' },
  { label: 'Delta Rose Gold COB', value: '/images/products/cob-delta-rose.jpg' },
  { label: 'Delta Rose Gold & Silver COB', value: '/images/products/cob-delta-dual.jpg' },
  { label: 'COB-MOV PC', value: '/images/products/cob-pc.jpg' },
  { label: 'Flood Light Back-Choke', value: '/images/products/flood-back-chowk.jpg' },
  { label: 'RGB Floodlight', value: '/images/products/flood-rgb.jpg' },
  { label: 'Flood Light (Glass)', value: '/images/products/flood-glass.jpg' },
  { label: 'Flood Light (Shine Line)', value: '/images/products/flood-shine-line.jpg' },
  { label: 'Lens Flood Light (Deluxe)', value: '/images/products/flood-lens-deluxe.jpg' },
  { label: 'Lens Flood Light (DOB)', value: '/images/products/flood-lens-dob.jpg' },
  { label: 'Street Light (Lens Type)', value: '/images/products/street-light.jpg' },
  { label: 'High Bay Light (Lens)', value: '/images/products/high-bay.jpg' },
  { label: 'LED Foot Lamp', value: '/images/products/foot-lamp.jpg' },
  { label: 'LED Bulk Head', value: '/images/products/bulk-head.jpg' },
  { label: 'Accessories / Mounting Bracket', value: '/images/products/street-bracket.jpg' },
]

interface ProductFormProps {
  editingProduct?: AdminProduct | null
  categories: CategoryOption[]
  defaultBrandId: string
  onSaved?: () => void
  onCancelEdit?: () => void
}

export function ProductForm({
  editingProduct,
  categories,
  defaultBrandId,
  onSaved,
  onCancelEdit,
}: ProductFormProps) {
  const [name, setName] = useState('')
  const [sku, setSku] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [price, setPrice] = useState('')
  const [mrp, setMrp] = useState('')
  const [wattage, setWattage] = useState('')
  const [warrantyMonths, setWarrantyMonths] = useState('24')
  const [imageUrl, setImageUrl] = useState('/images/products/panel-conceal-alu.jpg')
  const [shortDesc, setShortDesc] = useState('')
  const [description, setDescription] = useState('')
  const [application, setApplication] = useState('')
  const [isFeatured, setIsFeatured] = useState(false)
  const [isBestSeller, setIsBestSeller] = useState(false)
  const [isNew, setIsNew] = useState(false)
  const [isTrending, setIsTrending] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name ?? '')
      setSku(editingProduct.sku ?? '')
      setCategoryId(editingProduct.category_id ?? categories[0]?.id ?? '')
      setPrice(editingProduct.price != null ? String(editingProduct.price) : '')
      setMrp(editingProduct.mrp != null ? String(editingProduct.mrp) : '')
      setWattage(editingProduct.wattage != null ? String(editingProduct.wattage) : '')
      setWarrantyMonths(
        editingProduct.warranty_months != null ? String(editingProduct.warranty_months) : '24'
      )
      setImageUrl(editingProduct.primary_image ?? '/images/products/panel-conceal-alu.jpg')
      setShortDesc(editingProduct.short_description ?? '')
      setDescription(editingProduct.description ?? '')
      setApplication(editingProduct.application ?? '')
      setIsFeatured(Boolean(editingProduct.is_featured))
      setIsBestSeller(Boolean(editingProduct.is_best_seller))
      setIsNew(Boolean(editingProduct.is_new))
      setIsTrending(Boolean(editingProduct.is_trending))
    } else {
      setName('')
      setSku('')
      setCategoryId(categories[0]?.id ?? '')
      setPrice('')
      setMrp('')
      setWattage('')
      setWarrantyMonths('24')
      setImageUrl('/images/products/panel-conceal-alu.jpg')
      setShortDesc('')
      setDescription('')
      setApplication('')
      setIsFeatured(false)
      setIsBestSeller(false)
      setIsNew(false)
      setIsTrending(false)
    }
  }, [editingProduct, categories])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!categoryId && !categories[0]?.id) {
      toast.error('Please select a category')
      return
    }
    setSaving(true)
    try {
      const parsedPrice = price.trim() !== '' ? Number(price) : null
      const parsedMrp = mrp.trim() !== '' ? Number(mrp) : null
      const parsedWattage = wattage.trim() !== '' ? Number(wattage) : undefined
      const parsedWarranty = warrantyMonths.trim() !== '' ? Number(warrantyMonths) : 24

      const payload = {
        brand_id: editingProduct?.brand_id || defaultBrandId,
        category_id: categoryId || categories[0]?.id,
        name: name.trim(),
        slug: editingProduct?.slug || slugify(`${name}-${sku || Date.now()}`),
        sku: sku.trim() || undefined,
        price: parsedPrice,
        mrp: parsedMrp,
        placeholder_price: parsedPrice != null ? 0 : 1,
        wattage: parsedWattage,
        warranty_months: parsedWarranty,
        short_description: shortDesc.trim() || undefined,
        description: description.trim() || undefined,
        application: application.trim() || undefined,
        is_featured: isFeatured ? 1 : 0,
        is_best_seller: isBestSeller ? 1 : 0,
        is_new: isNew ? 1 : 0,
        is_trending: isTrending ? 1 : 0,
        image_url: imageUrl.trim() || undefined,
      }

      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, payload)
        toast.success(`Updated "${name}"`)
      } else {
        await api.post('/products', payload)
        toast.success(`Created "${name}"`)
      }

      onSaved?.()
      if (!editingProduct) {
        setName('')
        setSku('')
        setPrice('')
        setMrp('')
        setWattage('')
        setShortDesc('')
        setDescription('')
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to save product'
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-sm space-y-4 border border-gray-100">
      <div className="flex items-center justify-between">
        <h3 className="font-manrope font-bold text-lg text-nvc-navy">
          {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Product'}
        </h3>
        {editingProduct && onCancelEdit && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancelEdit}>
            Cancel Edit
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label>Product Name *</Label>
          <Input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="6W LED Aluminium Conceal Panel Light"
          />
        </div>
        <div>
          <Label>Item Code / SKU *</Label>
          <Input
            required
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="LP01R/S/06W"
          />
        </div>
        <div>
          <Label>Category</Label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label>Dealer Price / DLP (₹, incl. GST)</Label>
          <Input
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Leave blank for Price on Request"
          />
        </div>
        <div>
          <Label>MRP (₹)</Label>
          <Input
            type="number"
            step="0.01"
            value={mrp}
            onChange={(e) => setMrp(e.target.value)}
            placeholder="300.00"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label>Wattage (W)</Label>
            <Input
              type="number"
              step="0.1"
              value={wattage}
              onChange={(e) => setWattage(e.target.value)}
              placeholder="15"
            />
          </div>
          <div>
            <Label>Warranty (Months)</Label>
            <Input
              type="number"
              value={warrantyMonths}
              onChange={(e) => setWarrantyMonths(e.target.value)}
              placeholder="24"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-4">
          <Label>Choose Built-in Product Image</Label>
          <select
            value={UPLOADED_IMAGES.some((i) => i.value === imageUrl) ? imageUrl : ''}
            onChange={(e) => {
              if (e.target.value) setImageUrl(e.target.value)
            }}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">-- Select from gallery or upload --</option>
            {UPLOADED_IMAGES.map((img) => (
              <option key={img.value} value={img.value}>
                {img.label}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-5">
          <Label>Or Image URL</Label>
          <Input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="/images/products/panel-conceal-alu.jpg"
          />
        </div>
        <div className="md:col-span-3 flex items-center gap-3">
          {imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt="Product preview"
              className="w-10 h-10 rounded-md object-cover border border-gray-200 shrink-0"
            />
          )}
          <label className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-md bg-nvc-navy text-white text-xs font-semibold cursor-pointer hover:bg-[#16335b] transition-colors">
            <Upload className="w-3.5 h-3.5 text-nvc-gold" />
            <span>{uploadingImage ? 'Uploading...' : 'Upload Photo'}</span>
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
                  toast.success('Photo uploaded! Click Update/Add Product to save.')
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label>Short Description</Label>
          <Input
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            placeholder="Concise summary shown on product page"
          />
        </div>
        <div>
          <Label>Full Description &amp; Warranty Notes</Label>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="DLP inclusive of GST, warranty & delivery terms"
          />
        </div>
        <div>
          <Label>Applications (comma-separated)</Label>
          <Input
            value={application}
            onChange={(e) => setApplication(e.target.value)}
            placeholder="Home, Office, Warehouse, Outdoor"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-5 pt-1 text-sm">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="rounded" />
          <span className="font-medium text-nvc-navy">Featured</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={isBestSeller} onChange={(e) => setIsBestSeller(e.target.checked)} className="rounded" />
          <span className="font-medium text-nvc-navy">Best Seller</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={isNew} onChange={(e) => setIsNew(e.target.checked)} className="rounded" />
          <span className="font-medium text-nvc-navy">New Arrival</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={isTrending} onChange={(e) => setIsTrending(e.target.checked)} className="rounded" />
          <span className="font-medium text-nvc-navy">Trending</span>
        </label>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <Button type="submit" variant="navy" disabled={saving}>
          {saving ? 'Saving...' : editingProduct ? 'Update Product' : 'Add Product'}
        </Button>
      </div>
    </form>
  )
}
