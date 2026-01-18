export interface Event {
  id: number;
  name: string;
  date: string;
  time: string;
  location: string;
  description: string;
  availableSeats: number;
}

export interface TicketData {
  id: number;
  eventId: number;
  eventName: string;
  eventDate: string;
  eventTime: string;
  eventLocation: string;
  attendeeName: string;
  attendeeEmail: string;
  company: string;
  qrCode: string;
  qrCodeDataUrl?: string;
  registrationDate: string;
  isConfirmed: boolean;
}

export interface RegistrationFormData {
  name: string;
  email: string;
  company: string;
}
