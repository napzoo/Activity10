/**
 * Custom hook for managing events
 */
import { useState, useEffect, useCallback } from 'react';
import { eventService } from '../services/eventService';
import type { Event, EventStats } from '../services/eventService';

interface UseEventsOptions {
  organizerId?: number;
  autoFetch?: boolean;
}

export const useEvents = (options: UseEventsOptions = {}) => {
  const { organizerId, autoFetch = true } = options;
  
  const [events, setEvents] = useState<Event[]>([]);
  const [stats, setStats] = useState<EventStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await eventService.getAllEvents(organizerId);
      setEvents(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  }, [organizerId]);

  const fetchStats = useCallback(async () => {
    try {
      const data = await eventService.getEventStats(organizerId);
      setStats(data);
    } catch (err: any) {
      console.error('Failed to fetch stats:', err);
    }
  }, [organizerId]);

  const createEvent = useCallback(async (eventData: Omit<Event, 'id' | 'createdAt' | 'updatedAt' | 'attendeesCount' | 'organizerId'>) => {
    setError(null);
    try {
      const newEvent = await eventService.createEvent({
        ...eventData,
        organizerId,
      });
      setEvents(prev => [...prev, newEvent]);
      
      // Refresh stats after creating
      if (stats) {
        await fetchStats();
      }
      
      return newEvent;
    } catch (err: any) {
      setError(err.message || 'Failed to create event');
      throw err;
    }
  }, [organizerId, stats, fetchStats]);

  const updateEvent = useCallback(async (id: number, eventData: Partial<Event>) => {
    setError(null);
    try {
      const updated = await eventService.updateEvent(id, eventData, organizerId);
      setEvents(prev => prev.map(e => e.id === id ? updated : e));
      return updated;
    } catch (err: any) {
      setError(err.message || 'Failed to update event');
      throw err;
    }
  }, [organizerId]);

  const deleteEvent = useCallback(async (id: number) => {
    setError(null);
    try {
      await eventService.deleteEvent(id, organizerId);
      setEvents(prev => prev.filter(e => e.id !== id));
      
      // Refresh stats after deleting
      if (stats) {
        await fetchStats();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to delete event');
      throw err;
    }
  }, [organizerId, stats, fetchStats]);

  useEffect(() => {
    if (autoFetch) {
      fetchEvents();
      fetchStats();
    }
  }, [autoFetch, fetchEvents, fetchStats]);

  return {
    events,
    stats,
    loading,
    error,
    fetchEvents,
    fetchStats,
    createEvent,
    updateEvent,
    deleteEvent,
  };
};
