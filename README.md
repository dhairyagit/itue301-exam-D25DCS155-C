# MediSlot

MediSlot is a full-stack clinic appointment booking application. Patients can register, view available doctors, book in-person or video consultations, and manage their bookings. Doctor accounts can update clinic availability and advance appointments through the defined visit workflow.

## Technology

- **Frontend:** React 18, Vite, React Router DOM, Context API and Fetch
- **Backend:** Node.js, Express, Mongoose, MongoDB, JWT and bcryptjs
- **Caching / events:** node-cache (60-second doctor cache) and Node.js EventEmitter

## Requirements

Install Node.js 20+ and MongoDB Community Server (or use a MongoDB Atlas connection string). The API and browser client run as separate processes.

## Run locally

### Backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` and set `MONGO_URI` to your MongoDB connection string and `JWT_SECRET` to a long, random secret. `PORT` defaults to `5000`.

```powershell
npm start
```

The server connects to MongoDB, creates the three sample doctors if absent (including one unavailable doctor), then listens at `http://localhost:5000`.

### Frontend

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). The frontend API base defaults to `http://localhost:5000/api/v1`; set `VITE_API_URL` in the frontend environment if your API runs elsewhere. Register a patient in the app to book visits. Doctor-only actions require an account whose database `role` is `doctor`; patient registration always creates a patient account.

For a local doctor demo, register a user, then promote that account explicitly in the local `medislot` database with `mongosh`:

```javascript
db.users.updateOne({ email: "doctor@example.com" }, { $set: { role: "doctor" } })
```

Sign out and sign back in afterward to receive a token with the updated role.

## Environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret used to sign one-hour JWTs |
| `PORT` | No | API port; default `5000` |
| `VITE_API_URL` | No | Frontend API base URL; default `http://localhost:5000/api/v1` |

Use `backend/.env.example` as the safe template. Do not commit `backend/.env`.

## API

All API paths are prefixed with `/api/v1`. Protected requests use `Authorization: Bearer <JWT>`. JWTs expire after one hour. Public doctor listing sets `X-Cache: MISS` on a MongoDB read and `X-Cache: HIT` on a cache hit.

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a patient (`name`, `email`, `password`, `phone`) |
| POST | `/auth/login` | Public | Authenticate and return a JWT |
| GET | `/doctors` | Public | List doctors |
| PATCH | `/doctors/:id` | Doctor | Set `{ "isAvailable": boolean }` |
| POST | `/appointments` | Patient | Book `{ "doctorId", "date": "YYYY-MM-DD", "timeSlot", "visitType" }` |
| GET | `/appointments/my` | Patient | List own appointments and populated doctor details |
| PATCH | `/appointments/:id/cancel` | Owner patient | Cancel a booked appointment |
| PATCH | `/appointments/:id/status` | Doctor | Move status to the next valid step |

Status progression is `booked → checked-in → in-consultation → completed`. Invalid dates, slots, roles, transitions and duplicate active bookings return useful HTTP errors; an occupied doctor/time slot returns `409`. Appointment fee is computed on the server. Video visits cost 80% of the consultation fee, rounded to the nearest rupee. Cancelling an appointment releases its slot.

## Richardson Maturity Model

MediSlot reaches **Level 2**: resources have distinct URLs and operations use HTTP methods such as GET, POST and PATCH with meaningful status codes.
It does not implement Level 3 hypermedia controls; clients know endpoint paths in advance.

## Task 2 — lazy bundle comparison

`DoctorPanel` is imported with `React.lazy` and rendered inside `Suspense`, so Vite emits a separate route chunk. To obtain the baseline, the same source was built temporarily with a static import; the lazy implementation was then restored and rebuilt.

| Build | Initial JS (raw / gzip) | DoctorPanel chunk (raw / gzip) | All JS if route is opened (raw / gzip) |
|---|---:|---:|---:|
| Before lazy loading | 202.99 / 65.71 kB | Included in initial bundle | 202.99 / 65.71 kB |
| After lazy loading | 202.35 / 65.82 kB | 2.14 / 0.98 kB | 204.49 / 66.80 kB |

Measured with Vite 6.4.6 and React Router 7.18.7 production builds on this workspace; sizes are emitted asset sizes. A production-preview browser trace confirmed zero DoctorPanel requests on the home route and one request after navigating to `/doctor`. The same route was opened using a 400 ms latency / 400 kbps network profile (Slow 3G-style throttling).

## Task 5 — cache response timings

Measured from six local HTTP requests against a uniquely named temporary MongoDB database during the integration test. The cache is cleared before each MISS; each HIT immediately follows its corresponding MISS. Times include local HTTP and database overhead and are illustrative, not production benchmarks.

| Pair | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 16.80 | 12.67 |
| 2 | 2.92 | 1.54 |
| 3 | 14.04 | 2.67 |
| **Average** | **11.26** | **5.63** |

## Scaling analysis

The in-process `node-cache` is local to one API process; multiple backend instances need shared caching such as Redis and coordinated invalidation.
The reminder uses a process-local EventEmitter and should move to a durable distributed queue (for example, a message broker) for multi-instance delivery and retries.
The active-slot partial unique MongoDB index arbitrates simultaneous bookings atomically; the preliminary availability check alone is not sufficient under a race.
JWT authentication is stateless across API instances, provided they share the same secret and compatible token policy.

## Testing notes

`npm test` runs the focused booking-rule and request-validation tests. With `MONGO_URI` set to a local MongoDB URI, it also runs an HTTP integration test against a unique temporary database and removes that database afterward. The executed integration test covered patient registration/login and one-hour JWTs, role protection, cache HIT/MISS and invalidation, unavailable-doctor rejection, server-side fee calculation, simultaneous duplicate bookings (one receives 409), cancellation and slot rebooking, status progression, populated patient history, and reminder completion after the 201 response. The measured cache timings above come from that run. Postman or Thunder Client can exercise the documented eight routes manually; Slow 3G network throttling remains a browser demonstration rather than a recorded measurement.
# -itue301-exam-D25DCS155-C
MediSlot is essentially a digital appointment management platform that connects patients and doctors through a centralized system. It replaces manual appointment registers with online booking, prevents duplicate appointments, allows doctors to manage consultation progress, and uses caching
