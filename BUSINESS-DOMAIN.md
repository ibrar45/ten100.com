# Business Domain - ten100

## Product Vision
`ten100` is a multi-tenant rental platform backend for properties and hostels.  
It connects listing owners with tenants through discovery, management, and communication workflows.

## Primary Users and Roles
- `tenant`: Searches listings, views details, starts chats, sends messages.
- `property_owner`: Creates and manages property listings, responds to tenant messages.
- `hostel_owner`: Creates and manages hostel listings and room inventory, responds to tenant messages.
- `admin`: Platform-level oversight and privileged actions.

## Core Business Problems Solved
- Centralized listing management for owners.
- Easy discovery of rental options for tenants.
- Secure role-based access to actions and data.
- Tenant-to-owner communication linked to specific listings.

## Core Domain Entities
- `User`
  - Identity, credentials, and role.
- `Property`
  - Owner-linked rental asset with metadata and optional sub-units.
- `Hostel`
  - Owner-linked hostel with room-level details.
- `Chat`
  - Conversation context between participants for a specific listing.
- `Message`
  - Individual chat message tied to a chat and sender.

## High-Level Business Flows

### 1) User Onboarding and Access
1. User registers with role.
2. User logs in and receives JWT token.
3. Protected routes use token for authenticated actions.

### 2) Listing Lifecycle
1. Owner creates listing (property/hostel).
2. Owner updates or deletes own listing.
3. Tenant browses public listings.

### 3) Conversation Lifecycle
1. Tenant starts chat for a listing.
2. Backend creates or reuses listing-specific chat context.
3. Tenant and owner exchange messages.
4. Participants fetch chat history and inbox views.

## Business Rules
- Only authenticated users can access protected actions.
- Role-based authorization controls create/manage privileges.
- Ownership checks prevent editing/deleting other owners' listings.
- Chat/message visibility is restricted to chat participants.
- One tenant-owner chat should represent one listing context (avoid duplicates).

## Security and Trust Boundaries
- JWT-based authentication for protected endpoints.
- Input validation on request payloads.
- Server-side authorization for role and ownership checks.
- Database references enforce relation integrity across domain entities.

## Non-Functional Expectations
- Clear modular code boundaries per domain module.
- Predictable API behavior and consistent error responses.
- Extensible structure for future additions (bookings, payments, notifications, realtime).

## Future Domain Extensions
- Booking requests and approval workflow.
- Payments and invoicing.
- Saved listings and alerts.
- Moderation and fraud checks.
- Analytics dashboards for owners and admins.
