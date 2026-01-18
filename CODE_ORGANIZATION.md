# Code Organization Guide

## ✅ What's Been Done

### Frontend Improvements

#### 1. **Service Layer** (`frontend/src/services/`)
Centralized API communication - no more scattered fetch calls!

- **`api.ts`**: Base API client with common HTTP methods
- **`eventService.ts`**: All event-related API calls
- **`userService.ts`**: User/authentication endpoints
- **`analyticsService.ts`**: Analytics data fetching

**Benefits:**
- Single source of truth for API endpoints
- Type-safe API calls with TypeScript interfaces
- Easy to mock for testing
- Consistent error handling

#### 2. **Context API** (`frontend/src/context/`)
Eliminates prop drilling for authentication state

- **`AuthContext.tsx`**: Manages user login, logout, and auth state
- Provides `useAuth()` hook for easy access anywhere

**Before:**
```tsx
<Component user={user} onLogout={logout} />
  <ChildComponent user={user} onLogout={logout} />
    <GrandchildComponent user={user} onLogout={logout} />
```

**After:**
```tsx
const { user, logout } = useAuth(); // Use anywhere!
```

#### 3. **Custom Hooks** (`frontend/src/hooks/`)
Reusable logic for common operations

- **`useEvents.ts`**: Fetch, create, update, delete events
- **`useNotification.ts`**: Toast/notification system

#### 4. **Updated App Structure**
- [App.tsx](frontend/src/App.tsx) now uses `AuthProvider` wrapper
- [EventsDashboard.tsx](frontend/src/pages/EventsDashboard.tsx) refactored to use new hooks

### Backend Improvements

#### 1. **Authentication Guards** (`backend/src/common/guards/`)
- **`auth.guard.ts`**: Placeholder for JWT authentication
- **`roles.guard.ts`**: Role-based access control

#### 2. **Decorators** (`backend/src/common/decorators/`)
- **`@CurrentUser()`**: Extract authenticated user from request
- **`@Roles(...)`**: Specify required roles for endpoints

#### 3. **Documentation**
- [AUTH_GUIDE.md](backend/AUTH_GUIDE.md): How to use guards and add JWT

---

## 🎯 How to Use the New Structure

### Frontend Examples

#### Using the Auth Context
```tsx
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth();
  
  return (
    <div>
      <p>Welcome, {user?.name}!</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

#### Using Event Service
```tsx
import { useEvents } from '../hooks/useEvents';

function OrganizerEvents() {
  const { user } = useAuth();
  const { events, loading, createEvent, deleteEvent } = useEvents({ 
    organizerId: user?.id 
  });

  const handleCreate = async () => {
    await createEvent({
      title: 'New Event',
      description: '...',
      dateTime: '2026-02-01',
      capacity: 100,
      location: 'Venue'
    });
  };

  return <div>{/* render events */}</div>;
}
```

#### Direct Service Calls (when hooks aren't enough)
```tsx
import { eventService } from '../services/eventService';

async function fetchSpecificEvent(id: number) {
  const event = await eventService.getEventById(id);
  return event;
}
```

### Backend Examples

#### Protect Route (Auth Required)
```typescript
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/guards/auth.guard';

@UseGuards(AuthGuard)
@Get('protected')
async getProtectedData() {
  return { data: 'secret' };
}
```

#### Role-Based Access
```typescript
import { UseGuards } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@UseGuards(AuthGuard, RolesGuard)
@Roles('Admin')
@Delete(':id')
async deleteEvent(@Param('id') id: number) {
  // Only admins can access
}
```

---

## 📂 Recommended Organization for New Organizer Pages

### File Structure
```
frontend/src/
  pages/
    organizer/              # Organizer-specific pages
      OrganizerDashboard.tsx
      CreateEvent.tsx
      ManageAttendees.tsx
      EventAnalytics.tsx
    admin/                  # Admin-only pages
      EventsDashboard.tsx   # (move from pages/)
      ManageTeam.tsx
      ReportsAnalytics.tsx
    shared/                 # Pages accessible by multiple roles
      UserDashboard.tsx
      Login.tsx
  
  components/
    organizer/              # Organizer-specific components
      EventCard.tsx
      AttendeeList.tsx
      QRCodeGenerator.tsx
    admin/                  # Admin-specific components
      UserManagement.tsx
    shared/                 # Reusable components
      Modal.tsx
      PageLayout.tsx
      Sidebar.tsx
