import React, { useState, useEffect } from 'react';
import { Calendar, Users, CheckCircle, TrendingUp, Download } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import { adminMenuItems } from '../config/menuConfig';

interface ReportsAnalyticsProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

interface DashboardMetrics {
  totalEvents: number;
  totalRegistrations: number;
  totalCheckIns: number;
  attendanceRate: number;
}

interface EventAttendance {
  eventId: number;
  eventName: string;
  eventDate: Date;
  totalRegistered: number;
  checkedIn: number;
  attendanceRate: number;
}

const ReportsAnalytics: React.FC<ReportsAnalyticsProps> = ({ currentPage, onNavigate, onLogout }) => {
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalEvents: 0,
    totalRegistrations: 0,
    totalCheckIns: 0,
    attendanceRate: 0,
  });
  const [eventWiseAttendance, setEventWiseAttendance] = useState<EventAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const organizerId = localStorage.getItem('organizerId') || '1'; // Default to 1 if not found

      // Fetch dashboard metrics
      const metricsResponse = await fetch(
        `http://localhost:3001/api/analytics/dashboard?organizerId=${organizerId}`
      );
      if (!metricsResponse.ok) throw new Error('Failed to fetch metrics');
      const metricsData = await metricsResponse.json();
      setMetrics(metricsData);

      // Fetch event-wise attendance
      const attendanceResponse = await fetch(
        `http://localhost:3001/api/analytics/event-wise-attendance?organizerId=${organizerId}`
      );
      if (!attendanceResponse.ok) throw new Error('Failed to fetch attendance data');
      const attendanceData = await attendanceResponse.json();
      setEventWiseAttendance(attendanceData);

      setError(null);
    } catch (err) {
      console.error('Error fetching analytics data:', err);
      setError('Failed to load analytics data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      id: 1,
      label: 'Total Events',
      value: metrics.totalEvents.toString(),
      icon: Calendar,
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-50',
    },
    {
      id: 2,
      label: 'Total Registrations',
      value: metrics.totalRegistrations.toString(),
      icon: Users,
      iconColor: 'text-green-600',
      iconBg: 'bg-green-50',
    },
    {
      id: 3,
      label: 'Total Check-ins',
      value: metrics.totalCheckIns.toString(),
      icon: CheckCircle,
      iconColor: 'text-orange-600',
      iconBg: 'bg-orange-50',
    },
    {
      id: 4,
      label: 'Attendance Rate',
      value: `${metrics.attendanceRate}%`,
      icon: TrendingUp,
      iconColor: 'text-purple-600',
      iconBg: 'bg-purple-50',
    },
  ];

  const handleExportCSV = () => {
    if (!eventWiseAttendance || eventWiseAttendance.length === 0) {
      alert('No data to export');
      return;
    }

    const headers = [
      'Event Name',
      'Date',
      'Total Registered',
      'Checked In',
      'Attendance Rate',
    ];
    const rows = eventWiseAttendance.map((event) => [
      event.eventName,
      new Date(event.eventDate).toLocaleDateString(),
      event.totalRegistered,
      event.checkedIn,
      `${event.attendanceRate}%`,
    ]);

    const csvContent =
      [headers, ...rows].map((row) => row.join(',')).join('\n') +
      '\n';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `event-attendance-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleExportExcel = () => {
    if (eventWiseAttendance.length === 0) {
      alert('No data to export');
      return;
    }

    // Simple Excel export (CSV format works with Excel)
    handleExportCSV();
  };

  return (
    <PageLayout currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout} menuItems={adminMenuItems}>
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-8">
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
              <p className="text-gray-600 mt-1">Track performance and export data</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleExportCSV}
                disabled={eventWiseAttendance.length === 0}
                className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
              <button
                onClick={handleExportExcel}
                disabled={eventWiseAttendance.length === 0}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4" />
                Export Excel
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id}
                  className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-lg ${stat.iconBg}`}>
                      <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Event-wise Attendance Section */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Event-wise Attendance</h2>
            </div>
            {loading ? (
              <div className="p-16 text-center">
                <p className="text-gray-500">Loading...</p>
              </div>
            ) : eventWiseAttendance.length === 0 ? (
              <div className="p-16 text-center">
                <div className="max-w-md mx-auto">
                  <p className="text-lg font-medium text-gray-900 mb-2">
                    No attendance data available
                  </p>
                  <p className="text-gray-500">
                    Once events take place, data will appear here.
                  </p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                        Event Name
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                        Total Registered
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                        Checked In
                      </th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                        Attendance Rate
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {(eventWiseAttendance || []).map((event) => (
                      <tr
                        key={event.eventId}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {event.eventName}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(event.eventDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {event.totalRegistered}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {event.checkedIn}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-green-600 h-2 rounded-full"
                                style={{
                                  width: `${event.attendanceRate}%`,
                                }}
                              />
                            </div>
                            <span className="text-gray-900 font-medium">
                              {event.attendanceRate}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default ReportsAnalytics;