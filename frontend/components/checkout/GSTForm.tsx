'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

interface GSTFormProps {
  onNext: (data: { requiresGst: boolean; gstNumber: string; companyName: string }) => void
  onBack: () => void
}

export function GSTForm({ onNext, onBack }: GSTFormProps) {
  const [requiresGst, setRequiresGst] = useState(false)
  const [gstNumber, setGstNumber] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (requiresGst) {
      if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstNumber)) {
        setError('Please enter a valid 15-character GSTIN (e.g. 27AABCN1234F1Z5)')
        return
      }
      if (!companyName.trim()) {
        setError('Company name is required for GST invoice')
        return
      }
    }
    setError('')
    onNext({ requiresGst, gstNumber, companyName })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center gap-3 p-4 border rounded-lg bg-nvc-grey/50">
        <input
          type="checkbox"
          id="gst-toggle"
          checked={requiresGst}
          onChange={(e) => setRequiresGst(e.target.checked)}
          className="h-4 w-4 accent-nvc-blue rounded"
        />
        <Label htmlFor="gst-toggle" className="cursor-pointer font-medium text-nvc-navy">
          I want a GST Tax Invoice (for Business / B2B Input Credit)
        </Label>
      </div>

      {requiresGst && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg">
          <div>
            <Label htmlFor="gstNumber">GSTIN Number *</Label>
            <Input
              id="gstNumber"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
              placeholder="27AABCN1234F1Z5"
              maxLength={15}
            />
          </div>
          <div>
            <Label htmlFor="companyName">Registered Company Name *</Label>
            <Input
              id="companyName"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Acme Electricals Pvt Ltd"
            />
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button type="submit" variant="navy">
          Continue to Payment
        </Button>
      </div>
    </form>
  )
}
