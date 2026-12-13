'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { INDIA_STATES, INDIA_STATES_AND_CITIES } from '@/lib/indiaLocations'
import api from '@/lib/api'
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
  contactName?: string
  contactPhone?: string
  onSubmit: (data: Address) => void
  submitLabel?: string
}

export function AddressForm({
  defaultValues,
  contactName,
  contactPhone,
  onSubmit,
  submitLabel = 'Continue',
}: AddressFormProps) {
  const cleanContactPhone = (contactPhone || '').replace(/\D/g, '').slice(-10)
  const hasContactDetails = Boolean(contactName?.trim() && /^[0-9]{10}$/.test(cleanContactPhone))

  const [sameAsContact, setSameAsContact] = useState(
    hasContactDetails &&
      (!defaultValues?.full_name || defaultValues.full_name === contactName) &&
      (!defaultValues?.phone || defaultValues.phone === cleanContactPhone)
  )
  const [customCityMode, setCustomCityMode] = useState(false)

  const initialState =
    defaultValues?.state && INDIA_STATES.includes(defaultValues.state)
      ? defaultValues.state
      : 'Maharashtra'
  const initialCities = INDIA_STATES_AND_CITIES[initialState] ?? []
  const initialCity = defaultValues?.city || initialCities[0] || 'Pune'

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      country: 'India',
      state: initialState,
      city: initialCity,
      ...defaultValues,
      full_name: defaultValues?.full_name || contactName || '',
      phone: defaultValues?.phone || cleanContactPhone || '',
    },
  })

  const selectedState = watch('state')
  const selectedCity = watch('city')
  const pincodeValue = watch('pincode')

  const stateCities = INDIA_STATES_AND_CITIES[selectedState] ?? []

  useEffect(() => {
    if (sameAsContact && hasContactDetails) {
      setValue('full_name', contactName!.trim(), { shouldValidate: true })
      setValue('phone', cleanContactPhone, { shouldValidate: true })
    }
  }, [sameAsContact, hasContactDetails, contactName, cleanContactPhone, setValue])

  useEffect(() => {
    if (selectedState && stateCities.length > 0 && !customCityMode) {
      if (!stateCities.includes(selectedCity)) {
        setValue('city', stateCities[0], { shouldValidate: true })
      }
    }
  }, [selectedState, stateCities, selectedCity, customCityMode, setValue])

  // Auto-fill State & City when customer enters a valid 6-digit PIN code
  useEffect(() => {
    const cleanPin = (pincodeValue || '').replace(/\D/g, '')
    if (cleanPin.length !== 6) return

    let active = true
    ;(async () => {
      try {
        const localRes = await api.get('/delivery/check', { params: { pincode: cleanPin } })
        const d = localRes.data?.data
        if (active && d?.state && INDIA_STATES.includes(d.state)) {
          setValue('state', d.state, { shouldValidate: true })
          if (d.city) {
            const list = INDIA_STATES_AND_CITIES[d.state] ?? []
            setCustomCityMode(!list.includes(d.city))
            setValue('city', d.city, { shouldValidate: true })
          }
          return
        }
      } catch {
        // ignore local lookup miss
      }

      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`)
        const json = await res.json()
        const po = json?.[0]?.PostOffice?.[0]
        if (active && po?.State && INDIA_STATES.includes(po.State)) {
          setValue('state', po.State, { shouldValidate: true })
          const detectedCity = po.District || po.Block || po.Name
          if (detectedCity) {
            const list = INDIA_STATES_AND_CITIES[po.State] ?? []
            setCustomCityMode(!list.includes(detectedCity))
            setValue('city', detectedCity, { shouldValidate: true })
          }
        }
      } catch {
        // ignore external lookup error
      }
    })()

    return () => {
      active = false
    }
  }, [pincodeValue, setValue])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {hasContactDetails && (
        <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-3 space-y-2">
          <label className="flex items-center gap-2 text-xs font-medium text-nvc-navy cursor-pointer">
            <input
              type="checkbox"
              checked={sameAsContact}
              onChange={(e) => setSameAsContact(e.target.checked)}
              className="accent-nvc-blue rounded"
            />
            <span>
              Deliver to <strong>{contactName}</strong> ({cleanContactPhone}) from Step 1
            </span>
          </label>
        </div>
      )}

      {!sameAsContact && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="full_name">Recipient Full Name *</Label>
            <Input id="full_name" {...register('full_name')} placeholder="Rajesh Sharma" />
            {errors.full_name && (
              <p className="text-xs text-red-500 mt-1">{errors.full_name.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="phone">Recipient Mobile Number *</Label>
            <Input id="phone" {...register('phone')} placeholder="9876543210" />
            {errors.phone && (
              <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>
            )}
          </div>
        </div>
      )}

      <div>
        <Label htmlFor="line1">Address Line 1 *</Label>
        <Input
          id="line1"
          {...register('line1')}
          placeholder="Building, Flat / Office No., Street, Area"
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
          <Label htmlFor="pincode">PIN Code *</Label>
          <Input
            id="pincode"
            maxLength={6}
            {...register('pincode')}
            placeholder="411001"
          />
          {errors.pincode && (
            <p className="text-xs text-red-500 mt-1">{errors.pincode.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="state">State *</Label>
          <select
            id="state"
            {...register('state', {
              onChange: () => {
                setCustomCityMode(false)
              },
            })}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {INDIA_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          {errors.state && (
            <p className="text-xs text-red-500 mt-1">{errors.state.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="city">City *</Label>
          {!customCityMode && stateCities.length > 0 ? (
            <select
              id="city"
              value={stateCities.includes(selectedCity) ? selectedCity : '__custom__'}
              onChange={(e) => {
                if (e.target.value === '__custom__') {
                  setCustomCityMode(true)
                  setValue('city', '', { shouldValidate: false })
                } else {
                  setCustomCityMode(false)
                  setValue('city', e.target.value, { shouldValidate: true })
                }
              }}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {stateCities.map((ct) => (
                <option key={ct} value={ct}>
                  {ct}
                </option>
              ))}
              <option value="__custom__">Other City / Town (Type manually)</option>
            </select>
          ) : (
            <div className="flex gap-1.5">
              <Input id="city" {...register('city')} placeholder="Enter city or town" />
              {stateCities.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomCityMode(false)
                    setValue('city', stateCities[0], { shouldValidate: true })
                  }}
                  className="px-2 text-xs text-nvc-blue hover:underline shrink-0"
                >
                  List
                </button>
              )}
            </div>
          )}
          {errors.city && (
            <p className="text-xs text-red-500 mt-1">{errors.city.message}</p>
          )}
        </div>
      </div>

      <Button type="submit" variant="navy" className="w-full md:w-auto">
        {submitLabel}
      </Button>
    </form>
  )
}
