import emailjs from '@emailjs/browser'

interface BookingEmailPayload {
  toName: string
  toEmail: string
  serviceName: string
  date: string
  startTime: string
  status: 'pending confirmation' | 'confirmed' | 'cancelled'
  referenceId: string
}

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

export async function sendBookingEmail(payload: BookingEmailPayload): Promise<void> {
  if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
    console.warn('EmailJS keys are missing in .env — skipping email notification.')
    return
  }

  await emailjs.send(
    SERVICE_ID,
    TEMPLATE_ID,
    {
      to_name: payload.toName,
      to_email: payload.toEmail,
      service_name: payload.serviceName,
      date: payload.date,
      start_time: payload.startTime,
      status: payload.status,
      reference_id: payload.referenceId,
    },
    { publicKey: PUBLIC_KEY },
  )
}
