# Bókun Feature Implementation Roadmap

To achieve full parity between our custom operator dashboard and the Bókun native back-office experience, we will implement the following features in upcoming updates based on the Bókun frontend requirements.

## Upcoming Dashboard Enhancements

### 1. Dynamic Start Times
Currently, the system injects a default `09:00` start time to bypass mandatory API requirements. 
* **Feature:** Allow users to choose their exact start time(s) during the tour creation process.
* **Fields needed:** 
  * Time selector (Hour / Minute)
  * Internal label (Only visible to operator)
  * External label (Visible to customers on widgets)
  * Product code
  * Flags

### 2. Pricing Categories Selection
Currently, the payload defaults to `Adults` and `Children`.
* **Feature:** Add a dynamic selector in the wizard so operators can enable/disable specific pricing tiers for a tour.
* **Available Options:**
  * Adults (`#1140725`)
  * Children (`#1140727`)
  * Infant (`#1140728`)
  * Senior (`#1140729`)
  * Youth (`#1140726`)

### 3. Meeting Type & Location
Currently, it defaults to a generic `MEET_ON_LOCATION` without an address.
* **Feature:** Operators will configure the meeting type and precise location directly from the dashboard.
* **Requirements:**
  * Option to toggle pick-up service vs meet on location.
  * Input for physical address.
  * Conversion/input of GPS coordinates (Latitude and Longitude) to map to Bókun's `meetingPointAddresses`.

### 4. Cancellation Policy Selection
Currently, the payload defaults to the `Non refundable` policy using the ID `#256663`.
* **Feature:** Operators will select the appropriate cancellation policy from a drop-down during creation.
* **Requirements:**
  * Fetch available cancellation policies from `/restapi/v2.0/cancellation/policies?pageNo=0`
  * Dropdown selector binding the `cancellationPolicyId`.
