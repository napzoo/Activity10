import { LayoutDashboard, Users, Ticket, BarChart3, Calendar, ClipboardList, UserCheck } from 'lucide-react';
import type { MenuItem } from '../types/menu.types';

// Admin menu items
export const adminMenuItems: MenuItem[] = [
  { id: 'events-dashboard', label: 'Events Dashboard', icon: LayoutDashboard },
  { id: 'organizer-dashboard', label: 'Organizer Dashboard', icon: LayoutDashboard },
  { id: 'manage-team', label: 'Manage Team', icon: Users },
  { id: 'reports-analytics', label: 'Reports & Analytics', icon: BarChart3 },
];

// Organizer menu items
export const organizerMenuItems: MenuItem[] = [
  { id: 'organizer-dashboard-new', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'my-events', label: 'My Events', icon: Calendar },
  { id: 'manage-attendees', label: 'Manage Attendees', icon: Users },
  { id: 'tix-scanner', label: 'Check-In Scanner', icon: UserCheck },
];

// Staff menu items
export const staffMenuItems: MenuItem[] = [
  { id: 'staff-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'my-events', label: 'My Events', icon: Calendar },
  { id: 'assigned-events', label: 'Assigned Events', icon: Calendar },
  { id: 'check-in', label: 'Check-In', icon: UserCheck },
  { id: 'attendee-list', label: 'Attendee List', icon: ClipboardList },
];

// User/Attendee menu items
export const userMenuItems: MenuItem[] = [
  { id: 'my-tickets', label: 'My Tickets', icon: Ticket },
  { id: 'browse-events', label: 'Browse Events', icon: Calendar },
  { id: 'my-profile', label: 'My Profile', icon: Users },
];
