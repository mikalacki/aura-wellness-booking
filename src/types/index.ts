export type ServiceCategory = 'massage' | 'facial' | 'spa' | 'body-treatment'

export interface Service {
  id: string
  name: string
  category: ServiceCategory
  description: string
  durationMinutes: number
  priceEur: number
  imageUrl?: string
  isActive: boolean
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed'

export interface Booking {
  id: string
  serviceId: string
  serviceName: string
  clientName: string
  clientEmail: string
  clientPhone: string
  date: string        // YYYY-MM-DD
  startTime: string   // HH:mm
  endTime: string     // HH:mm
  status: BookingStatus
  notes?: string
  createdAt: string
}
