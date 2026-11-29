import type { Metadata } from 'next'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

export const metadata: Metadata = {
  title: 'Frequently Asked Questions | NVC',
}

const faqs = [
  {
    q: 'Why do products show "Price on Request"?',
    a: 'As a B2B and B2C electrical & lighting supplier, pricing varies by order volume, wattage variant, and delivery location. Add items to your cart or submit an RFQ to receive an instant formal quote.',
  },
  {
    q: 'Do you provide GST Tax Invoices for B2B purchases?',
    a: 'Yes! You can enter your 15-digit GSTIN and registered company name during checkout or when submitting a quote request to claim full GST input tax credit.',
  },
  {
    q: 'What is the warranty on LUCASTA LED products?',
    a: 'Standard LUCASTA LED lighting products carry a 1-year to 2-year manufacturer warranty depending on the product series (indoor vs. heavy-duty industrial/street lights).',
  },
  {
    q: 'Can I request samples before placing a bulk order?',
    a: 'Yes, corporate buyers, contractors, and prospective dealers can request product evaluation samples via our Business Enquiry or Contact page.',
  },
  {
    q: 'What is your typical dispatch timeline?',
    a: 'In-stock items are dispatched from our Pune warehouse within 24–48 business hours. Pan-India delivery takes 3–7 business days depending on PIN code.',
  },
]

export default function FAQPage() {
  return (
    <div className="bg-nvc-grey min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm">
          <h1 className="text-3xl font-manrope font-bold text-nvc-navy mb-2">
            Frequently Asked Questions
          </h1>
          <p className="text-sm text-gray-600 mb-6">
            Everything you need to know about ordering, GST billing, and warranties at NVC.
          </p>

          <Accordion type="single" collapsible className="w-full">
            {faqs.map((item, idx) => (
              <AccordionItem key={idx} value={`item-${idx}`}>
                <AccordionTrigger className="text-left font-manrope font-semibold text-nvc-navy">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 leading-relaxed">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  )
}
