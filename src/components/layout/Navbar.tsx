import { Link, NavLink } from 'react-router-dom'
import { Sparkles } from 'lucide-react'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/booking', label: 'Book Now' },
]

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-stone-900">
          <Sparkles className="h-5 w-5 text-emerald-700" />
          <span className="text-lg font-semibold tracking-tight">Aura Wellness</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? 'text-emerald-700' : 'text-stone-600 hover:text-stone-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/admin"
            className="text-xs font-medium text-stone-500 transition-colors hover:text-stone-900"
          >
            Admin
          </Link>
          <Link
            to="/booking"
            className="rounded-full bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800"
          >
            Book Appointment
          </Link>
        </div>
      </div>
    </header>
  )
}
