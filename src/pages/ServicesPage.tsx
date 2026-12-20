import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { categoryLabels } from '../data/mockServices'
import { getActiveServices } from '../services/servicesService'
import type { Service, ServiceCategory } from '../types'

const categories: Array<'all' | ServiceCategory> = [
  'all',
  'massage',
  'facial',
  'spa',
  'body-treatment',
]

export function ServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<'all' | ServiceCategory>('all')

  useEffect(() => {
    getActiveServices()
      .then((data) => setServices(data))
      .catch(() => setError('Could not load services. Check Firestore rules and connection.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered =
    selected === 'all'
      ? services
      : services.filter((s) => s.category === selected)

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

      {error && (
        <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>
      )}

      {loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-52 animate-pulse rounded-2xl border border-stone-200 bg-stone-100" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="mt-8 text-sm text-stone-500">
          No treatments available in this category yet.
        </p>
      ) : (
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
      )}
    </div>
  )
}
