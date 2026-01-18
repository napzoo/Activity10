import React, { useState } from 'react';
import { Search, Calendar, MapPin, Users, Edit, Trash2 } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import EventEditModal from '../components/EventEditModal';
import { useEvents } from '../hooks/useEvents';
import { useAuth } from '../context/AuthContext';
import type { Event as EventType } from '../services/eventService';
import { organizerMenuItems, staffMenuItems } from '../config/menuConfig';

interface Event extends EventType {
  status: 'UPCOMING' | 'PAST';
}

interface OrgMyEventsProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

const getEventStatus = (dateTime: string): 'UPCOMING' | 'PAST' => {
  const eventDate = new Date(dateTime);
  const now = new Date();
  
  return eventDate > now ? 'UPCOMING' : 'PAST';
};

const OrgMyEvents: React.FC<OrgMyEventsProps> = ({ currentPage, onNavigate, onLogout }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All Events');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isDeleting, setIsDeleting] = useState<number | null>(null);
  const { user } = useAuth();
  
  // Use the custom hook for event management
  // Organizer/Staff sees only their events
  const { events: rawEvents, loading, error, updateEvent, deleteEvent } = useEvents({ 
    organizerId: user?.id 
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

  // Sort events: upcoming first, then past events
  const sortedEvents = [...filteredEvents].sort((a, b) => {
    // Sort by status first (UPCOMING before PAST)
    if (a.status !== b.status) {
      return a.status === 'UPCOMING' ? -1 : 1;
    }
    // Within same status, sort by date
    if (a.status === 'UPCOMING') {
      // Upcoming: earliest first
      return new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
    } else {
      // Past: most recent first
      return new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime();
    }
  });

  // Determine menu items based on role
  const menuItems = user?.role === 'Staff' ? staffMenuItems : organizerMenuItems;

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
    <PageLayout 
      currentPage={currentPage} 
      onNavigate={onNavigate} 
      onLogout={onLogout} 
      menuItems={menuItems}
      title="Organizer Portal"
      subtitle={user?.name || 'Organizer Name'}
    >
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
              <option>UPCOMING</option>
              <option>PAST</option>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedEvents.map((event) => (
                <div
                  key={event.id}
                  className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <span
                      className={`px-3 py-1 rounded-md text-xs font-medium uppercase ${
                        event.status === 'UPCOMING'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {event.status}
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{event.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>
                  
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {new Date(event.dateTime).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })} • {new Date(event.dateTime).toLocaleTimeString('en-US', { 
                          hour: 'numeric', 
                          minute: '2-digit', 
                          hour12: true 
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      <span>{event.attendeesCount || 0} / {event.capacity} Attendees</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => handleEditClick(event)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(event.id)}
                      disabled={isDeleting === event.id}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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

export default OrgMyEvents;
