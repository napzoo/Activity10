import React from 'react';
import { LogOut, ClipboardList, CheckCircle, HelpCircle } from 'lucide-react';

interface StaffLandingProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
  user?: { id: number; name: string; email: string; role: string; isActive: boolean };
}

const StaffLanding: React.FC<StaffLandingProps> = ({ currentPage, onNavigate, onLogout, user }) => {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-8 py-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Event Portal</h1>
          <button
            onClick={onLogout}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        <div className="max-w-7xl mx-auto p-8">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome, {user?.name}!</h1>
            <p className="text-gray-600 text-lg">{user?.role} Portal</p>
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
              <ClipboardList className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">View Assigned Tasks</h3>
              <p className="text-gray-700 text-sm">See your assigned tasks and responsibilities</p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border border-orange-200 p-6">
              <CheckCircle className="w-12 h-12 text-orange-600 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">Complete Tasks</h3>
              <p className="text-gray-700 text-sm">Mark tasks as complete and provide updates</p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200 p-6">
              <HelpCircle className="w-12 h-12 text-purple-600 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">Get Support</h3>
              <p className="text-gray-700 text-sm">Contact support for assistance and questions</p>
            </div>
          </div>

          {/* Coming Soon Section */}
          <div className="bg-white rounded-lg shadow-md p-8 border-2 border-dashed border-gray-300">
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Features Coming Soon</h3>
              <p className="text-gray-600 mb-6">
                Additional {user?.role?.toLowerCase()} features and management tools will be available soon. Contact your supervisor for more information.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffLanding;
