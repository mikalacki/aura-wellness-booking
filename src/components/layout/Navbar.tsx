import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Sparkles, X } from 'lucide-react'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/booking', label: 'Book Now' },
]

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2 text-stone-900"
        >
          <Sparkles className="h-5 w-5 text-emerald-700" />
          <span className="text-lg font-semibold tracking-tight">Aura Wellness</span>
        </Link>

        {/* Desktop navigacija */}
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

        {/* Desktop akcije */}
        <div className="hidden items-center gap-3 md:flex">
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

        {/* Mobile hamburger dugme */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          className="inline-flex items-center justify-center rounded-lg border border-stone-200 p-2 text-stone-700 transition hover:bg-stone-100 md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile padajući meni */}
      {menuOpen && (
        <div className="border-t border-stone-200 bg-white px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'text-stone-700 hover:bg-stone-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/admin"
              onClick={closeMenu}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-stone-500 transition-colors hover:bg-stone-50 hover:text-stone-900"
            >
              Admin
            </Link>
          </nav>

          <Link
            to="/booking"
            onClick={closeMenu}
            className="mt-3 block w-full rounded-full bg-emerald-700 px-4 py-2.5 text-center text-sm font-medium text-white transition hover:bg-emerald-800"
          >
            Book Appointment
          </Link>
        </div>
      )}
    </header>
  )
}
