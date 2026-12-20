import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from 'firebase/firestore'
import { db } from './firebase'
import { mockServices } from '../data/mockServices'
import type { Service } from '../types'

const SERVICES_COLLECTION = 'services'

export async function getAllServices(): Promise<Service[]> {
  const snapshot = await getDocs(collection(db, SERVICES_COLLECTION))
  const items = snapshot.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Service, 'id'>),
  }))
  return items.sort((a, b) => a.name.localeCompare(b.name))
}

export async function getActiveServices(): Promise<Service[]> {
  const all = await getAllServices()
  return all.filter((s) => s.isActive)
}

export async function createService(
  data: Omit<Service, 'id'>,
): Promise<string> {
  const docRef = await addDoc(collection(db, SERVICES_COLLECTION), data)
  return docRef.id
}

export async function updateService(
  id: string,
  data: Partial<Omit<Service, 'id'>>,
): Promise<void> {
  await updateDoc(doc(db, SERVICES_COLLECTION, id), data)
}

export async function deleteService(id: string): Promise<void> {
  await deleteDoc(doc(db, SERVICES_COLLECTION, id))
}

export async function seedMockServices(): Promise<void> {
  for (const s of mockServices) {
    const { id: _ignored, ...rest } = s
    await createService(rest)
  }
}
