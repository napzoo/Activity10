/**
 * Event service for CRUD operations
 */
import { apiClient } from './api';

export interface Event {
  id: number;
  title: string;
  description: string;
  dateTime: string;
  capacity: number;
  location: string;
  attendeesCount: number;
  organizerId: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventDto {
  title: string;
  description: string;
  dateTime: string;
  capacity: number;
  location: string;
  organizerId?: number;
}

export interface EventStats {
  totalEvents: number;
  totalAttendees: number;
  upcomingEvents: number;
}

export const eventService = {
  /**
   * Create a new event
   */
  async createEvent(data: CreateEventDto): Promise<Event> {
    return apiClient.post<Event>('/events', data);
  },

  /**
   * Get all events (optionally filtered by organizer)
   */
  async getAllEvents(organizerId?: number): Promise<Event[]> {
    return apiClient.get<Event[]>('/events', organizerId ? { organizerId } : undefined);
  },

  /**
   * Get event statistics
   */
  async getEventStats(organizerId?: number): Promise<EventStats> {
    return apiClient.get<EventStats>('/events/stats', organizerId ? { organizerId } : undefined);
  },

  /**
   * Get event by ID
   */
  async getEventById(id: number, organizerId?: number): Promise<Event> {
    return apiClient.get<Event>(`/events/${id}`, organizerId ? { organizerId } : undefined);
  },

  /**
   * Update event
   */
  async updateEvent(id: number, data: Partial<Event>, organizerId?: number): Promise<Event> {
    const endpoint = organizerId 
      ? `/events/${id}?organizerId=${organizerId}`
      : `/events/${id}`;
    return apiClient.put<Event>(endpoint, data);
  },

  /**
   * Delete event
   */
  async deleteEvent(id: number, organizerId?: number): Promise<void> {
    const endpoint = organizerId 
      ? `/events/${id}?organizerId=${organizerId}`
      : `/events/${id}`;
    return apiClient.delete<void>(endpoint);
  },
};
