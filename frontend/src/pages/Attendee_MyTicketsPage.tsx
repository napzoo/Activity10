import React from 'react';
import { Calendar, MapPin, Clock, X, Ticket } from 'lucide-react';

interface TicketData {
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

interface MyTicketsPageProps {
  tickets: TicketData[];
  onCancelTicket: (ticketId: number) => void;
  onBrowseEvents: () => void;
}

const MyTicketsPage: React.FC<MyTicketsPageProps> = ({ 
  tickets, 
  onCancelTicket, 
  onBrowseEvents 
}) => {
  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Tickets</h1>
        <p className="text-gray-600">View and manage your event registrations</p>
      </div>

      {tickets.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <Ticket className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No tickets yet</h3>
          <p className="text-gray-500 mb-6">Register for events to see your tickets here</p>
          <button
            onClick={onBrowseEvents}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Browse Events
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {tickets.map(ticket => (
            <div key={ticket.id} className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-600">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{ticket.eventName}</h3>
                  <p className="text-sm text-gray-500">Registered: {ticket.registrationDate}</p>
                </div>
                <button
                  onClick={() => onCancelTicket(ticket.id)}
                  className="text-red-500 hover:text-red-700"
                  title="Cancel Registration"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center text-gray-600 text-sm">
                  <Calendar className="w-4 h-4 mr-2" />
                  <span>{new Date(ticket.eventDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center text-gray-600 text-sm">
                  <Clock className="w-4 h-4 mr-2" />
                  <span>{ticket.eventTime}</span>
                </div>
                <div className="flex items-center text-gray-600 text-sm">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span>{ticket.eventLocation}</span>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="bg-gray-50 rounded p-3 mb-3">
                  <p className="text-xs text-gray-500 mb-1">Attendee Information</p>
                  <p className="font-medium text-gray-900">{ticket.attendeeName}</p>
                  <p className="text-sm text-gray-600">{ticket.attendeeEmail}</p>
                  {ticket.company && <p className="text-sm text-gray-600">{ticket.company}</p>}
                </div>

                {ticket.isConfirmed && ticket.qrCodeDataUrl ? (
                  <div className="bg-blue-50 rounded p-3 text-center">
                    <p className="text-xs text-blue-600 mb-2 font-semibold">QR Code for Check-in</p>
                    <div className="bg-white p-3 rounded inline-block shadow-sm">
                      <img 
                        src={ticket.qrCodeDataUrl} 
                        alt="Ticket QR Code" 
                        className="w-32 h-32"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Show this at event check-in</p>
                  </div>
                ) : (
                  <div className="bg-yellow-50 rounded p-3 text-center border border-yellow-200">
                    <p className="text-sm text-yellow-800 font-medium">
                      {ticket.isConfirmed ? 'QR Code not available' : 'Ticket pending confirmation'}
                    </p>
                    <p className="text-xs text-yellow-700 mt-1">
                      {!ticket.isConfirmed && 'Please confirm your registration to receive your QR code'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyTicketsPage;