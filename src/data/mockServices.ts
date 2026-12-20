import type { Service } from '../types'

export const mockServices: Service[] = [
  {
    id: 'srv-1',
    name: 'Relaxing Aromatherapy Massage',
    category: 'massage',
    description:
      'Gentle full-body massage using warm organic essential oils to release tension and calm the nervous system.',
    durationMinutes: 60,
    priceEur: 55,
    isActive: true,
  },
  {
    id: 'srv-2',
    name: 'Deep Tissue Recovery Massage',
    category: 'massage',
    description:
      'Targeted deep-pressure technique focused on chronic muscle tension, back pain, and post-workout recovery.',
    durationMinutes: 75,
    priceEur: 70,
    isActive: true,
  },
  {
    id: 'srv-3',
    name: 'Hydrating Glow Facial',
    category: 'facial',
    description:
      'Deep cleansing, enzymatic exfoliation, hyaluronic mask, and sculpting facial massage for radiant skin.',
    durationMinutes: 60,
    priceEur: 65,
    isActive: true,
  },
  {
    id: 'srv-4',
    name: 'Full-Day Aura Spa Ritual',
    category: 'spa',
    description:
      'Includes sauna & steam room access, body scrub, 60-minute aromatherapy massage, and herbal tea lounge.',
    durationMinutes: 180,
    priceEur: 140,
    isActive: true,
  },
  {
    id: 'srv-5',
    name: 'Volcanic Stone Body Treatment',
    category: 'body-treatment',
    description:
      'Detoxifying mineral wrap combined with warm basalt stone placement to restore circulation and balance.',
    durationMinutes: 90,
    priceEur: 85,
    isActive: true,
  },
]

export const categoryLabels: Record<Service['category'], string> = {
  massage: 'Massages',
  facial: 'Facials',
  spa: 'Spa Rituals',
  'body-treatment': 'Body Treatments',
}
