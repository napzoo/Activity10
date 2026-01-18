import React, { useState, useEffect } from 'react';
import { Search, UserPlus } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import Modal from '../components/Modal';
import { adminMenuItems } from '../config/menuConfig';

interface TeamMember {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'Organizer' | 'Staff';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ManageTeamProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
  user?: { id: number; name: string; email: string; role: string; isActive: boolean };
}

const ManageTeam: React.FC<ManageTeamProps> = ({ currentPage, onNavigate, onLogout, user }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Organizer' as const,
    password: '',
  });

  // Check if current user is admin
  const isCurrentUserAdmin = user?.role === 'Admin';

  // Fetch users on mount and when search changes
  useEffect(() => {
    fetchUsers();
  }, [searchQuery]);

  // Auto-dismiss notification after 4 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const url = searchQuery
        ? `http://localhost:3001/api/users?search=${encodeURIComponent(searchQuery)}`
        : 'http://localhost:3001/api/users';
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch users');
      const data = await response.json();
      setTeamMembers(data);
    } catch (err) {
      setNotification({
        type: 'error',
        message: err instanceof Error ? err.message : 'Error fetching users',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      // Validation
      if (!formData.name.trim() || !formData.email.trim() || !formData.password.trim()) {
        setNotification({
          type: 'error',
          message: 'Name, email, and password are required',
        });
        return;
      }

      setLoading(true);
      const response = await fetch('http://localhost:3001/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create user');
      }

      const newUser = await response.json();
      setTeamMembers([...teamMembers, newUser]);
      setNotification({
        type: 'success',
        message: 'User created successfully!',
      });
      setShowAddModal(false);
      setFormData({ name: '', email: '', role: 'Organizer', password: '' });
    } catch (err) {
      setNotification({
        type: 'error',
        message: err instanceof Error ? err.message : 'Error creating user',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (memberId: number) => {
    try {
      // Prevent admin from deactivating themselves
      if (isCurrentUserAdmin && user?.id === memberId) {
        setNotification({
          type: 'error',
          message: 'You cannot deactivate your own admin account',
        });
        return;
      }

      const response = await fetch(`http://localhost:3001/api/users/${memberId}/toggle-status`, {
        method: 'PATCH',
      });

      if (!response.ok) throw new Error('Failed to toggle status');

      const updatedUser = await response.json();
      setTeamMembers(teamMembers.map((m) => (m.id === memberId ? updatedUser : m)));
      const statusAction = updatedUser.isActive ? 'activated' : 'deactivated';
      setNotification({
        type: 'success',
        message: `User ${statusAction} successfully!`,
      });
    } catch (err) {
      setNotification({
        type: 'error',
        message: err instanceof Error ? err.message : 'Error toggling status',
      });
    }
  };

  return (
    <PageLayout currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout} menuItems={adminMenuItems}>
      <div className="flex-1 overflow-auto">
        {/* Notification Toast */}
        {notification && (
          <div
            className={`fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white font-medium animate-fade-in z-50 ${
              notification.type === 'success'
                ? 'bg-green-500'
                : 'bg-red-500'
            }`}
          >
            {notification.message}
          </div>
        )}

        <div className="max-w-7xl mx-auto p-8">
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Manage Team</h1>
              <p className="text-gray-600 mt-1">Control access and manage user roles</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Add User
            </button>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-gray-500">
                      Loading...
                    </td>
                  </tr>
                ) : teamMembers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-gray-500 italic">
                      No users found matching your search.
                    </td>
                  </tr>
                ) : (
                  teamMembers.map((member) => (
                    <tr key={member.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-6 py-4 text-gray-900">{member.name}</td>
                      <td className="px-6 py-4 text-gray-600">{member.email}</td>
                      <td className="px-6 py-4 text-gray-900">{member.role}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            member.isActive
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {member.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleToggleStatus(member.id)}
                          disabled={isCurrentUserAdmin && user?.id === member.id && member.isActive}
                          title={isCurrentUserAdmin && user?.id === member.id && member.isActive ? 'You cannot deactivate your own admin account' : ''}
                          className={`text-sm font-medium transition-colors ${
                            isCurrentUserAdmin && user?.id === member.id && member.isActive
                              ? 'text-gray-400 cursor-not-allowed'
                              : member.isActive
                              ? 'text-red-600 hover:text-red-800'
                              : 'text-green-600 hover:text-green-800'
                          }`}
                        >
                          {member.isActive ? 'Deactivate' : 'Activate'}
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

      {/* Add User Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New User"
        footer={
          <>
            <button
              onClick={() => setShowAddModal(false)}
              className="px-5 py-2.5 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create User'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter full name"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="user@example.com"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Role <span className="text-red-500">*</span>
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
            >
              <option value="Admin">Admin</option>
              <option value="Organizer">Organizer</option>
              <option value="Staff">Staff</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Enter password"
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
            />
          </div>
        </div>
      </Modal>
    </PageLayout>
  );
};

export default ManageTeam;