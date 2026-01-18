import React, { useState, useEffect } from 'react';
import { Calendar, Users, TrendingUp, Camera, Search, ArrowRight } from 'lucide-react';
import Modal from '../components/Modal';
import Sidebar from '../components/Sidebar';
import { organizerMenuItems } from '../config/menuConfig';
import { useAuth } from '../context/AuthContext';
import { eventService, type Event as EventType } from '../services/eventService';

interface OrganizerDashboardNewProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

interface Event {
  id: number;
  title: string;
  date: string;
  location: string;
  sold: number;
  capacity: number;
  status: 'UPCOMING' | 'PAST';
}

interface Stats {
  totalEvents: number;
  totalAttendees: number;
  upcoming: number;
}

const OrganizerDashboardNew: React.FC<OrganizerDashboardNewProps> = ({ currentPage, onNavigate, onLogout }) => {
  const { user } = useAuth();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);
  const [eventsLoading, setEventsLoading] = useState(true);
  
  const [stats, setStats] = useState<Stats>({
    totalEvents: 0,
    totalAttendees: 0,
    upcoming: 0,
  });

  const [events, setEvents] = useState<Event[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dateTime: '',
    capacity: '',
    location: '',
  });

  // Fetch stats and events on component mount
  useEffect(() => {
    if (user) {
      fetchStats();
      fetchEvents();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const statsData = await eventService.getEventStats(user?.id);
      setStats({
        totalEvents: statsData.totalEvents,
        totalAttendees: statsData.totalAttendees,
        upcoming: statsData.upcomingEvents,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      setEventsLoading(true);
      const eventsData = await eventService.getAllEvents(user?.id);
      
      // Transform the events data to match our UI format
      const transformedEvents: Event[] = eventsData.map((event: EventType) => {
        const eventDate = new Date(event.dateTime);
        const isUpcoming = eventDate > new Date();
        
        return {
          id: event.id,
          title: event.title,
          date: eventDate.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
          }),
          location: event.location,
          sold: event.attendeesCount,
          capacity: event.capacity,
          status: isUpcoming ? 'UPCOMING' : 'PAST',
        };
      });
      
      setEvents(transformedEvents);
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setEventsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    // Validate date is not in the past
    const selectedDate = new Date(formData.dateTime);
    const now = new Date();
    
    if (selectedDate < now) {
      alert('Invalid date: Event date and time cannot be in the past.');
      return;
    }

    setLoading(true);
    try {
      await eventService.createEvent({
        title: formData.title,
        description: formData.description,
        dateTime: formData.dateTime,
        capacity: parseInt(formData.capacity),
        location: formData.location,
        organizerId: user?.id,
      });
      
      // Refresh the data after creating
      await fetchStats();
      await fetchEvents();
      
      setShowCreateModal(false);
      setFormData({ title: '', description: '', dateTime: '', capacity: '', location: '' });
    } catch (error) {
      console.error('Failed to create event:', error);
      alert('Failed to create event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar 
        currentPage={currentPage}
        onNavigate={onNavigate}
        onLogout={onLogout}
        menuItems={organizerMenuItems}
        title="Organizer Portal"
        subtitle="Organizer Name"
      />

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-8">
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Organizer Dashboard</h1>
              <p className="text-gray-500 mt-1">Manage your events and check-in attendees</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create New Event
            </button>
          </div>

          {/* Action Cards */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            {/* Check-in Scanner Card */}
            <button
              onClick={() => onNavigate('tix-scanner')}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-all text-left group"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
                    <Camera className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Check-in Scanner</h3>
                  <p className="text-gray-500 text-sm">Launch camera to verify tickets</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
              </div>
            </button>

            {/* Manage Attendees Card */}
            <button
              onClick={() => onNavigate('manage-attendees')}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-all text-left group"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center mb-4">
                    <Search className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Manage Attendees</h3>
                  <p className="text-gray-500 text-sm">Search, filter, and export lists</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors" />
              </div>
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-6 mb-8">
            {/* Total Events */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <p className="text-sm text-gray-500 mb-1">Total Events</p>
              {statsLoading ? (
                <div className="h-9 bg-gray-100 rounded animate-pulse w-16"></div>
              ) : (
                <p className="text-3xl font-bold text-gray-900">{stats.totalEvents}</p>
              )}
            </div>

            {/* Total Attendees */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <p className="text-sm text-gray-500 mb-1">Total Attendees</p>
              {statsLoading ? (
                <div className="h-9 bg-gray-100 rounded animate-pulse w-20"></div>
              ) : (
                <div className="flex items-end gap-2">
                  <p className="text-3xl font-bold text-gray-900">{stats.totalAttendees}</p>
                  <TrendingUp className="w-5 h-5 text-green-600 mb-1" />
                </div>
              )}
            </div>

            {/* Upcoming */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-orange-600" />
                </div>
              </div>
              <p className="text-sm text-gray-500 mb-1">Upcoming</p>
              {statsLoading ? (
                <div className="h-9 bg-gray-100 rounded animate-pulse w-12"></div>
              ) : (
                <p className="text-3xl font-bold text-gray-900">{stats.upcoming}</p>
              )}
            </div>
          </div>

          {/* My Events Table */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">My Events</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Event Title
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Sold
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {eventsLoading ? (
                    // Loading skeleton
                    Array.from({ length: 2 }).map((_, idx) => (
                      <tr key={idx}>
                        <td className="px-6 py-4">
                          <div className="h-4 bg-gray-100 rounded animate-pulse w-48"></div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 bg-gray-100 rounded animate-pulse w-24"></div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 bg-gray-100 rounded animate-pulse w-32"></div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 bg-gray-100 rounded animate-pulse w-16"></div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-6 bg-gray-100 rounded-full animate-pulse w-20"></div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 bg-gray-100 rounded animate-pulse w-12"></div>
                        </td>
                      </tr>
                    ))
                  ) : events.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center">
                        <p className="text-gray-500">No events yet. Create your first event to get started!</p>
                      </td>
                    </tr>
                  ) : (
                    events.map((event) => (
                      <tr key={event.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-gray-900">{event.title}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600">{event.date}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600">{event.location}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-900 font-medium">
                            {event.sold} / {event.capacity}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                              event.status === 'UPCOMING'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {event.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Create Event Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Event"
        maxWidth="lg"
        footer={
          <>
            <button
              onClick={() => setShowCreateModal(false)}
              className="px-5 py-2.5 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Event'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Event Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="e.g. Annual Tech Conference"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              placeholder="What is this event about?"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Date & Time
              </label>
              <input
                type="datetime-local"
                name="dateTime"
                value={formData.dateTime}
                onChange={handleInputChange}
                min={new Date().toISOString().slice(0, 16)}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Capacity
              </label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleInputChange}
                placeholder="100"
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Location
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              placeholder="Venue address"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default OrganizerDashboardNew;
