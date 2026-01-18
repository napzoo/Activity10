import React, { useState, useEffect } from 'react';
import AttendeeNavigation from '../components/AttendeeNavigation';
import AttendeeConfirmationModal from '../components/AttendeeConfirmationModal';
import EventsPage from './Attendee_EventsPage';
import EventRegistrationPage from './Attendee_EventRegistrationPage';
import EventConfirmationPage from './Attendee_EventConfirmationPage';
import MyTicketsPage from './Attendee_MyTicketsPage';
import type { Event, TicketData, RegistrationFormData } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

interface AttendeePortalProps {
  user: {
    id: number;
    email: string;
    name?: string;
  };
  onLogout: () => void;
}

const AttendeePortal: React.FC<AttendeePortalProps> = ({ user, onLogout }) => {
  // Router state
  const [currentView, setCurrentView] = useState<string>('events');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  
  // Application state
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [registeredTickets, setRegisteredTickets] = useState<TicketData[]>([]);
  const [showConfirmation, setShowConfirmation] = useState<boolean>(false);
  const [confirmationEmail, setConfirmationEmail] = useState<string>('');
  
  // Event confirmation state
  const [pendingConfirmation, setPendingConfirmation] = useState<{
    registrationId: number;
    email: string;
    eventName: string;
  } | null>(null);

  // Fetch user tickets when component mounts
  useEffect(() => {
    const fetchUserTickets = async () => {
      if (!user.id) {
        console.warn('No user ID available');
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/attendee/events/registrations/user/${user.id}`);
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Failed to fetch registrations:', response.status, errorText);
          throw new Error(`Failed to fetch registrations: ${response.status}`);
        }
        
        const registrations = await response.json();
        
        if (!Array.isArray(registrations)) {
          console.error('Invalid response format:', registrations);
          setRegisteredTickets([]);
          return;
        }
        
        const tickets: TicketData[] = await Promise.all(
          registrations.map(async (reg: any) => {
            try {
              const eventResponse = await fetch(`${API_BASE_URL}/attendee/events/${reg.eventId}`);
              if (!eventResponse.ok) {
                console.error(`Failed to fetch event ${reg.eventId}`);
                return null;
              }
              const event = await eventResponse.json();
              
              return {
                id: reg.id,
                eventId: reg.eventId,
                eventName: event.title || event.name || 'Unknown Event',
                eventDate: event.dateTime || event.date,
                eventTime: event.time || 'TBD',
                eventLocation: event.location || 'TBD',
                attendeeName: reg.name,
                attendeeEmail: reg.email,
                company: reg.company || '',
                qrCode: `QR-${reg.id}`,
                qrCodeDataUrl: reg.qrCodeDataUrl,
                isConfirmed: reg.isConfirmed || false,
                registrationDate: new Date(reg.registeredAt).toLocaleDateString()
              };
            } catch (eventError) {
              console.error('Error fetching event details:', eventError);
              return null;
            }
          })
        );
        
        // Filter out null entries
        const validTickets = tickets.filter((ticket): ticket is TicketData => ticket !== null);
        setRegisteredTickets(validTickets);
      } catch (error) {
        console.error('Error fetching user tickets:', error);
        setRegisteredTickets([]);
        alert('Unable to load your tickets. Please make sure the backend server is running.');
      }
    };

    fetchUserTickets();
  }, [user.id]);

  // Fetch events from API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/attendee/events`);
        if (!response.ok) {
          throw new Error('Failed to fetch events');
        }
        const data = await response.json();
        console.log('Fetched events for attendee:', data);
        setEvents(data);
      } catch (error) {
        console.error('Error fetching events:', error);
        alert('Failed to load events. Please make sure the backend server is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [currentView]); // Re-fetch when view changes

  // Navigation handlers
  const handleNavigate = (view: string): void => {
    setCurrentView(view);
    if (view === 'events') {
      setSelectedEvent(null);
    }
  };

  const handleSelectEvent = (event: Event): void => {
    setSelectedEvent(event);
    setCurrentView('register');
  };

  const handleBackToEvents = (): void => {
    setSelectedEvent(null);
    setCurrentView('events');
  };

  // Registration handler
  const handleRegister = async (formData: RegistrationFormData): Promise<void> => {
    if (!selectedEvent || !user.id) return;

    try {
      const registrationData = {
        userId: user.id,
        eventId: selectedEvent.id,
        name: formData.name,
        email: formData.email,
        company: formData.company || null
      };

      const response = await fetch(`${API_BASE_URL}/attendee/events/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Registration failed');
      }

      const result = await response.json();

      // Set pending confirmation and show confirmation page
      setPendingConfirmation({
        registrationId: result.id,
        email: formData.email,
        eventName: selectedEvent.name,
      });
      setCurrentView('confirm-registration');

    } catch (error) {
      console.error('Registration error:', error);
      alert(error instanceof Error ? error.message : 'Failed to register for event');
    }
  };

  // Handle confirmed registration
  const handleConfirmed = async (): Promise<void> => {
    if (!selectedEvent || !pendingConfirmation) return;

    try {
      // Fetch updated user registrations
      if (user.id) {
        const response = await fetch(`${API_BASE_URL}/attendee/events/registrations/user/${user.id}`);
        if (response.ok) {
          const registrations = await response.json();
          
          const tickets: TicketData[] = await Promise.all(
            registrations.map(async (reg: any) => {
              const eventResponse = await fetch(`${API_BASE_URL}/attendee/events/${reg.eventId}`);
              const event = await eventResponse.json();
              
              return {
                id: reg.id,
                eventId: reg.eventId,
                eventName: event.name,
                eventDate: event.date,
                eventTime: event.time,
                eventLocation: event.location,
                attendeeName: reg.name,
                attendeeEmail: reg.email,
                company: reg.company,
                qrCode: `QR-${reg.id}`,
                qrCodeDataUrl: reg.qrCodeDataUrl,
                isConfirmed: reg.isConfirmed || false,
                registrationDate: new Date(reg.registeredAt).toLocaleDateString()
              };
            })
          );
          
          setRegisteredTickets(tickets);
        }
      }

      setPendingConfirmation(null);
      setSelectedEvent(null);
      setCurrentView('events');
      setConfirmationEmail(pendingConfirmation.email);
      setShowConfirmation(true);

      setTimeout(() => {
        setShowConfirmation(false);
        setConfirmationEmail('');
      }, 5000);

    } catch (error) {
      console.error('Error updating tickets:', error);
      setPendingConfirmation(null);
      setCurrentView('events');
    }
  };

  // Cancel ticket handler
  const handleCancelTicket = async (ticketId: number): Promise<void> => {
    if (window.confirm('Are you sure you want to cancel this registration?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/attendee/events/registrations/${ticketId}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to cancel registration');
        }

        // Remove ticket from local state after successful API call
        setRegisteredTickets(registeredTickets.filter(t => t.id !== ticketId));
        
        // Refresh events to update available seats
        const eventsResponse = await fetch(`${API_BASE_URL}/attendee/events`);
        if (eventsResponse.ok) {
          const data = await eventsResponse.json();
          setEvents(data);
        }
      } catch (error) {
        console.error('Error canceling registration:', error);
        alert('Failed to cancel registration. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <AttendeeNavigation
        currentView={currentView}
        ticketCount={registeredTickets.length}
        userEmail={user.email}
        onNavigate={handleNavigate}
        onLogout={onLogout}
      />

      {/* Main Content - Router */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading events...</p>
            </div>
          </div>
        ) : (
          <>
            {currentView === 'events' && (
              <EventsPage
                events={events}
                onSelectEvent={handleSelectEvent}
              />
            )}
            
            {currentView === 'register' && selectedEvent && (
              <EventRegistrationPage
                event={selectedEvent}
                onBack={handleBackToEvents}
                onRegister={handleRegister}
              />
            )}
            
            {currentView === 'confirm-registration' && pendingConfirmation && (
              <EventConfirmationPage
                registrationId={pendingConfirmation.registrationId}
                email={pendingConfirmation.email}
                eventName={pendingConfirmation.eventName}
                onConfirmed={handleConfirmed}
              />
            )}
            
            {currentView === 'tickets' && (
              <MyTicketsPage
                tickets={registeredTickets}
                onCancelTicket={handleCancelTicket}
                onBrowseEvents={() => handleNavigate('events')}
              />
            )}
          </>
        )}
      </main>

      {/* Confirmation Modal */}
      {showConfirmation && <AttendeeConfirmationModal email={confirmationEmail} />}
    </div>
  );
};

export default AttendeePortal;
