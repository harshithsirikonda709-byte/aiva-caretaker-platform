# CareCircle Backend

Node.js API built with Express, PostgreSQL, Prisma, Zod, bcrypt, and JSON Web Tokens.

## Requirements

- Node.js 20+
- PostgreSQL 14+

## Setup

From `backend/`:

```powershell
npm install
Copy-Item .env.example .env
npm run db:generate
npm run db:migrate -- --name init
npm run dev
```

Update `DATABASE_URL` in `.env` for your PostgreSQL username, password, host,
port, and database. Set `JWT_SECRET` to a unique random value of at least 32
characters. `.env` is ignored by Git.

Prisma 7 uses the PostgreSQL driver adapter configured in
`src/config/prisma.js`; the same connection string is used by the Prisma CLI
through `prisma.config.ts`.

## API

- `GET /api/health` — process liveness status
- `POST /api/auth/register/student` — create a student account and profile
- `POST /api/auth/register/caretaker` — create a caretaker account and profile
- `POST /api/auth/login` — authenticate and return a bearer JWT
- `POST /api/auth/logout` — invalidate the authenticated user's existing JWTs
- `GET /api/auth/me` — return the authenticated user's safe profile
- `GET /api/students/profile` — return the authenticated student's profile
- `PUT /api/students/profile` — update the authenticated student's profile
- `GET /api/students/dashboard` — return the student's booking summary and
  recent bookings
- `POST /api/students/complaints` — submit a complaint about a caretaker or
  booking
- `GET /api/students/bookings` — list the authenticated student's bookings
- `POST /api/students/bookings` — request a caretaker package
- `PATCH /api/students/bookings/:bookingId/cancel` — cancel a pending or
  accepted booking
- `POST /api/students/bookings/:bookingId/review` — review the caretaker after
  the authenticated student's booking is completed
- `POST`, `GET`, `PUT`, `DELETE /api/caretakers/profile` — create, read,
  update, or delete the authenticated caretaker's profile
- `GET /api/caretakers` — search and page through approved, active, priced
  caretakers
- `GET /api/caretakers/:caretakerId` — return an approved, active caretaker's
  public profile
- `POST` / `DELETE /api/caretakers/profile/photo` — upload or remove a profile
  photo
- `POST /api/caretakers/documents` — upload a verification document
- `GET /api/caretakers/documents/:documentId/file` — download a document as
  its owner or an admin
- `GET`, `POST /api/caretakers/availability` — list or add availability
- `PUT`, `DELETE /api/caretakers/availability/:availabilityId` — update or
  remove the caretaker's availability
- `GET`, `POST /api/caretakers/availability/dates` — list or add available
  date ranges (`startDate` and `endDate`, inclusive)
- `PUT`, `DELETE /api/caretakers/availability/dates/:availabilityDateId` —
  update or remove available date ranges
- `GET /api/caretakers/bookings` — list the authenticated caretaker's bookings
- `PATCH /api/caretakers/bookings/:bookingId/accept` — accept a pending
  request if it does not overlap another accepted booking
- `PATCH /api/caretakers/bookings/:bookingId/reject` — reject a pending
  request
- `PATCH /api/caretakers/bookings/:bookingId/complete` — complete an accepted
  booking after its end date, enabling the student to leave a review
- `GET /api/admin/caretakers/:caretakerProfileId` — view a profile for review
- `GET /api/admin/caretakers` — search and filter caretakers by verification
  status and account activity
- `PATCH /api/admin/caretakers/:caretakerProfileId/verification` — set the
  caretaker verification status
- `PATCH /api/admin/caretakers/documents/:documentId/status` — approve or
  reject a verification document
- `GET /api/admin/dashboard` — return platform account, verification, booking,
  complaint, and review statistics
- `GET /api/admin/students` — search and page through student accounts
- `GET /api/admin/students/:userId` — view a student's account and profile
- `PATCH /api/admin/users/:userId/status` — suspend or restore a student or
  caretaker account
- `GET /api/admin/bookings` — search and filter bookings
- `PATCH /api/admin/bookings/:bookingId/status` — cancel, reject, or complete a
  booking using allowed status transitions
- `GET /api/admin/complaints` — search and filter complaints
- `PATCH /api/admin/complaints/:complaintId` — update complaint status,
  priority, or admin notes

