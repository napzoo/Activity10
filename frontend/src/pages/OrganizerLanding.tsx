import React from 'react';
import { LogOut, Calendar, BarChart3, Users } from 'lucide-react';
import PageLayout from '../components/PageLayout';

interface OrganizerLandingProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
  user?: { id: number; name: string; email: string; role: string; isActive: boolean };
}

const OrganizerLanding: React.FC<OrganizerLandingProps> = ({ currentPage, onNavigate, onLogout, user }) => {
  return (
    <PageLayout currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout}>
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-8">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome, {user?.name}!</h1>
            <p className="text-gray-600 text-lg">Organizer Portal</p>
          </div>

          {/* User Info Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
              <div className="mb-2">
                <p className="text-gray-600 text-sm font-medium mb-1">Email</p>
                <p className="text-lg font-semibold text-gray-900 break-all">{user?.email}</p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Account Status</p>
                <span
                  className={`inline-flex px-3 py-1 rounded-lg font-semibold text-sm ${
                    user?.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {user?.isActive ? '✓ Active' : '✗ Inactive'}
                </span>
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 p-6">
              <Calendar className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">Manage Events</h3>
              <p className="text-gray-700 text-sm">Create, edit, and manage your events</p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200 p-6">
              <Users className="w-12 h-12 text-purple-600 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">Manage Attendees</h3>
              <p className="text-gray-700 text-sm">View and manage event registrations</p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200 p-6">
              <BarChart3 className="w-12 h-12 text-green-600 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">View Analytics</h3>
              <p className="text-gray-700 text-sm">Track event performance and statistics</p>
            </div>
          </div>

          {/* Coming Soon Section */}
          <div className="bg-white rounded-lg shadow-md p-8 border-2 border-dashed border-gray-300">
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Features Coming Soon</h3>
              <p className="text-gray-600 mb-6">
                More organizer features and management tools will be available soon. Contact support for more information.
              </p>
              <button
                onClick={onLogout}
                className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default OrganizerLanding;
