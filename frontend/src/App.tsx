import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import EventsDashboard from './pages/Admin_EventsDashboard';
import OrganizerDashboard from './pages/Admin_OrganizerDashboard';
import ManageTeam from './pages/Admin_ManageTeam';
import ReportsAnalytics from './pages/Admin_ReportsAnalytics';
import UserDashboard from './pages/UserDashboard';
import StaffLanding from './pages/StaffLanding';
import OrganizerDashboardNew from './pages/Org_OrganizerDashboardNew';
import ManageAttendees from './pages/Org_ManageAttendees';
import TixScanner from './pages/Org_tix-scanner';
import OrgMyEvents from './pages/Org_myEvents';
import AttendeePortal from './pages/AttendeePortal';

type Page = 'login' | 'events-dashboard' | 'organizer-dashboard' | 'manage-team' | 
  'reports-analytics' | 'user-dashboard' | 'staff-landing' | 'organizer-dashboard-new' | 
  'manage-attendees' | 'tix-scanner' | 'my-events' | 'attendee-events';

/**
 * Main app router component
 * Uses AuthContext for state management
 */
const AppRouter: React.FC = () => {
  const { user, isAuthenticated, login, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('login');

  const handleLogin = async (email: string, password: string) => {
    // Call the unified auth endpoint to login
    const response = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) {
      throw new Error('Login failed');
    }
    
    const userData = await response.json();
    
    // Update auth context with user data
    await login(email, password);

    // Route based on user role
    if (userData.role === 'Admin') {
      setCurrentPage('events-dashboard');
    } else if (userData.role === 'Organizer' || userData.role === 'Staff') {
      setCurrentPage('organizer-dashboard-new');
    } else if (userData.role === 'Attendee') {
      setCurrentPage('attendee-events');
    } else {
      setCurrentPage('user-dashboard');
    }
  };

  const handleLogout = () => {
    logout();
    setCurrentPage('login');
  };

  const handleNavigation = (page: Page) => {
    // Prevent non-admin users from accessing admin pages
    const adminPages: Page[] = ['events-dashboard', 'organizer-dashboard', 'manage-team', 'reports-analytics'];
    
    if (adminPages.includes(page) && user?.role !== 'Admin') {
      // Redirect non-admins back to their landing page
      if (user?.role === 'Organizer' || user?.role === 'Staff') {
        setCurrentPage('organizer-dashboard-new');
      } else if (user?.role === 'Attendee') {
        setCurrentPage('attendee-events');
      } else {
        setCurrentPage('user-dashboard');
      }
      return;
    }
    
    setCurrentPage(page);
  };

  // shared props cast to any to avoid prop-type mismatch errors in child components
  const pageProps: any = { currentPage, onNavigate: handleNavigation, onLogout: handleLogout, user };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  switch (currentPage) {
    case 'events-dashboard':
      return user?.role === 'Admin' ? <EventsDashboard {...pageProps} /> : <UserDashboard {...pageProps} />;
    case 'organizer-dashboard':
      return user?.role === 'Admin' ? <OrganizerDashboard {...pageProps} /> : <UserDashboard {...pageProps} />;
    case 'manage-team':
      return user?.role === 'Admin' ? <ManageTeam {...pageProps} /> : <UserDashboard {...pageProps} />;
    case 'reports-analytics':
      return user?.role === 'Admin' ? <ReportsAnalytics {...pageProps} /> : <UserDashboard {...pageProps} />;
    case 'staff-landing':
      return <StaffLanding {...pageProps} />;
    case 'organizer-dashboard-new':
      return <OrganizerDashboardNew {...pageProps} />;
    case 'manage-attendees':
      return <ManageAttendees {...pageProps} />;
    case 'tix-scanner':
      return <TixScanner {...pageProps} />;
    case 'my-events':
      return <OrgMyEvents {...pageProps} />;
    case 'user-dashboard':
      return <UserDashboard {...pageProps} />;
    case 'attendee-events':
      return user?.role === 'Attendee' ? <AttendeePortal user={{ id: user.id, email: user.email, name: user.name }} onLogout={handleLogout} /> : <Login onLogin={handleLogin} />;
    default:
      // Default routing based on role
      if (user?.role === 'Admin') {
        return <EventsDashboard {...pageProps} />;
      } else if (user?.role === 'Organizer' || user?.role === 'Staff') {
        return <OrganizerDashboardNew {...pageProps} />;
      } else if (user?.role === 'Attendee') {
        return <AttendeePortal user={{ id: user.id, email: user.email, name: user.name }} onLogout={handleLogout} />;
      } else {
        return <UserDashboard {...pageProps} />;
      }
  }
};

/**
 * App wrapper with AuthProvider
 */
const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
};

export default App;
