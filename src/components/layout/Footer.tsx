import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-stone-50 py-10 text-sm text-stone-600">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:px-6">
        <div>
          <p className="font-semibold text-stone-900">Aura Wellness Center</p>
          <p className="mt-1">Calm your mind, restore your body.</p>
          <p className="mt-2 text-xs text-stone-500">Mon–Sun: 09:00 – 21:00</p>
        </div>

        <div className="flex gap-6">
          <Link to="/services" className="hover:text-stone-900">Services</Link>
          <Link to="/pricing" className="hover:text-stone-900">Pricing</Link>
          <Link to="/booking" className="hover:text-stone-900">Book Now</Link>
          <Link to="/admin" className="hover:text-stone-900">Admin</Link>
        </div>
      </div>
    </footer>
  )
}
