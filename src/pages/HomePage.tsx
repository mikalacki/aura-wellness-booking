import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, Clock, ShieldCheck, ArrowRight } from 'lucide-react'
import { getActiveServices } from '../services/servicesService'
import type { Service } from '../types'

export function HomePage() {
  const [featured, setFeatured] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getActiveServices()
      .then((data) => setFeatured(data.slice(0, 3)))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <section className="bg-gradient-to-b from-emerald-50/70 to-white py-20">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-800">
            Wellness & Spa Sanctuary
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
            Restore Balance Through Mindful Care & Luxury Rituals
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-stone-600 sm:text-lg">
            Book massages, facials, and full-day spa experiences online in seconds. Real-time availability with instant confirmation.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/booking"
              className="rounded-full bg-emerald-700 px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-800"
            >
              Book an Appointment
            </Link>
            <Link
              to="/services"
              className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <CalendarCheck className="h-6 w-6 text-emerald-700" />
            <h3 className="mt-3 font-semibold text-stone-900">Easy Online Booking</h3>
            <p className="mt-1 text-sm text-stone-600">Pick your treatment, date, and available time slot in under a minute.</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <Clock className="h-6 w-6 text-emerald-700" />
            <h3 className="mt-3 font-semibold text-stone-900">Flexible Hours</h3>
            <p className="mt-1 text-sm text-stone-600">Open every day from 09:00 to 21:00 to fit your schedule effortlessly.</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <ShieldCheck className="h-6 w-6 text-emerald-700" />
            <h3 className="mt-3 font-semibold text-stone-900">Certified Therapists</h3>
            <p className="mt-1 text-sm text-stone-600">Experienced specialists using natural, skin-friendly organic oils.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">Popular Treatments</h2>
            <p className="mt-1 text-sm text-stone-600">Guest favorites chosen for deep relaxation.</p>
          </div>
          <Link to="/services" className="hidden items-center gap-1 text-sm font-medium text-emerald-700 hover:underline sm:flex">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-48 animate-pulse rounded-2xl border border-stone-200 bg-stone-100" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <p className="mt-6 text-sm text-stone-500">
            No active treatments found yet. Add services in the Admin panel.
          </p>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {featured.map((service) => (
              <div key={service.id} className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                <div>
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span>{service.durationMinutes} min</span>
                    <span className="font-semibold text-emerald-700">€{service.priceEur}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-semibold text-stone-900">{service.name}</h3>
                  <p className="mt-2 text-sm text-stone-600">{service.description}</p>
                </div>
                <Link
                  to={`/booking?service=${service.id}`}
                  className="mt-5 inline-flex items-center justify-center rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-stone-800"
                >
                  Book this treatment
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
