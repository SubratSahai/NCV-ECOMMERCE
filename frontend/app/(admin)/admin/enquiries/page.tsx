'use client'

import { useState } from 'react'

type Stage = 'New' | 'Quoted' | 'Negotiation' | 'Won'

interface EnquiryCard {
  id: number
  company: string
  type: string
  stage: Stage
}

const initialCards: EnquiryCard[] = [
  { id: 1, company: 'Tata Projects Pune', type: 'Project Enquiry', stage: 'New' },
  { id: 2, company: 'Shree Sai Electricals', type: 'Dealer Application', stage: 'Quoted' },
  { id: 3, company: 'Chakan Logistics Park', type: 'Bulk High Bay', stage: 'Negotiation' },
  { id: 4, company: 'Metro Infra Corp', type: 'Street Lights RFQ', stage: 'Won' },
]

const stages: Stage[] = ['New', 'Quoted', 'Negotiation', 'Won']

export default function AdminEnquiriesKanbanPage() {
  const [cards, setCards] = useState(initialCards)

  const moveStage = (id: number, stage: Stage) => {
    setCards(cards.map((c) => (c.id === id ? { ...c, stage } : c)))
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-manrope font-bold text-nvc-navy">
        Enquiry Pipeline (Kanban)
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stages.map((stage) => (
          <div key={stage} className="bg-white rounded-xl p-4 shadow-sm space-y-3">
            <h2 className="font-manrope font-bold text-nvc-navy border-b pb-2">
              {stage} ({cards.filter((c) => c.stage === stage).length})
            </h2>
            <div className="space-y-3">
              {cards
                .filter((c) => c.stage === stage)
                .map((card) => (
                  <div key={card.id} className="p-3 rounded-lg border bg-nvc-grey/50 space-y-2">
                    <p className="font-semibold text-sm text-nvc-navy">{card.company}</p>
                    <p className="text-xs text-gray-500">{card.type}</p>
                    <select
                      value={card.stage}
                      onChange={(e) => moveStage(card.id, e.target.value as Stage)}
                      className="w-full text-xs border rounded px-2 py-1 bg-white"
                    >
                      {stages.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
