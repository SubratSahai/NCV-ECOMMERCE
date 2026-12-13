'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Award, ExternalLink, FileText, Image as ImageIcon, Plus, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import { uploadAdminAssetFile } from '@/lib/upload'
import { CertificateItem, useSiteSettings } from '@/lib/queries/settings'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const CERTIFICATE_CATEGORIES = [
  'Quality & BIS',
  'Government Registration',
  'Housing & Municipal Approvals',
  'Indian Railways',
  'Other',
]

export default function AdminCertificatesPage() {
  const qc = useQueryClient()
  const { data: settings } = useSiteSettings()
  const certificates = settings.certificates || []

  const [title, setTitle] = useState('')
  const [issuer, setIssuer] = useState('')
  const [referenceNo, setReferenceNo] = useState('')
  const [issueDate, setIssueDate] = useState('')
  const [category, setCategory] = useState(CERTIFICATE_CATEGORIES[0])
  const [fileUrl, setFileUrl] = useState('')
  const [fileType, setFileType] = useState<'pdf' | 'image'>('pdf')
  const [uploading, setUploading] = useState(false)

  const saveCertificatesMutation = useMutation({
    mutationFn: async (nextCertificates: CertificateItem[]) => {
      await api.put('/admin/settings', { certificates: nextCertificates })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['site-settings'] })
    },
    onError: () => toast.error('Failed to update certificates'),
  })

  const handleFileUpload = async (file?: File) => {
    if (!file) return
    setUploading(true)
    try {
      const res = await uploadAdminAssetFile(file)
      setFileUrl(res.url)
      setFileType(res.file_type)
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '))
      }
      toast.success('Certificate file uploaded! Fill details and click Add Certificate.')
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to upload certificate file')
    } finally {
      setUploading(false)
    }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !fileUrl.trim()) {
      toast.error('Please provide a certificate title and upload or enter a file URL.')
      return
    }
    const newItem: CertificateItem = {
      id: `cert-${Date.now()}`,
      title: title.trim(),
      issuer: issuer.trim() || undefined,
      reference_no: referenceNo.trim() || undefined,
      issue_date: issueDate.trim() || undefined,
      category: category || 'Other',
      file_url: fileUrl.trim(),
      file_type: fileUrl.trim().toLowerCase().endsWith('.pdf') ? 'pdf' : fileType,
    }
    await saveCertificatesMutation.mutateAsync([newItem, ...certificates])
    setTitle('')
    setIssuer('')
    setReferenceNo('')
    setIssueDate('')
    setFileUrl('')
    toast.success('Certificate added and published to About Us page!')
  }

  const handleDelete = async (id: string) => {
    const next = certificates.filter((c) => c.id !== id)
    await saveCertificatesMutation.mutateAsync(next)
    toast.success('Certificate deleted from storefront')
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-manrope font-bold text-nvc-navy flex items-center gap-2.5">
          <Award className="w-7 h-7 text-nvc-gold" />
          <span>Certificates &amp; Approvals ({certificates.length})</span>
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Add or remove PDF/image certificates shown under the Certifications section on the About Us page.
        </p>
      </div>

      {/* Add New Certificate Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4"
      >
        <h2 className="font-manrope font-bold text-lg text-nvc-navy flex items-center gap-2">
          <Plus className="w-5 h-5 text-nvc-gold" />
          Add New Certificate
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Certificate Title *</Label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. BIS CRS Licence — LED Luminaires"
              className="mt-1"
            />
          </div>
          <div>
            <Label>Issuing Authority</Label>
            <Input
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
              placeholder="e.g. Bureau of Indian Standards"
              className="mt-1"
            />
          </div>
          <div>
            <Label>Certificate / Reference No.</Label>
            <Input
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              placeholder="e.g. R-71052329"
              className="mt-1"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Date / Validity</Label>
              <Input
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                placeholder="e.g. 25 Nov 2026"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Category</Label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {CERTIFICATE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6">
            <Label>Certificate File URL (PDF or Image) *</Label>
            <Input
              required
              value={fileUrl}
              onChange={(e) => {
                setFileUrl(e.target.value)
                if (e.target.value.toLowerCase().endsWith('.pdf')) setFileType('pdf')
              }}
              placeholder="/certificates/uploads/my-cert.pdf or upload button ->"
              className="mt-1"
            />
          </div>
          <div className="md:col-span-3">
            <Label>File Type</Label>
            <select
              value={fileType}
              onChange={(e) => setFileType(e.target.value as 'pdf' | 'image')}
              className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="pdf">PDF Document</option>
              <option value="image">Image (JPG / PNG / WEBP)</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <label className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md bg-nvc-navy text-white text-xs font-semibold cursor-pointer hover:bg-[#16335b] transition-colors">
              <Upload className="w-4 h-4 text-nvc-gold" />
              <span>{uploading ? 'Uploading...' : 'Upload PDF / Photo'}</span>
              <input
                type="file"
                accept="application/pdf,image/png,image/jpeg,image/webp,image/gif"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  void handleFileUpload(file)
                }}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="gold" disabled={saveCertificatesMutation.isPending}>
            <Plus className="w-4 h-4 mr-1" />
            {saveCertificatesMutation.isPending ? 'Saving...' : 'Add Certificate'}
          </Button>
        </div>
      </form>

      {/* Certificates List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {certificates.length === 0 ? (
          <div className="md:col-span-2 bg-white rounded-xl p-10 text-center text-sm text-gray-500 border border-gray-100">
            No certificates added yet. Upload a PDF or image above.
          </div>
        ) : (
          certificates.map((cert) => (
            <div
              key={cert.id}
              className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-11 h-11 rounded-lg bg-nvc-navy/5 text-nvc-navy flex items-center justify-center shrink-0">
                  {cert.file_type === 'image' ? (
                    <ImageIcon className="w-5 h-5 text-nvc-blue" />
                  ) : (
                    <FileText className="w-5 h-5 text-nvc-gold" />
                  )}
                </div>
                <div className="min-w-0 space-y-1">
                  {cert.category && (
                    <span className="inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-nvc-navy text-nvc-gold">
                      {cert.category}
                    </span>
                  )}
                  <h3 className="font-manrope font-bold text-sm text-nvc-navy leading-snug">
                    {cert.title}
                  </h3>
                  {cert.issuer && <p className="text-xs text-gray-600">{cert.issuer}</p>}
                  <p className="text-[11px] text-gray-400">
                    {[cert.reference_no, cert.issue_date].filter(Boolean).join(' · ')}
                  </p>
                  <a
                    href={cert.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-nvc-blue hover:underline pt-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Preview Certificate
                  </a>
                </div>
              </div>

              <button
                type="button"
                disabled={saveCertificatesMutation.isPending}
                onClick={() => void handleDelete(cert.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                aria-label={`Delete ${cert.title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
