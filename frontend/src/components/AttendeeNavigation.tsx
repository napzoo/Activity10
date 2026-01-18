import React from 'react';
import { Ticket, LogOut } from 'lucide-react';

interface NavigationProps {
  currentView: string;
  ticketCount: number;
  userEmail: string | null;
  onNavigate: (view: string) => void;
  onLogout: () => void;
}

const Navigation: React.FC<NavigationProps> = ({ 
  currentView, 
  ticketCount,
  userEmail,
  onNavigate,
  onLogout
}) => {

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Ticket className="w-8 h-8 text-blue-600 mr-2" />
            <span className="text-xl font-bold text-gray-900">EventHub</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => onNavigate('events')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                currentView === 'events' || currentView === 'register'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Events
            </button>
            <button
              onClick={() => onNavigate('tickets')}
              className={`px-4 py-2 rounded-lg transition-colors relative ${
                currentView === 'tickets'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              My Tickets
              {ticketCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {ticketCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2 pl-4 border-l border-gray-200">
              <span className="text-sm text-gray-600">{userEmail}</span>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;