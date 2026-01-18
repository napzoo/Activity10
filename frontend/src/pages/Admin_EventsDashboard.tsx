import React, { useState } from 'react';
import { Search, Calendar, MapPin, Users, Edit, Trash2 } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import EventEditModal from '../components/EventEditModal';
import { useEvents } from '../hooks/useEvents';
import { useAuth } from '../context/AuthContext';
import type { Event as EventType } from '../services/eventService';
import { adminMenuItems } from '../config/menuConfig';

interface Event extends EventType {
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
}

interface EventsDashboardProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

const getEventStatus = (dateTime: string): 'Upcoming' | 'Ongoing' | 'Completed' => {
  const eventDate = new Date(dateTime);
  const now = new Date();
  
  if (eventDate > now) {
    return 'Upcoming';
  } else if (eventDate.getTime() + 2 * 60 * 60 * 1000 > now.getTime()) {
    // Consider event ongoing if it started within the last 2 hours (assuming events last ~2 hours)
    return 'Ongoing';
  }
  return 'Completed';
};

const EventsDashboard: React.FC<EventsDashboardProps> = ({ currentPage, onNavigate, onLogout }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All Events');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isDeleting, setIsDeleting] = useState<number | null>(null);
  const { user } = useAuth();
  
  // Use the custom hook for event management
  // Admin sees all events (no organizerId filter)
  const { events: rawEvents, loading, error, updateEvent, deleteEvent } = useEvents({ 
    organizerId: user?.role === 'Admin' ? undefined : user?.id 
  });

  // Transform events to include status
  const events: Event[] = (rawEvents || []).map(event => ({
    ...event,
    status: getEventStatus(event.dateTime),
  }));

  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'All Events' || event.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // Sort events based on filter
  const sortedEvents = [...filteredEvents].sort((a, b) => {
    if (filterStatus === 'All Events') {
      // Default sort by date (upcoming first)
      return new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
    }
    // When filtering by status, sort by date
    return new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
  });

  const handleEditClick = (event: Event) => {
    setSelectedEvent(event);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (eventId: number, updatedData: Partial<Event>) => {
    await updateEvent(eventId, updatedData);
  };

  const handleDeleteClick = async (eventId: number) => {
    if (window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      setIsDeleting(eventId);
      try {
        await deleteEvent(eventId);
      } catch (err) {
        console.error('Failed to delete event:', err);
      } finally {
        setIsDeleting(null);
      }
    }
  };

  return (
    <PageLayout currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout} menuItems={adminMenuItems}>
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Events Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage and monitor all your scheduled events</p>
          </div>

          {/* Search and Filter Bar */}
          <div className="flex gap-4 mb-8">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-w-[150px]"
            >
              <option>All Events</option>
              <option>Upcoming</option>
              <option>Ongoing</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>
          </div>

          {/* Events Content Area */}
          {loading ? (
            <div className="bg-white rounded-lg border border-gray-200 min-h-[400px] flex items-center justify-center">
              <div className="text-center py-16">
                <p className="text-gray-500">Loading events...</p>
              </div>
            </div>
          ) : error ? (
            <div className="bg-white rounded-lg border border-gray-200 min-h-[400px] flex items-center justify-center">
              <div className="text-center py-16">
                <h3 className="text-xl font-semibold text-red-600 mb-2">Error loading events</h3>
                <p className="text-gray-500">{error}</p>
              </div>
            </div>
          ) : sortedEvents.length === 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 min-h-[400px] flex items-center justify-center">
              <div className="text-center py-16">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No events found</h3>
                <p className="text-gray-500">Try adjusting your search or filters.</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {sortedEvents.map((event) => (
                <div
                  key={event.id}
                  className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
                      <p className="text-gray-600 mt-1">{event.description}</p>
                      
                      <div className="flex gap-6 mt-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          {new Date(event.dateTime).toLocaleDateString()} {new Date(event.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {event.location}
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          {event.attendeesCount} / {event.capacity} attendees
                        </div>
                      </div>
                    </div>
                    
                    <div className="ml-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${
                          event.status === 'Upcoming'
                            ? 'bg-blue-100 text-blue-800'
                            : event.status === 'Ongoing'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {event.status}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => handleEditClick(event)}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(event.id)}
                      disabled={isDeleting === event.id}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                      {isDeleting === event.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {selectedEvent && (
        <EventEditModal
          event={selectedEvent}
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedEvent(null);
          }}
          onSave={handleSaveEdit}
        />
      )}
    </PageLayout>
  );
};

export default EventsDashboard;