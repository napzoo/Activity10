import React from 'react';
import { Calendar, MapPin, Clock } from 'lucide-react';

interface Event {
  id: number;
  name: string;
  date: string;
  time: string;
  location: string;
  description: string;
  availableSeats: number;
}

interface EventsPageProps {
  events: Event[];
  onSelectEvent: (event: Event) => void;
}

const EventsPage: React.FC<EventsPageProps> = ({ events, onSelectEvent }) => {
  // Events are already filtered by backend - no need to filter again
  console.log('EventsPage received events:', events);

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Discover Events</h1>
        <p className="text-gray-600">Find and register for upcoming events</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {events.map(event => (
          <div key={event.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            <div className="h-48 bg-gradient-to-br from-blue-500 to-purple-600"></div>
            
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-3">{event.name}</h3>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-gray-600 text-sm">
                  <Calendar className="w-4 h-4 mr-2" />
                  <span>{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center text-gray-600 text-sm">
                  <Clock className="w-4 h-4 mr-2" />
                  <span>{event.time}</span>
                </div>
                <div className="flex items-center text-gray-600 text-sm">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span>{event.location}</span>
                </div>
              </div>

              <p className="text-gray-700 text-sm mb-4 line-clamp-3">{event.description}</p>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">{event.availableSeats} seats available</span>
                <button
                  onClick={() => onSelectEvent(event)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EventsPage;