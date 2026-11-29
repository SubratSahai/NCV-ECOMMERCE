'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export default function AccountReturnsPage() {
  const [orderNumber, setOrderNumber] = useState('')
  const [reason, setReason] = useState('Damaged in transit')
  const [details, setDetails] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderNumber.trim()) {
      toast.error('Please enter your Order Number')
      return
    }
    setSubmitted(true)
    toast.success('Return request submitted. Our support team will contact you.')
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h1 className="text-2xl font-manrope font-bold text-nvc-navy mb-2">
        Return &amp; Replacement Request
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Submit a return or warranty replacement request for an eligible order.
      </p>

      {submitted ? (
        <div className="p-6 bg-green-50 border border-green-200 rounded-xl text-center space-y-2">
          <p className="font-semibold text-green-800">
            Return Request Logged for Order {orderNumber}
          </p>
          <p className="text-sm text-green-700">
            Our quality assurance team will review your request within 24 hours.
          </p>
          <Button variant="outline" onClick={() => setSubmitted(false)}>
            Submit Another Request
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
          <div>
            <Label htmlFor="orderNumber">Order Number *</Label>
            <Input
              id="orderNumber"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. NVC-104291"
              required
            />
          </div>

          <div>
            <Label htmlFor="reason">Reason for Return *</Label>
            <select
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="Damaged in transit">Damaged in transit</option>
              <option value="Wrong product delivered">Wrong product delivered</option>
              <option value="Defective / Not working">Defective / Not working</option>
              <option value="Warranty claim">Warranty claim</option>
            </select>
          </div>

          <div>
            <Label htmlFor="details">Additional Details</Label>
            <textarea
              id="details"
              rows={4}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe the issue..."
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>

          <Button type="submit" variant="navy">
            Submit Return Request
          </Button>
        </form>
      )}
    </div>
  )
}