```

### Backend Code Reusability

**Endpoints You Can Reuse:**

1. **Events** (`/api/events`)
   - `GET /events?organizerId=X` - Get organizer's events ✅
   - `POST /events` - Create new event ✅
   - `PUT /events/:id` - Update event ✅
   - `DELETE /events/:id` - Delete event ✅

2. **Analytics** (`/api/analytics`)
   - `GET /analytics?organizerId=X` - Organizer stats ✅

3. **Users** (`/api/users`)
   - Use for team management (Staff users)
   - `GET /users?search=...` - Find team members
   - `POST /users` - Add new staff

**What to Add:**

1. **Registration/Ticketing** (if not exists)
   ```typescript
   POST /events/:id/register
   GET /events/:id/attendees
   POST /events/:id/checkin
   ```

2. **QR Code Generation**
   ```typescript
   GET /events/:id/qr-code
   GET /tickets/:id/qr-code
   ```

---

## 🚀 Adding New Organizer Features

### Step 1: Create the Service Method
```typescript
// services/ticketService.ts
export const ticketService = {
  async getEventTickets(eventId: number) {
    return apiClient.get(`/events/${eventId}/tickets`);
  },
  
  async checkInTicket(ticketId: string) {
    return apiClient.post(`/tickets/${ticketId}/checkin`);
  },
};
```

### Step 2: Create Custom Hook (Optional)
```typescript
// hooks/useTickets.ts
export const useTickets = (eventId: number) => {
  const [tickets, setTickets] = useState([]);
  
  const checkIn = async (ticketId: string) => {
    await ticketService.checkInTicket(ticketId);
    await fetchTickets(); // refresh
  };
  
  return { tickets, checkIn };
};
```

### Step 3: Create the Page Component
```tsx
// pages/organizer/ManageAttendees.tsx
function ManageAttendees() {
  const { user } = useAuth();
  const { tickets, checkIn } = useTickets(eventId);
  
  return <div>{/* UI */}</div>;
}
```

### Step 4: Add Backend Endpoint (if needed)
```typescript
// backend/src/registration/registration.controller.ts
@UseGuards(AuthGuard, RolesGuard)
@Roles('Organizer', 'Admin')
@Post('checkin/:ticketId')
async checkIn(
  @CurrentUser() user: User,
  @Param('ticketId') ticketId: string
) {
  return this.registrationService.checkIn(ticketId, user.id);
}
```

---

## 🎨 Benefits of This Structure

### ✅ **No Breaking Changes**
- Existing code still works
- Components can be migrated gradually
- Old fetch calls coexist with new services

### ✅ **Code Reusability**
- Backend: `organizerId` query param works for both Admin and Organizer
- Frontend: Same service layer, different filters
- Hooks can be reused across multiple pages

### ✅ **Easier to Maintain**
- Change API URL? Update one file (`api.ts`)
- Add auth token? One line in `AuthContext`
- Fix a bug? Update the service, all pages benefit

### ✅ **Better Type Safety**
- TypeScript interfaces in services
- Auto-completion in your IDE
- Catch errors before runtime

### ✅ **Scalable**
- Easy to add new features
- Clear separation of concerns
- Ready for team collaboration

---

## 📝 Migration Checklist

- [x] Create service layer
- [x] Create AuthContext
- [x] Add backend guards
- [x] Refactor App.tsx
- [x] Refactor EventsDashboard (example)
- [ ] Refactor OrganizerDashboard to use hooks
- [ ] Create organizer-specific pages
- [ ] Add JWT authentication (when ready)
- [ ] Move pages into role-based folders

---

## 🔗 Quick Links

- [Frontend Services](frontend/src/services/)
- [Custom Hooks](frontend/src/hooks/)
- [Auth Context](frontend/src/context/AuthContext.tsx)
- [Backend Auth Guide](backend/AUTH_GUIDE.md)
- [Updated EventsDashboard Example](frontend/src/pages/EventsDashboard.tsx)

---

## 💡 Tips

1. **Start with services**: Replace fetch calls one component at a time
2. **Use context everywhere**: No more prop drilling
3. **Create hooks for complex logic**: Keep components clean
4. **Backend guards are ready**: Just add JWT when needed
5. **Organize by feature**: Group related files together

Ready to build the organizer side! 🚀
