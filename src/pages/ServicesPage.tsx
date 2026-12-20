import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { categoryLabels, mockServices } from '../data/mockServices'
import type { ServiceCategory } from '../types'

const categories: Array<'all' | ServiceCategory> = [
  'all',
  'massage',
  'facial',
  'spa',
  'body-treatment',
]

export function ServicesPage() {
  const [selected, setSelected] = useState<'all' | ServiceCategory>('all')

  const filtered =
    selected === 'all'
      ? mockServices
      : mockServices.filter((s) => s.category === selected)

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">Our Services</h1>
        <p className="mt-2 text-stone-600">
          Choose from curated wellness treatments designed to soothe your body and mind.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelected(cat)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              selected === cat
                ? 'bg-emerald-700 text-white'
                : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
            }`}
          >
            {cat === 'all' ? 'All Treatments' : categoryLabels[cat]}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((service) => (
          <div key={service.id} className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div>
              <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                {categoryLabels[service.category]}
              </span>
              <h2 className="mt-3 text-lg font-semibold text-stone-900">{service.name}</h2>
              <p className="mt-2 text-sm text-stone-600">{service.description}</p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
              <div className="flex items-center gap-1 text-sm text-stone-500">
                <Clock className="h-4 w-4" />
                {service.durationMinutes} min
              </div>
              <div className="flex items-center gap-3">
                <span className="text-lg font-bold text-stone-900">€{service.priceEur}</span>
                <Link
                  to={`/booking?service=${service.id}`}
                  className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
                >
                  Book
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
