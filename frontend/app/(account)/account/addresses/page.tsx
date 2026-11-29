'use client'

import { useState } from 'react'
import { useAddresses, useSaveAddress } from '@/lib/queries/orders'
import { AddressForm } from '@/components/checkout/AddressForm'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { MapPin, Plus } from 'lucide-react'
import { toast } from 'sonner'
import type { Address } from '@/types'

export default function AccountAddressesPage() {
  const { data: addresses, isLoading } = useAddresses()
  const saveAddress = useSaveAddress()
  const [showForm, setShowForm] = useState(false)

  const handleSave = async (address: Address) => {
    try {
      await saveAddress.mutateAsync(address)
      toast.success('Address saved successfully')
      setShowForm(false)
    } catch {
      toast.error('Could not save address. Please try again.')
    }
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-manrope font-bold text-nvc-navy">
          Saved Addresses
        </h1>
        <Button
          variant="navy"
          size="sm"
          onClick={() => setShowForm((prev) => !prev)}
        >
          <Plus className="w-4 h-4 mr-1" />
          {showForm ? 'Cancel' : 'Add New Address'}
        </Button>
      </div>

      {showForm && (
        <div className="p-4 border rounded-xl bg-nvc-grey/40">
          <AddressForm onSubmit={handleSave} submitLabel="Save Address" />
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : !addresses || addresses.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          <MapPin className="w-10 h-10 mx-auto text-gray-300 mb-2" />
          <p>No saved addresses yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr, idx) => (
            <div key={addr.id ?? idx} className="border rounded-xl p-4 space-y-1">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-nvc-navy">{addr.full_name}</p>
                {addr.is_default && (
                  <span className="text-xs px-2 py-0.5 bg-blue-50 text-nvc-blue rounded-full font-medium">
                    Default
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600">{addr.line1}</p>
              {addr.line2 && <p className="text-sm text-gray-600">{addr.line2}</p>}
              <p className="text-sm text-gray-600">
                {addr.city}, {addr.state} - {addr.pincode}
              </p>
              <p className="text-xs text-gray-500 pt-1">Mobile: {addr.phone}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
