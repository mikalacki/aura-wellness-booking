import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { categoryLabels } from '../../data/mockServices'
import {
  createService,
  deleteService,
  getAllServices,
  seedMockServices,
  updateService,
} from '../../services/servicesService'
import type { Service, ServiceCategory } from '../../types'
import { AdminLoginPage } from './AdminLoginPage'

const emptyForm: Omit<Service, 'id'> = {
  name: '',
  category: 'massage',
  description: '',
  durationMinutes: 60,
  priceEur: 55,
  isActive: true,
}

export function AdminServicesPage() {
  const { user, loading: authLoading } = useAuth()
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Omit<Service, 'id'>>(emptyForm)
  const [error, setError] = useState('')

  async function loadServices() {
    setLoading(true)
    setError('')
    try {
      const data = await getAllServices()
      setServices(data)
    } catch {
      setError('Could not load services from Firestore.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      loadServices()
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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      if (editingId) {
        await updateService(editingId, form)
        setServices((prev) =>
          prev.map((s) => (s.id === editingId ? { id: editingId, ...form } : s)),
        )
      } else {
        const newId = await createService(form)
        setServices((prev) => [...prev, { id: newId, ...form }])
      }
      setEditingId(null)
      setForm(emptyForm)
    } catch {
      setError('Failed to save service. Check Firestore rules for authenticated users.')
    } finally {
      setSaving(false)
    }
  }

  function startEdit(service: Service) {
    setEditingId(service.id)
    setForm({
      name: service.name,
      category: service.category,
      description: service.description,
      durationMinutes: service.durationMinutes,
      priceEur: service.priceEur,
      isActive: service.isActive,
    })
  }

  async function handleDelete(id: string) {
    await deleteService(id)
    setServices((prev) => prev.filter((s) => s.id !== id))
  }

  async function handleSeed() {
    setSaving(true)
    try {
      await seedMockServices()
      await loadServices()
    } catch {
      setError('Could not seed default services.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Calendar & Bookings
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-stone-900">Manage Services</h1>
          <p className="text-sm text-stone-500">
            Add, edit, or deactivate treatments displayed on the public site.
          </p>
        </div>

        {services.length === 0 && !loading && (
          <button
            onClick={handleSeed}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-stone-800 disabled:bg-stone-400"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Import 5 Default Services
          </button>
        )}
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
        >
          <h2 className="flex items-center gap-2 text-base font-semibold text-stone-900">
            <Plus className="h-4 w-4 text-emerald-700" />
            {editingId ? 'Edit Service' : 'Add New Service'}
          </h2>

          <div className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-medium text-stone-700">Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700">Category</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as ServiceCategory })
                }
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-700"
              >
                <option value="massage">Massages</option>
                <option value="facial">Facials</option>
                <option value="spa">Spa Rituals</option>
                <option value="body-treatment">Body Treatments</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Duration (min)
                </label>
                <input
                  type="number"
                  min={15}
                  step={15}
                  required
                  value={form.durationMinutes}
                  onChange={(e) =>
                    setForm({ ...form, durationMinutes: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Price (€)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.priceEur}
                  onChange={(e) =>
                    setForm({ ...form, priceEur: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700">
                Description
              </label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-stone-700">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="rounded border-stone-300 text-emerald-700 focus:ring-emerald-700"
              />
              Active (visible on website)
            </label>
          </div>

          <div className="mt-5 flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:bg-stone-300"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Service'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null)
                  setForm(emptyForm)
                }}
                className="rounded-xl border border-stone-300 px-3 py-2.5 text-sm text-stone-700 hover:bg-stone-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-base font-semibold text-stone-900">
            Services in Firestore ({services.length})
          </h2>

          {loading ? (
            <p className="mt-4 text-sm text-stone-500">Loading services...</p>
          ) : services.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">
              No services yet. Add one using the form or click &ldquo;Import 5 Default Services&rdquo;.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-stone-100">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-stone-900">{service.name}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          service.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-200 text-stone-600'
                        }`}
                      >
                        {service.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {categoryLabels[service.category]} · {service.durationMinutes} min · €{service.priceEur}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startEdit(service)}
                      title="Edit"
                      className="rounded-lg border border-stone-200 p-2 text-stone-600 hover:border-emerald-600 hover:text-emerald-700"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(service.id)}
                      title="Delete"
                      className="rounded-lg border border-stone-200 p-2 text-red-600 hover:border-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
