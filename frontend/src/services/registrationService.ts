import { apiClient } from './api';

export interface AttendeeData {
  id: string;
  name: string;
  email: string;
  accountEmail?: string | null;
  ticketCode: string;
  event: string;
  registered: string;
  status: 'CHECKED IN' | 'PENDING';
  checkedInAt: string | null;
}

export interface AttendeeStats {
  totalRegistrations: number;
  checkedIn: number;
  notCheckedIn: number;
}

export interface CheckInResponse {
  success: boolean;
  alreadyCheckedIn: boolean;
  message: string;
  attendee: {
    name: string;
    email: string;
    event: string;
    checkedInAt: string;
  };
}

export const registrationService = {
  async getAllAttendees(): Promise<AttendeeData[]> {
    return apiClient.get<AttendeeData[]>('/registrations/attendees');
  },

  async getAttendeeStats(): Promise<AttendeeStats> {
    return apiClient.get<AttendeeStats>('/registrations/attendees/stats');
  },

  async checkInAttendee(qrCode: string): Promise<CheckInResponse> {
    return apiClient.post<CheckInResponse>('/registrations/check-in', {
      qrCode,
    });
  },
};
