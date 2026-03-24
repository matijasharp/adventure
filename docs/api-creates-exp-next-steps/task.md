# Phase 2: Dynamic Bókun Dashboard UI Configuration

The backend syncing layer is complete and successfully passes all strict Bókun V2 API requirements. Now, we must transition from hardcoded defaults to dynamic inputs selected by the operator during tour creation.

## Objectives
- [ ] Add Form Inputs in the Operator Dashboard ([ToursTable.tsx](file:///c:/Users/ASUS/Desktop/adventure-landing-boilerplate/src/components/dashboard/ToursTable.tsx)) for Bókun fields.
- [ ] Parse new fields in the Tour Creation API route.
- [ ] Replace hardcoded values in [src/lib/bokun.ts](file:///c:/Users/ASUS/Desktop/adventure-landing-boilerplate/src/lib/bokun.ts) with dynamic parameters.
- [ ] Determine if local database schema needs expansion via a new migration, and apply if necessary.

## Implementation Steps
- [ ] **Step 1: Database Migration (Optional/Required)** Add missing columns to `tours` for local parity.
- [ ] **Step 2: Dashboard UI State** Expand `newTour` state to hold `start_times`, `price_child`, `meeting_type`, and `meeting_address`.
- [ ] **Step 3: UI Form Components** Build the React form inputs for Start Times, Child Pricing, and Meeting rules.
- [ ] **Step 4: API Payload Expansion** Update `/api/operator/bokun/activity` to parse the new fields.
- [ ] **Step 5: Bókun Utility Function** Connect the dynamic arguments to the [createBokunActivity](file:///c:/Users/ASUS/Desktop/adventure-landing-boilerplate/src/lib/bokun.ts#418-542) JSON payload.
