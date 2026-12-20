import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { CalendarDays, CheckCircle2, Clock } from 'lucide-react'
import {
  WORKING_HOURS,
  calculateEndTime,
  createBooking,
  getBookingsByDate,
} from '../services/bookingsService'
import { getActiveServices } from '../services/servicesService'
import { sendBookingEmail } from '../services/emailService'
import type { Booking, Service } from '../types'

function getTodayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function BookingPage() {
  const [searchParams] = useSearchParams()
  const preselectedId = searchParams.get('service') || ''

  const [services, setServices] = useState<Service[]>([])
  const [loadingServices, setLoadingServices] = useState(true)
  const [serviceId, setServiceId] = useState('')
  const [date, setDate] = useState(getTodayIso())
  const [startTime, setStartTime] = useState('')
  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [notes, setNotes] = useState('')

  const [dayBookings, setDayBookings] = useState<Booking[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submittedId, setSubmittedId] = useState('')

  useEffect(() => {
    getActiveServices()
      .then((data) => {
        setServices(data)
        if (data.length > 0) {
          const match = data.find((s) => s.id === preselectedId)
          setServiceId(match ? match.id : data[0].id)
        }
      })
      .catch(() => {
        setError('Could not load treatments. Check Firestore rules and connection.')
      })
      .finally(() => setLoadingServices(false))
  }, [preselectedId])

  const selectedService = services.find((s) => s.id === serviceId) ?? services[0]

  useEffect(() => {
    let active = true
    setLoadingSlots(true)
    setError('')
    setStartTime('')

    getBookingsByDate(date)
      .then((data) => {
        if (active) setDayBookings(data)
      })
      .catch(() => {
        if (active) setError('Could not load available slots. Check Firestore rules and .env config.')
      })
      .finally(() => {
        if (active) setLoadingSlots(false)
      })

    return () => {
      active = false
    }
  }, [date])

  const bookedSlots = new Set(
    dayBookings
      .filter((b) => b.status !== 'cancelled')
      .map((b) => b.startTime),
  )

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!selectedService) {
      setError('No treatment selected.')
      return
    }
    if (!startTime) {
      setError('Please select a time slot.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const id = await createBooking({
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim(),
        clientPhone: clientPhone.trim(),
        date,
        startTime,
        endTime: calculateEndTime(startTime, selectedService.durationMinutes),
        notes: notes.trim() || undefined,
      })

      try {
        await sendBookingEmail({
          toName: clientName.trim(),
          toEmail: clientEmail.trim(),
          serviceName: selectedService.name,
          date,
          startTime,
          status: 'pending confirmation',
          referenceId: id,
        })
      } catch (emailErr) {
        console.warn('Email notification failed:', emailErr)
      }

      setSubmittedId(id)
    } catch {
      setError('Failed to save booking. Please verify Firestore permissions and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingServices) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-stone-500">
        Loading treatments...
      </div>
    )
  }

  if (!selectedService) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-stone-900">No Services Available</h1>
        <p className="mt-2 text-sm text-stone-600">
          Please add active treatments in the Admin panel before booking.
        </p>
        <Link
          to="/admin/services"
          className="mt-5 inline-block rounded-full bg-emerald-700 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          Go to Admin Services
        </Link>
      </div>
    )
  }

  if (submittedId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-8">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
          <h1 className="mt-4 text-2xl font-bold text-stone-900">
            Booking Request Received
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Thank you, <span className="font-semibold">{clientName}</span>. Your{' '}
            <span className="font-semibold">{selectedService.name}</span> on{' '}
            <span className="font-semibold">{date}</span> at{' '}
            <span className="font-semibold">{startTime}</span> is now pending confirmation.
          </p>
          <p className="mt-3 text-xs text-stone-500">Reference ID: {submittedId}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => {
                setSubmittedId('')
                setStartTime('')
                setClientName('')
                setClientEmail('')
                setClientPhone('')
                setNotes('')
              }}
              className="rounded-full bg-emerald-700 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-800"
            >
              Book Another
            </button>
            <Link
              to="/"
              className="rounded-full border border-stone-300 bg-white px-5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Book an Appointment
        </h1>
        <p className="mt-2 text-stone-600">
          Select your treatment, choose an available slot, and enter your contact details.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <label className="block text-sm font-semibold text-stone-900">
              1. Choose Treatment
            </label>
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {s.durationMinutes} min (€{s.priceEur})
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <label className="flex items-center gap-2 text-sm font-semibold text-stone-900">
              <CalendarDays className="h-4 w-4 text-emerald-700" />
              2. Pick Date & Time
            </label>
            <input
              type="date"
              min={getTodayIso()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
            />

            <div className="mt-4">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-stone-500">
                <Clock className="h-3.5 w-3.5" />
                {loadingSlots ? 'Loading availability...' : 'Available time slots'}
              </p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {WORKING_HOURS.map((slot) => {
                  const isBooked = bookedSlots.has(slot)
                  const isSelected = startTime === slot
                  return (
                    <button
                      type="button"
                      key={slot}
                      disabled={isBooked || loadingSlots}
                      onClick={() => setStartTime(slot)}
                      className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                        isBooked
                          ? 'cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400 line-through'
                          : isSelected
                          ? 'border-emerald-700 bg-emerald-700 text-white'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-emerald-600 hover:text-emerald-700'
                      }`}
                    >
                      {slot}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-stone-900">3. Your Details</p>
            <div className="mt-3 space-y-3">
              <input
                type="text"
                placeholder="Full name"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
              />
              <input
                type="email"
                placeholder="Email address"
                required
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
              />
              <input
                type="tel"
                placeholder="Phone number"
                required
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
              />
              <textarea
                placeholder="Notes or preferences (optional)"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
              />
            </div>
          </div>
        </div>

        <aside className="lg:col-span-2">
          <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-stone-900">Booking Summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-stone-500">Treatment</dt>
                <dd className="text-right font-medium text-stone-900">
                  {selectedService.name}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500">Duration</dt>
                <dd className="font-medium text-stone-900">
                  {selectedService.durationMinutes} min
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500">Date</dt>
                <dd className="font-medium text-stone-900">{date}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500">Time</dt>
                <dd className="font-medium text-stone-900">
                  {startTime
                    ? `${startTime} – ${calculateEndTime(startTime, selectedService.durationMinutes)}`
                    : 'Not selected'}
                </dd>
              </div>
              <div className="flex justify-between border-t border-stone-100 pt-3 text-base">
                <dt className="font-semibold text-stone-900">Total</dt>
                <dd className="font-bold text-emerald-700">€{selectedService.priceEur}</dd>
              </div>
            </dl>

            {error && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !startTime}
              className="mt-6 w-full rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-300"
            >
              {submitting ? 'Confirming...' : 'Confirm Booking'}
            </button>
          </div>
        </aside>
      </form>
    </div>
  )
}
