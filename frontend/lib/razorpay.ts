import api from '@/lib/api'

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void
      on: (event: string, cb: (resp: unknown) => void) => void
    }
  }
}

export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true)
      return
    }
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    )
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true })
      existing.addEventListener('error', () => resolve(false), { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export async function runRazorpayCheckoutForOrder(params: {
  orderId: string
  orderNumber: string
  prefill: { name?: string; email?: string; contact?: string }
  onDismiss?: () => void
}): Promise<{ paymentId: string }> {
  const sdkLoaded = await loadRazorpayScript()
  if (!sdkLoaded || !window.Razorpay) {
    throw new Error('Could not load Razorpay Checkout SDK. Check your internet connection.')
  }

  const rzpRes = await api.post('/payments/razorpay/create-order', {
    order_id: params.orderId,
  })
  const rzp = rzpRes.data?.data

  return new Promise<{ paymentId: string }>((resolve, reject) => {
    const rzpInstance = new window.Razorpay!({
      key: rzp.key_id,
      amount: rzp.amount,
      currency: rzp.currency || 'INR',
      name: 'LUCASTA LED LIGHTS (NVC)',
      description: `Order ${params.orderNumber}`,
      order_id: rzp.razorpay_order_id,
      prefill: {
        name: params.prefill.name || '',
        email: params.prefill.email || '',
        contact: params.prefill.contact || '',
      },
      theme: { color: '#0B1F3A' },
      handler: async (response: Record<string, string>) => {
        try {
          await api.post('/payments/razorpay/verify', {
            order_id: params.orderId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          })
          resolve({ paymentId: response.razorpay_payment_id })
        } catch (err) {
          reject(err)
        }
      },
      modal: {
        ondismiss: () => {
          params.onDismiss?.()
          reject(new Error('PAYMENT_DISMISSED'))
        },
      },
    })

    rzpInstance.on('payment.failed', (resp: unknown) => {
      const desc =
        (resp as { error?: { description?: string } })?.error?.description ||
        'Payment failed. Please retry.'
      reject(new Error(desc))
    })

    rzpInstance.open()
  })
}
