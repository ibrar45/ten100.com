# Ten100 Learning Track

This file tracks what you have already learned and what comes next while rebuilding the app.

---

## Current Status

- Project reset was done.
- Fresh `ten100` app created again.
- **Phase A** (basic app bootstrap) is in progress and mostly complete.

---

## What You Learned So Far

## 1) Project Bootstrap

- How to initialize a Node project (`package.json`).
- How to add scripts for development and production:
  - `npm run dev` (nodemon)
  - `npm start` (node)
- Why app entry should be in `src/` for clean structure.

## 2) Express Basics

- Creating an Express app with `express()`.
- Using `app.use(express.json())` to parse JSON request bodies.
- Creating a test endpoint (`GET /api/v1/health`) to verify app health.

## 3) Environment Variables

- Using `.env` for runtime config (`PORT`, `MONGODB_URI`, `JWT_SECRET`).
- Why secrets and environment config should not be hardcoded.

## 4) Auth Fundamentals (conceptual + partial implementation)

- Register/login flow basics.
- Password hashing concept with `bcryptjs`.
- JWT issue/verify concept with `jsonwebtoken`.
- Authentication vs authorization difference.

## 5) Middleware Concept

- Middleware order matters.
- Reusable middleware for:
  - auth (`auth.middleware`)
  - role checks (`role.middleware`)
  - validation errors (`validate.middleware`)
  - global error handling (`error.middleware`)

## 6) Layered Architecture

- `routes -> controller -> service -> model`
- Why this is better than putting all code in routes.

## 7) Domain Thinking

- Multi-role users:
  - `tenant`
  - `property_owner`
  - `hostel_owner`
  - `admin`
- Owner creates listing; tenant discovers listings and initiates chat.

---

## Rebuild Plan (From Zero to Current Professional App)

## Phase A — App Bootstrap

- [x] Create basic project structure.
- [x] Add Express app and health route.
- [x] Run app with nodemon.

## Phase B — Config + Database

- [ ] Create `src/config/env.js`.
- [ ] Create `src/config/db.js`.
- [ ] Start app only after successful DB connection.

## Phase C — Auth Core

- [ ] Create `User` model with role enum.
- [ ] Register endpoint with validations.
- [ ] Hash password with `bcryptjs`.
- [ ] Login endpoint with password compare.
- [ ] Return JWT token and safe user payload.

## Phase D — Auth Middleware + Profile

- [ ] Create `auth.middleware.js` for Bearer token verification.
- [ ] Create `/auth/me` protected endpoint.
- [ ] Ensure token payload and middleware decoding match.

## Phase E — Role Authorization + Listings

- [ ] Create `role.middleware.js`.
- [ ] Add property module (owner CRUD + public list).
- [ ] Add hostel module (owner CRUD + rooms + public list).

## Phase F — Chat

- [ ] Create chat + message models.
- [ ] Tenant starts chat with listing owner.
- [ ] Participants can send/list messages.

## Phase G — Production Hardening

- [ ] Helmet, CORS, rate limit.
- [ ] Request ID and structured logs.
- [ ] Health + Swagger docs.
- [ ] Basic tests (pagination + health + auth).

---

## What To Do Next (Immediate)

1. Finish **Phase A verification**:
   - run `npm run dev`
   - test `GET /api/v1/health`
2. Start **Phase B**:
   - add env config file
   - add DB connector
   - start server only after DB connect

---

## Daily Practice Rule

- Do not move to next phase until current phase is running and tested in Postman.
- Keep this file updated at the end of each session.

