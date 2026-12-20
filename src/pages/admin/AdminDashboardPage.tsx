import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { CalendarDays, Check, LogOut, RefreshCw, Trash2, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import {
  WORKING_HOURS,
  deleteBooking,
  getAllBookings,
  updateBookingStatus,
} from '../../services/bookingsService'
import type { Booking, BookingStatus } from '../../types'
import { AdminLoginPage } from './AdminLoginPage'
import { sendBookingEmail } from '../../services/emailService'

function getTodayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const statusStyles: Record<BookingStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-stone-200 text-stone-700',
}

export function AdminDashboardPage() {
  const { user, loading: authLoading, logout } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [selectedDate, setSelectedDate] = useState(getTodayIso())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function loadBookings() {
    setLoading(true)
    setError('')
    try {
      const data = await getAllBookings()
      setBookings(data)
    } catch {
      setError('Could not load bookings from Firestore.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      loadBookings()
    }
  }, [user])

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-stone-500">
        Checking session...
      </div>
    )
  }

  if (!user) {
    return <AdminLoginPage />
  }

  const dayBookings = bookings.filter((b) => b.date === selectedDate)

  async function handleStatus(id: string, status: BookingStatus) {
    await updateBookingStatus(id, status)
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b)),
    )

    if (status === 'confirmed' || status === 'cancelled') {
      const booking = bookings.find((b) => b.id === id)
      if (booking) {
        try {
          await sendBookingEmail({
            toName: booking.clientName,
            toEmail: booking.clientEmail,
            serviceName: booking.serviceName,
            date: booking.date,
            startTime: booking.startTime,
            status,
            referenceId: booking.id,
          })
        } catch (emailErr) {
          console.warn('Status email notification failed:', emailErr)
        }
      }
    }
  }


  async function handleDelete(id: string) {
    await deleteBooking(id)
    setBookings((prev) => prev.filter((b) => b.id !== id))
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Admin Calendar & Bookings</h1>
          <p className="text-sm text-stone-500">Signed in as {user.email}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadBookings}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
  to="/admin/services"
  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-800"
>
  Manage Services
</Link>

          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-stone-900">
              <CalendarDays className="h-5 w-5 text-emerald-700" />
              Daily Schedule
            </h2>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm outline-none focus:border-emerald-700"
            />
          </div>

          <div className="mt-5 divide-y divide-stone-100 rounded-xl border border-stone-100">
            {WORKING_HOURS.map((slot) => {
              const booking = dayBookings.find(
                (b) => b.startTime === slot && b.status !== 'cancelled',
              )
              return (
                <div
                  key={slot}
                  className={`flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center ${
                    booking ? 'bg-stone-50/80' : 'bg-white'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="w-14 text-sm font-semibold text-stone-700">
                      {slot}
                    </span>
                    {booking ? (
                      <div>
                        <p className="text-sm font-semibold text-stone-900">
                          {booking.clientName} · {booking.serviceName}
                        </p>
                        <p className="text-xs text-stone-500">
                          {booking.clientEmail} · {booking.clientPhone}
                        </p>
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-emerald-700">
                        Available
                      </span>
                    )}
                  </div>

                  {booking && (
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[booking.status]}`}
                      >
                        {booking.status}
                      </span>
                      {booking.status === 'pending' && (
                        <button
                          onClick={() => handleStatus(booking.id, 'confirmed')}
                          title="Confirm"
                          className="rounded-lg bg-emerald-700 p-1.5 text-white hover:bg-emerald-800"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => handleStatus(booking.id, 'cancelled')}
                        title="Cancel"
                        className="rounded-lg bg-amber-500 p-1.5 text-white hover:bg-amber-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(booking.id)}
                        title="Delete"
                        className="rounded-lg bg-red-600 p-1.5 text-white hover:bg-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-stone-900">
            All Bookings ({bookings.length})
          </h2>
          <div className="mt-4 max-h-[540px] space-y-3 overflow-y-auto pr-1">
            {bookings.length === 0 ? (
              <p className="text-xs text-stone-500">No bookings yet.</p>
            ) : (
              bookings.map((b) => (
                <button
                  key={b.id}
                  onClick={() => setSelectedDate(b.date)}
                  className="w-full rounded-xl border border-stone-200 p-3 text-left transition hover:border-emerald-600"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-stone-900">
                      {b.date} · {b.startTime}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${statusStyles[b.status]}`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-stone-700">
                    {b.clientName}
                  </p>
                  <p className="text-[11px] text-stone-500">{b.serviceName}</p>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
