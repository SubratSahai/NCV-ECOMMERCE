'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export default function AdminBlogEditorPage() {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Lighting Tips')
  const [content, setContent] = useState('')

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success(`Article "${title}" published!`)
    setTitle('')
    setContent('')
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-manrope font-bold text-nvc-navy">Blog Editor</h1>
      <form onSubmit={handlePublish} className="bg-white rounded-xl p-6 shadow-sm space-y-4 max-w-3xl">
        <div>
          <Label>Article Title *</Label>
          <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter blog headline" />
        </div>
        <div>
          <Label>Category</Label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option>Lighting Tips</option>
            <option>Education</option>
            <option>Brand Story</option>
          </select>
        </div>
        <div>
          <Label>Content *</Label>
          <textarea
            rows={8}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            placeholder="Write article content in Markdown..."
          />
        </div>
        <Button type="submit" variant="navy">Publish Article</Button>
      </form>
    </div>
  )
}
