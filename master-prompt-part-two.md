Before implementing anything, review and strictly follow:
- master-prompt.md
- plan.md

The goal is to extend the existing premium tour operator frontend into a reusable client delivery system.

This is not a marketplace.
This is not one shared website for all operators.

This system is a premium Bókun wrapper service where each client receives:

1. their own website frontend
2. their own domain
3. their own Bókun account
4. their own private operator login
5. their own dashboard
6. their own tours, bookings, customers and business overview
7. optional ongoing maintenance and support provided by us

The existing frontend already exists and must be reused as the visual foundation.
Do not redesign the whole public website.
Extend the current frontend and keep the same premium visual language.

The final product must be a reusable boilerplate that can be deployed for multiple different tour operator clients.
Each client must feel like they received their own custom platform, while the underlying codebase stays reusable.

Each client must have complete separation of:
- branding assets
- domain
- Bókun credentials
- tours
- bookings
- customers
- analytics
- review links
- dashboard data

Architecture goals:
- one reusable codebase
- one client = one frontend deployment on their own domain
- one client = one Bókun account
- one client = one isolated dashboard
- our service sits as a wrapper around Bókun
- Bókun remains the source of truth for bookings, availability and reservation synchronization

Important rule:
The calendar and reservation system must be extremely reliable.
Avoid overbooking.
Avoid any frontend-controlled availability logic.
Availability must be read from Bókun and reservations must be written back to Bókun through a secure backend layer.

Do not call Bókun directly from the browser.
All Bókun communication must go through a secure backend/API layer.
API credentials must be stored securely and never exposed to the frontend.

The system must be built using:
- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui where useful
- GSAP and Framer Motion where already aligned with the current visual direction
- Supabase Auth and database
- PostgreSQL
- secure server-side API routes
- modular, production-grade architecture

PUBLIC WEBSITE REQUIREMENTS

Use the existing premium landing page as the main public website.
Retain the existing visual system:
- premium dark luxury adventure style
- sharp-edged UI
- strong typography
- cinematic imagery
- premium but clear conversion-focused layout

The public site must remain simple and premium.
It should impress users but still be very easy to use.

The public website must support:
- homepage / landing page
- tour listing if needed
- tour detail page
- booking flow
- contact / practical info
- multilingual support if already enabled

TOUR DETAIL PAGE

Add a premium tour detail page for each tour.

This page must feel like a high-end direct-booking product page, not a generic tourism page.

The tour detail page must include:
- hero image or gallery
- tour title
- short premium summary
- booking widget
- price
- duration
- difficulty or experience level if relevant
- included items
- what to bring
- meeting point information
- cancellation information
- reviews or trust indicators
- safety information
- Google Maps section for the meeting point / start location
- strong booking CTA

The Google Maps section is required.
It should clearly show where the tour starts and help users navigate easily.

The page must be conversion-focused, but visually elegant and uncluttered.

BOOKING BEHAVIOR

The booking widget must allow the customer to:
- select a tour
- select a date
- select a time slot
- select number of guests
- see calculated price
- confirm reservation

The experience must feel extremely simple.
Avoid too many fields.
Avoid overwhelming options.

A customer should be able to understand the tour and start booking within seconds.

When a booking is made:
- the request goes through our secure backend
- the booking is created in the correct client’s Bókun account
- availability is updated through Bókun
- confirmation data is stored in our system
- the booking appears in the client dashboard
- the customer receives confirmation

BÓKUN INTEGRATION REQUIREMENTS

Each client uses their own Bókun account.
Do not build a shared Bókun model.
Do not mix multiple clients under one operational inventory layer.

For every client:
- store their Bókun credentials securely
- map their tours to the frontend
- fetch availability from their Bókun account
- create bookings in their Bókun account
- receive booking updates from their Bókun account
- keep the dashboard synchronized with their Bókun data

Bókun must be treated as the authoritative booking and availability layer.

The system must be designed using strong API best practices:
- server-side secret handling
- encrypted credential storage
- tenant-aware request routing
- webhook validation
- idempotent sync operations
- error logging
- retry logic where needed
- audit trail for sync events

OPERATOR LOGIN AND DASHBOARD

Add login functionality for the client/operator.

This is not a customer account area.
This is a private operator login for the tour company.

Each operator must log in on their own domain and only access their own business data.

The dashboard must look premium, modern and trustworthy, but remain simple and easy to use.
Do not overload the interface with too many options.

The style should feel high-end and productized, similar to a clean SaaS dashboard, but adapted to tourism operators who are not highly technical.

The dashboard should prioritize clarity and immediate business visibility.

The dashboard must include:
- overview screen
- booking list
- calendar
- customers
- business summary

DASHBOARD OVERVIEW

When the operator logs in, show a clean overview with:
- bookings today
- bookings this week
- revenue today
- revenue this month
- direct bookings vs external bookings
- remaining seats for upcoming tours
- recent reservations

This screen must make the operator instantly understand what is happening in their business.

BOOKINGS VIEW

The bookings section must show:
- customer name
- phone
- email
- tour
- date
- time
- number of guests
- source
- status

The operator must be able to:
- browse bookings
- filter bookings
- inspect booking details
- manually add a booking if needed
- cancel or edit a booking if supported by the business logic

CALENDAR VIEW

The calendar is critical and must be easy to understand.
It should show:
- scheduled tours
- booked seats
- remaining capacity
- booking status

The operator must be able to quickly understand which departures are full, almost full or still open.

CUSTOMERS VIEW

The client should also have a simple customer list where they can view:
- guest name
- contact details
- past bookings
- upcoming bookings
- total visits if available

Keep this simple and useful.
Do not turn it into an overly complex CRM.

PREMIUM BUT SIMPLE UX RULE

The entire product must feel premium and modern, but simple enough for everyday use.

Important UX rules:
- do not overwhelm users
- do not add unnecessary admin complexity
- keep the interface focused
- expose only the features that matter
- prioritize speed, clarity and trust
- keep actions obvious
- design for operators who want control without technical friction

This system should feel more premium than a typical tourism booking site, but easier to use than enterprise software.

MULTI-CLIENT DELIVERY MODEL

This is a boilerplate system used to deliver projects to multiple clients.

For each new client, the implementation model is:
- reuse the existing frontend system
- adapt copy, images and content
- connect the new client’s Bókun account
- configure their tours and meeting points
- deploy their frontend on their domain
- enable their operator login and isolated dashboard
- optionally provide ongoing maintenance and support

ONGOING SERVICE MODEL

The system must support a business model where we sell:
- setup and implementation
- branding adaptation
- Bókun connection
- deployment
- optional hosting
- optional maintenance
- optional future updates

The product should be built so that we can onboard multiple tour operator clients efficiently using the same reusable system.

FINAL GOAL

Build a premium reusable tour booking platform wrapper around Bókun where:
- every client gets their own website on their own domain
- every client gets their own operator dashboard
- every client uses their own Bókun account
- bookings and calendars remain highly reliable
- the UI feels premium and modern
- the product stays simple and easy to use
- the system is secure, scalable and maintainable
- the existing frontend is reused and extended, not replaced
- the tour detail page and operator login/dashboard are added as core missing parts

The final result must feel like a complete client-ready product, not just a landing page.