import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from './firebase'
import type { Booking, BookingStatus } from '../types'

const BOOKINGS_COLLECTION = 'bookings'

export const WORKING_HOURS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
]

export function calculateEndTime(startTime: string, durationMinutes: number): string {
  const [hours, minutes] = startTime.split(':').map(Number)
  const total = hours * 60 + minutes + durationMinutes
  const endH = Math.floor(total / 60)
  const endM = total % 60
  return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`
}

export async function getBookingsByDate(date: string): Promise<Booking[]> {
  const q = query(collection(db, BOOKINGS_COLLECTION), where('date', '==', date))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Booking, 'id'>),
  }))
}

export async function getAllBookings(): Promise<Booking[]> {
  const snapshot = await getDocs(collection(db, BOOKINGS_COLLECTION))
  const items = snapshot.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Booking, 'id'>),
  }))
  return items.sort((a, b) =>
    `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
  )
}

export async function createBooking(
  data: Omit<Booking, 'id' | 'createdAt' | 'status'>,
): Promise<string> {
  const docRef = await addDoc(collection(db, BOOKINGS_COLLECTION), {
    ...data,
    status: 'pending' as BookingStatus,
    createdAt: new Date().toISOString(),
  })
  return docRef.id
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
): Promise<void> {
  await updateDoc(doc(db, BOOKINGS_COLLECTION, id), { status })
}

export async function deleteBooking(id: string): Promise<void> {
  await deleteDoc(doc(db, BOOKINGS_COLLECTION, id))
}
