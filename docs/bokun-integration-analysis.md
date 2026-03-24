# Bókun Integration & Local Experiences CRUD Analysis

## 1. Current State Analysis

Based on the inspection of the codebase, here is how tours and experiences are currently handled:

### Database (`tours` table)
- **Existing Fields:** `id`, `bokun_product_id` (UNIQUE NOT NULL), `slug` (UNIQUE NOT NULL), `title` (JSONB), `price_per_person`, `duration_hours`, `difficulty`, `max_guests`, `is_active`, `tagline`, `is_featured`, `description`, `bokun_synced_at`, `channels`.
- **Constraint Issue:** `bokun_product_id` is currently `NOT NULL`. This prevents creating purely local experiences without a valid Bókun product.

### Frontend Data (`src/lib/tour-data.ts`)
- The frontend currently relies on a hardcoded static dictionary for editorial content (`summary`, `included`, `whatToBring`, `cancellationPolicy`, `safetyInfo`, `meetingInstructions`).
- In order to make these fully manageable via the operator dashboard, this data needs to be migrated to the database.

### Bókun API Alignment (`src/lib/bokun.ts`)
- To successfully sync a tour to Bókun in the future via `createBokunActivity`, the following fields are required:
  - `titleEn`
  - `descriptionEn`
  - `durationHours`
  - `maxGuests`
  - `pricePerPerson`
  - `category` (e.g. `ATV_OR_QUAD_TOUR`)
  - `includedItems` (array of strings)
  - `difficulty` (`Beginner`, `Intermediate`, `Advanced`, `Any`)

### Availability
- Availability is currently fetched directly from Bókun's API using `getAvailabilityRange` (`/activity.json/{id}/availabilities`).
- There is no local table to store calendar slots or capacities for local-only tours.

---

## 2. Proposed Implementation Plan

To allow user-operators to create and manage local experiences (CRUD) including their availability, while keeping types and attributes completely aligned for a future Bókun sync, we need to implement the following changes:

### Phase 1: Database Schema Updates
1. **Modify `tours` table:**
   - Change `bokun_product_id` to allow `NULL` (or allow a specific prefix like `LOCAL-<uuid>`).
   - Add a `category` column (TEXT) to align with Bókun's `ExperienceCategoryDto`.
   - Add a `content` column (JSONB) to store translated editorial text currently locked in `tour-data.ts` (or add individual JSONB columns: `included_items`, `what_to_bring`, `cancellation_policy`, `safety_info`, `meeting_instructions`).
2. **Create `tour_availabilities` table:**
   - `id` (UUID PRIMARY KEY)
   - `tour_id` (UUID FOREIGN KEY to `tours`)
   - `date` (DATE)
   - `time` (TEXT, e.g., '09:00', '14:30')
   - `total_capacity` (INTEGER)
   - `booked_seats` (INTEGER DEFAULT 0) - This allows us to calculate `remaining_capacity`.

### Phase 2: API & Backend Updates
1. **Update Tour CRUD (`/api/operator/tours`)**:
   - Make `bokun_product_id` optional in the `POST` request.
   - Support updating the new content arrays (`includedItems`, `whatToBring`, etc.).
2. **Create Availability CRUD (`/api/operator/tours/[id]/availability`)**:
   - Build endpoints to create, read, update, and delete time slots for a local tour.
3. **Update Frontend Tour Fetching**:
   - Refactor `getTourContent` in `tour-data.ts` to fetch editorial data from the `tours` database table instead of the hardcoded object.

### Phase 3: Dashboard UI Extensions
1. **Tour Form Expansion (`/en/operator/tours`)**:
   - Add input fields for the `category` dropdown (populated with Bókun categories).
   - Add dynamic list inputs for `Included items` and `What to bring`.
   - Add rich text / textareas for `Cancellation Policy`, `Safety Info`, and `Meeting Instructions`.
2. **Availability Calendar Manager**:
   - Build a generic calendar UI where the operator can select dates, add multiple time slots (e.g., 09:00, 15:00), and define the default capacities.
   - This UI should save data to the new local `tour_availabilities` table.

## Summary
By applying these database additions and modifying the creation form to accept Bókun-equivalent attributes, all local experiences created will perfectly match the `BokunCreateActivityParams` interface. When the sync feature is enabled in a later phase, the dashboard can simply trigger `createBokunActivity` using the neatly organized local database rows.
