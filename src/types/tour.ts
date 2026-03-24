export interface TourTranslation {
  title: string
  summary: string
  included: string[]
  whatToBring: string[]
  cancellationPolicy: string
  safetyInfo: string
  meetingInstructions: string
}

export interface TimeSlot {
  time: string // e.g. "09:00"
  remainingCapacity: number
  bokunSessionId: string
}

export interface AvailabilityResponse {
  date: string
  slots: TimeSlot[]
}

export interface BookingRequest {
  tourSlug: string
  bokunProductId: string
  bokunParticipantBand?: string // Set server-side from config — never trust client value
  date: string        // ISO: "2024-06-15"
  timeSlot: string    // "09:00"
  bokunSessionId: string
  guests: number
  customerName: string
  customerEmail: string
  customerPhone: string
}

export interface BookingConfirmation {
  bookingId: string
  bokunBookingId: string
  confirmationCode: string
  customerName: string
  tourTitle: string
  date: string
  timeSlot: string
  guests: number
  totalPrice: number
}
