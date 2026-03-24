# Dynamic Bókun Configuration UI

This plan outlines the steps necessary to transform the hardcoded Bókun integration into a robust, dynamic UI inside the Operator Dashboard allowing precise granular control over the Experiences created on Bókun.

## User Review Required
> [!IMPORTANT]
> **Database Schema Changes:** Should we store these new fields (e.g., `start_times`, `child_price`, `meeting_address`) in the local Supabase `tours` table as well? If so, I will generate a migration file `005_add_tour_dynamic_fields.sql`. If you only want them sent to Bókun, I will skip the migration. Please confirm!

## Proposed Changes

### Database Schema (Optional depending on feedback)
#### [NEW] `supabase/migrations/005_add_tour_dynamic_fields.sql`
- Add columns to `tours` table: `start_times (text[])`, `price_child (numeric)`, `meeting_type (text)`, `meeting_address (text)`.

### Frontend Components
#### [MODIFY] [src/components/dashboard/ToursTable.tsx](file:///c:/Users/ASUS/Desktop/adventure-landing-boilerplate/src/components/dashboard/ToursTable.tsx)
- **State Expansion:** Update `newTour` useState to include `startTimes` (array of string times), `priceAdult`, `priceChild`, `meetingType` (dropdown: 'MEET_ON_LOCATION' | 'PICKUP'), and `meetingAddress`.
- **Form Controls:** Add input components to the "Add Tour" modal to manage these states. This will include a dynamic list for start times, a toggle/dropdown for meeting type, and specific price inputs for Adults and Children.

### Backend API Routes
#### [MODIFY] [src/app/api/operator/bokun/activity/route.ts](file:///c:/Users/ASUS/Desktop/adventure-landing-boilerplate/src/app/api/operator/bokun/activity/route.ts)
- **Request Parsing:** Update the JSON payload parsing to accept the new dynamic fields sent from the dashboard.
- **Payload Forwarding:** Pass the parameters along to the [createBokunActivity](file:///c:/Users/ASUS/Desktop/adventure-landing-boilerplate/src/lib/bokun.ts#418-542) library function.

### Core Integration Library
#### [MODIFY] [src/lib/bokun.ts](file:///c:/Users/ASUS/Desktop/adventure-landing-boilerplate/src/lib/bokun.ts)
- **Function Signature:** Expand the [createBokunActivity](file:///c:/Users/ASUS/Desktop/adventure-landing-boilerplate/src/lib/bokun.ts#418-542) function signature to accept the dynamic mapping configuration.
- **REST Payload Substitution:** Replace the hardcoded `startTimes` (09:00), adult/child `pricingCategories`, `experiencePriceRules` amounts, and `meetingType` sections with the variables passed by the function arguments.

## Verification Plan
### Automated Tests
- Validate that the dashboard form state tracks properties correctly without type or react warnings.
- Test JSON parsing in the API route endpoint to catch invalid data formats.
### Manual Verification
- Render the new UI on the Operator dashboard.
- Create a test tour with distinct start times (e.g., `10:30`, `15:00`), varied Pricing (Adult: 90/Child: 45), and a custom pickup address. 
- Ensure the API successfully creates the tour with the dynamic rules instead of the defaults, checking the Bókun operator portal to verify the correct mapping.
