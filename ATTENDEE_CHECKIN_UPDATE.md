# Attendee Check-In Update

## Database Migration

Run this SQL to add the `eventRegId` column to the attendees table:

```sql
ALTER TABLE attendees ADD COLUMN eventRegId INT NULL;
CREATE INDEX idx_attendees_eventRegId ON attendees(eventRegId);
```

Or run the file: `backend/UPDATE_ATTENDEE_TABLE.sql`

## Code Changes Made

1. **attendee.entity.ts**: Added `eventRegId` column
2. **registration.service.ts**: 
   - Updated `checkInAttendee()` to find attendee by `eventRegId` and only update `checkinTime`
   - Added `createAttendeeForRegistration()` method to create attendee records
3. **registration.controller.ts**: Updated parameter name from `confirmationCode` to `qrCode`

## What You Need to Do

In your **events.service.ts** file (or wherever you handle registration confirmation), after a registration is confirmed, you need to create the attendee record:

```typescript
// In your confirmRegistration method, after setting registration.isConfirmed = true:

import { RegistrationService } from '../registration/registration.service';

// In constructor:
constructor(
  // ... your existing dependencies
  private registrationService: RegistrationService,
) {}

// After confirming registration:
registration.isConfirmed = true;
registration.ticketToken = ticketToken;
await this.eventRegistrationsRepository.save(registration);

// Create attendee record
await this.registrationService.createAttendeeForRegistration(registration);
```

## How It Works Now

1. User registers → creates `event_registration` record
2. User confirms → creates `attendee` record with `eventRegId` linking to the registration
3. User scans QR at event → updates `attendee.checkinTime` only
4. No duplicate attendee records are created during check-in

## Testing

1. Run the SQL migration
2. Update your confirmation logic to call `createAttendeeForRegistration()`
3. Restart backend
4. Test the flow: register → confirm → scan QR
