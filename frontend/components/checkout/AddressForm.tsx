'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import type { Address } from '@/types'

const addressSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Valid 10-digit mobile number required'),
  line1: z.string().min(5, 'Address line 1 is required'),
  line2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^[0-9]{6}$/, 'Valid 6-digit PIN code required'),
  country: z.string().default('India'),
})

type AddressFormValues = z.infer<typeof addressSchema>

interface AddressFormProps {
  defaultValues?: Partial<Address>
  onSubmit: (data: Address) => void
  submitLabel?: string
}

export function AddressForm({
  defaultValues,
  onSubmit,
  submitLabel = 'Continue',
}: AddressFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      country: 'India',
      ...defaultValues,
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="full_name">Full Name *</Label>
          <Input id="full_name" {...register('full_name')} placeholder="Rajesh Sharma" />
          {errors.full_name && (
            <p className="text-xs text-red-500 mt-1">{errors.full_name.message}</p>
          )}
        </div>
        <div>
          <Label htmlFor="phone">Mobile Number *</Label>
          <Input id="phone" {...register('phone')} placeholder="9876543210" />
          {errors.phone && (
            <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="line1">Address Line 1 *</Label>
        <Input
          id="line1"
          {...register('line1')}
          placeholder="Building, Street, Area"
        />
        {errors.line1 && (
          <p className="text-xs text-red-500 mt-1">{errors.line1.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="line2">Address Line 2 (Optional)</Label>
        <Input id="line2" {...register('line2')} placeholder="Landmark, Suite" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="city">City *</Label>
          <Input id="city" {...register('city')} placeholder="Pune" />
          {errors.city && (
            <p className="text-xs text-red-500 mt-1">{errors.city.message}</p>
          )}
        </div>
        <div>
          <Label htmlFor="state">State *</Label>
          <Input id="state" {...register('state')} placeholder="Maharashtra" />
          {errors.state && (
            <p className="text-xs text-red-500 mt-1">{errors.state.message}</p>
          )}
        </div>
        <div>
          <Label htmlFor="pincode">PIN Code *</Label>
          <Input id="pincode" {...register('pincode')} placeholder="411001" />
          {errors.pincode && (
            <p className="text-xs text-red-500 mt-1">{errors.pincode.message}</p>
          )}
        </div>
      </div>

      <Button type="submit" variant="navy" className="w-full md:w-auto">
        {submitLabel}
      </Button>
    </form>
  )
}