The health endpoint intentionally does not require a live database connection.
Authentication and student endpoints require a reachable PostgreSQL database.
Caretaker and admin endpoints also require an authenticated account with the
appropriate role.

Send authenticated requests with `Authorization: Bearer <accessToken>`.
Logout increments the user's token version, invalidating all of their current
access tokens. Registration and login responses only include safe user fields;
password hashes are never serialized.

Student registration accepts `name`, `email`, and `password`, with optional
`phone`, `college`, `university`, `course`, and `yearOfStudy`. Caretaker
registration accepts `name`, `email`, `password`, and `city`, with optional
`headline`, `bio`, and `experienceYears`. Login accepts `email` and `password`.

Student profile updates accept any non-empty subset of `name`, `phone`,
`university`, `city`, `country`, `language`, `budget`, `preferences`, and
`emergencyContact` (`{ "name": "...", "phone": "..." }`). Send `null` to clear
nullable fields; `emergencyContact: null` clears both contact values. Student
profile and dashboard routes are restricted to the authenticated student and
do not accept another user's ID.

Caretaker profiles are created during registration; `POST /api/caretakers/profile`
is available if a profile was previously deleted. Profile updates accept
`city`, `country`, `headline`, `introduction`, `experienceYears`, `languages`,
`skills`, `qualifications`, and `monthlyPrices` (an array of `{ "name",
"monthlyPrice", "features" }` objects). Availability uses weekday names and
24-hour `HH:mm` times. All caretaker profile and availability operations are
scoped to the authenticated caretaker. Caretakers can also manage inclusive
calendar-date ranges at `/api/caretakers/availability/dates`; booking acceptance
requires one available range to cover the full booking period. Updating or
removing a range is rejected if it would leave an accepted booking uncovered.

Upload photos and verification documents as `multipart/form-data` using the
`file` field; documents also require a `type` field (`GOVERNMENT_ID`,
`BACKGROUND_CHECK`, `CERTIFICATION`, or `OTHER`). Uploads are limited to 8 MiB
and checked by file signature. Photos are served from the local uploads
directory; verification documents are private and downloadable only by their
owner or an admin. An admin must mark every submitted document verified before
setting a caretaker's status to `VERIFIED`. Only admins can change document or
caretaker verification status.
Profile deletion returns `409` if the profile has booking or review history.

The public caretaker directory accepts `search`, `location`, `language`,
`availability`,
`budget` (maximum price or the React filter values `under-2500`, `2500-3500`,
`over-3500`), `minBudget`, `maxBudget`, `experience` (minimum
years), `minExperience`, `maxExperience`, `rating` (minimum rating),
`minRating`, `sort`, `page`, and `pageSize` query parameters. Sort values are
`recommended`, `rating-desc`, `price-asc`, `price-desc`, and `exp-desc`.
Responses include the listing fields used by the React directory, with
`pagination` metadata. The detail response also includes packages, weekly
availability, verified credential labels, and recent visible reviews.

Booking requests require `caretakerId`, `packageId` (from the public caretaker
profile), `durationMonths` (`1`, `2`, `3`, `6`, `9`, or `12`), and a
`startDate` in `YYYY-MM-DD` format. Optional preferred visit details are
`preferredDay` and `preferredSlot`. The server reads the package price from the
caretaker profile, calculates the clamped calendar-month end date and estimated
total, and creates the request as `PENDING`; client-supplied prices or dates
are rejected. Caretakers can only accept or reject their own pending requests,
and students can cancel their own pending or accepted bookings. No payment is
collected or integrated.

Students can review only their own completed bookings, once per booking.
Reviews accept an integer rating from 1 to 5 and an optional comment of up to
2,000 characters. Public caretaker profiles and directory results calculate
average ratings and review counts from visible reviews.

All `/api/admin/*` routes require an authenticated `ADMIN` account. Admin account
status actions are limited to student and caretaker accounts and invalidate
existing access tokens. Students can submit complaints with a subject and
description, optionally linking their own booking or a caretaker. Admins can
triage these reports by status and priority.

## Project layout

```text
prisma/             Prisma schema
src/
  config/           Environment validation and Prisma client
  controllers/      HTTP handlers
  middleware/       Authentication, validation, and error handling
  routes/           API route modules
  services/         Application services
  utils/            Shared errors, password, and JWT helpers
  validators/       Zod schemas
  app.js            Express application
  server.js         HTTP server lifecycle
```
