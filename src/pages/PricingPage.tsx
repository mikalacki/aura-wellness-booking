import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { categoryLabels } from '../data/mockServices'
import { getActiveServices } from '../services/servicesService'
import type { Service } from '../types'

export function PricingPage() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getActiveServices()
      .then((data) => setServices(data))
      .catch(() => setError('Could not load pricing menu. Check Firestore connection.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">Pricing Menu</h1>
        <p className="mt-2 text-stone-600">Transparent pricing with no hidden fees.</p>
      </div>

      {error && (
        <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>
      )}

      <div className="mt-10 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-stone-500">Loading pricing menu...</div>
        ) : services.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            No active services available yet.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {services.map((service) => (
              <div key={service.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div>
                  <p className="font-semibold text-stone-900">{service.name}</p>
                  <p className="text-xs text-stone-500">
                    {categoryLabels[service.category]} · {service.durationMinutes} min
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-lg font-bold text-emerald-700">€{service.priceEur}</span>
                  <Link
                    to={`/booking?service=${service.id}`}
                    className="rounded-lg border border-emerald-700 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50"
                  >
                    Book
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
