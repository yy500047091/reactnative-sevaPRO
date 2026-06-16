# 🏠 ServeEase — Full-Stack Home Services Marketplace

> A production-grade, full-stack home services marketplace platform (like UrbanClap / Urban Company) connecting customers with verified local service professionals.

---

## 📁 Project Structure

```
ServeEase/
├── apps/
│   ├── customer-app/          ← React Native CLI (Customer Mobile App)
│   ├── worker-app/            ← React Native CLI (Worker/Professional Mobile App)
│   └── admin-dashboard/       ← Next.js 14 (Web Admin Panel)
├── backend/                   ← Node.js + Express REST API + Socket.io Server
├── docker-compose.yml         ← Spins up MongoDB + Redis containers locally
├── package.json               ← Root monorepo workspace config
└── README.md                  ← You are here
```

---

## 🧱 Full Tech Stack — What, Why & How

---

### 🗄️ MongoDB — Primary Database

**What it is:**
MongoDB is a NoSQL document-oriented database. Instead of rows and columns (like SQL), it stores data as flexible JSON-like documents.

**Why we use it:**
- Our data (bookings, users, workers) has **nested structures** — e.g., a Booking has a pricing breakdown, status timeline, and location history all embedded inside one document.
- MongoDB handles this naturally without complex JOIN queries.
- It supports **2dsphere geospatial indexes**, which lets us query "find all workers within 5km of the customer" directly in the database.
- **Schema-flexible** — great for a marketplace app where worker documents are complex and evolving.

**How it is used in ServeEase:**
| Collection | What it stores |
|---|---|
| `users` | Customer profiles, addresses, wallet balance, referral codes |
| `workers` | Professional profiles, GPS location, uploaded documents, bank details |
| `bookings` | Full booking lifecycle — status timeline, pricing, payment, OTP, completion proof |
| `reviews` | Quality, punctuality, behavior, cleanliness ratings |
| `supporttickets` | Customer complaints, chat message history, resolution logs |

**Where the schemas are defined:**
```
backend/src/models/User.ts
backend/src/models/Worker.ts
backend/src/models/Booking.ts
backend/src/models/Review.ts
backend/src/models/SupportTicket.ts
```

**Connection string (local):**
```
mongodb://localhost:27017/serveease
```

---

### ⚡ Redis — Caching & Real-Time Location Store

**What it is:**
Redis is an in-memory key-value store — think of it as a super-fast temporary storage system that lives in your computer's RAM instead of on disk.

**Why we use it:**
- **Speed**: Reading from RAM is ~100x faster than reading from MongoDB on disk. Perfect for GPS coordinates that update every 5 seconds.
- **TTL (Time-to-Live)**: Keys can auto-expire. OTP codes stored in Redis automatically delete themselves after 10 minutes — no manual cleanup needed.
- **Pub/Sub Support**: Redis can act as a message broker between services.

**How it is used in ServeEase:**
| Use Case | Redis Key Pattern | Value |
|---|---|---|
| Live worker GPS location | `worker:{workerId}:location` | `{lat, lng, heading, timestamp}` |
| OTP verification codes | Stored in-memory map (falls back to Redis in production) | `{otp, expiresAt}` |
| Session caching | Future: `session:{userId}` | JWT refresh tokens |

**Where it connects:**
```
backend/src/services/socket.ts  ← Writes GPS coords to Redis
```

**Connection string (local):**
```
redis://localhost:6379
```

---

### 🐳 Docker — Container Platform

**What it is:**
Docker packages software (like MongoDB and Redis) into **containers** — isolated environments that work the same on every computer, regardless of operating system.

**Why we use it:**
- **No manual installation**: Without Docker, every developer on the team would need to manually download, install, and configure MongoDB and Redis locally — different versions, different configs.
- **One command setup**: With Docker, anyone can start the entire database infrastructure with just one command: `npm run db:up`.
- **Isolation**: The MongoDB data in Docker doesn't interfere with any other MongoDB you may have on your system.
- **Production parity**: The same containers can be deployed to cloud servers (AWS, GCP) with minimal changes.

**How it is used in ServeEase:**

The `docker-compose.yml` file in the root defines two services:

```yaml
services:
  mongodb:          ← Runs MongoDB on port 27017
  redis:            ← Runs Redis on port 6379
```

**Commands:**
```bash
npm run db:up       # Start MongoDB + Redis containers
npm run db:down     # Stop and remove containers
```

**Where the config lives:**
```
docker-compose.yml  ← Root of project
```

---

### 🔌 Socket.io — Real-Time Communication

**What it is:**
Socket.io is a library that enables **real-time, bidirectional communication** between the server and clients over WebSockets. Unlike regular HTTP (where the client always asks the server), Socket.io allows the server to **push** data to clients instantly.

**Why we use it (instead of Kafka for this version):**
> **Note on Kafka vs Socket.io**: Apache Kafka is a distributed event streaming platform used for extremely high-volume message pipelines (millions of events/second). For a marketplace app at this scale, Socket.io with Redis is the industry-standard choice because:
> - Socket.io handles thousands of concurrent connections with minimal setup.
> - Kafka adds significant infrastructure complexity (requires Zookeeper, separate cluster management).
> - Socket.io is perfect for real-time GPS tracking, chat, and live notifications which are the core real-time needs here.
> - At the scale of millions of daily active workers (like Uber), Kafka would be the upgrade path.

**How it is used in ServeEase:**

| Event | Direction | What it does |
|---|---|---|
| `workerLocation` | Worker App → Server | Worker sends GPS coordinates every 5s |
| `locationUpdate` | Server → Customer App | Server forwards worker coordinates to customer |
| `statusChange` | Server → Customer App | Notifies customer of booking status changes |
| `sendMessage` | Any Client → Server | Sends a chat message |
| `newMessage` | Server → Room | Delivers chat message to all participants in room |
| `adminWorkerLocationUpdate` | Server → Admin Dashboard | Streams all worker GPS positions to live map |

**Room-based architecture:**
```
booking:{bookingId}       ← Customer + Worker share this room for GPS & status
support:{ticketId}        ← Customer + Support Agent share this room for chat
admin_live_tracking       ← Admin dashboard joins this room to see all workers
```

**Where the config lives:**
```
backend/src/services/socket.ts
```

---

### 🚀 Express.js — REST API Framework

**What it is:**
Express.js is a minimal web framework for Node.js. It handles incoming HTTP requests (GET, POST, PUT, DELETE) and routes them to the right handler functions.

**Why we use it:**
- **Lightweight and fast**: No unnecessary abstractions — just plain request → response handling.
- **Middleware ecosystem**: Rich plugin system for JWT auth, rate limiting, CORS, file uploads, etc.
- **Industry standard**: Most Node.js backends in production use Express.

**How it is used in ServeEase:**

| Router File | Base URL | What it handles |
|---|---|---|
| `auth.ts` | `/api/auth` | OTP send/verify, Google login, token refresh |
| `bookings.ts` | `/api/bookings` | Create booking, verify payment, OTP arrival, complete job |
| `workers.ts` | `/api/workers` | Registration, toggle online, dashboard stats |
| `admin.ts` | `/api/admin` | Metrics, worker approvals, booking reassignment, tickets |

**Security middleware applied:**
- `helmet` — Adds security HTTP headers
- `cors` — Controls which origins can access the API
- `express-rate-limit` — Limits to 100 requests per 15 minutes per IP

---

### 🔐 JWT (JSON Web Tokens) — Authentication

**What it is:**
JWT is a standard for securely transmitting information between parties as a signed token. It consists of three parts: Header, Payload, and Signature.

**Why we use it:**
- **Stateless**: The server doesn't need to store sessions. The token itself contains the user's ID and role.
- **Fast**: No database lookup needed to verify who the user is — just verify the signature.
- **Role-based**: The token carries the user's role (`customer`, `worker`, `admin`) so we can protect routes.

**How it is used in ServeEase:**

```
User logs in → Server issues:
  ├── Access Token  (expires in 15 minutes)   ← Used for every API request
  └── Refresh Token (expires in 30 days)      ← Used to get a new Access Token

When Access Token expires:
  └── App silently calls POST /api/auth/refresh → Gets new Access Token
```

**Where the config lives:**
```
backend/src/middleware/auth.ts   ← Token generation + verification
backend/.env                     ← JWT_ACCESS_SECRET, JWT_REFRESH_SECRET
```

---

### 💳 Razorpay — Payment Gateway

**What it is:**
Razorpay is India's leading payment gateway supporting cards, UPI, net banking, and wallets.

**Why we use it:**
- **Razorpay Route**: Allows splitting payments automatically — e.g., customer pays ₹500, ₹400 goes to worker, ₹100 stays with platform.
- **Webhooks**: Razorpay notifies the backend when payments succeed/fail, even if the user closes the app.
- **Signature verification**: Prevents payment fraud by cryptographically verifying every transaction.

**How it is used in ServeEase:**
```
1. Customer confirms booking
   └── Backend creates a Razorpay Order (POST /payments/create-order)

2. Customer pays in the app
   └── Razorpay Checkout opens (handled by react-native-razorpay)

3. Payment succeeds
   └── App sends payment_id + signature to backend (POST /bookings/payment-verify)
   └── Backend verifies signature using HMAC-SHA256
   └── Booking status → confirmed

4. Job completed
   └── Backend triggers Razorpay Route Transfer
   └── Worker's bank account receives 80% of total amount automatically
```

**Simulation Mode:**
In development (`SIMULATION_MODE=true` in `.env`), all payments are simulated — no real money moves.

**Where the config lives:**
```
backend/src/services/razorpay.ts
```

---

### 📱 React Native CLI — Mobile Apps

**What it is:**
React Native is a framework for building native Android and iOS mobile apps using JavaScript/TypeScript and React.

**Why CLI (not Expo):**
- **Full native access**: React Native CLI gives access to all native modules — camera, GPS, background services, push notifications — without restrictions.
- **Custom native code**: Some libraries (like Razorpay, Firebase, Geolocation) require native Android/iOS code changes that Expo doesn't support.
- **Production-grade**: All major apps (Facebook, Instagram, Shopify) use bare React Native.

**How it is used in ServeEase:**

| App | Purpose |
|---|---|
| `apps/customer-app` | Customer: Browse services, book, track, pay, chat |
| `apps/worker-app` | Worker: Register, go online, accept jobs, navigate, complete |

**Key libraries used inside the apps:**

| Library | What it does |
|---|---|
| `@react-navigation` | Screen routing and navigation (Stack, Bottom Tabs) |
| `@reduxjs/toolkit` | Global state management (auth tokens, booking draft) |
| `react-native-mmkv` | Ultra-fast local storage (replaces AsyncStorage) |
| `socket.io-client` | Connects to backend Socket.io for GPS + chat |
| `react-native-maps` | Renders Google Maps with live worker markers |
| `react-native-geolocation-service` | Gets worker's GPS coordinates (foreground + background) |
| `react-native-reanimated` | Smooth animations (marker movement, screen transitions) |
| `react-native-linear-gradient` | Gradient backgrounds and buttons |

---

### 🖥️ Next.js 14 — Admin Dashboard

**What it is:**
Next.js is a React framework for building web applications. Version 14 uses the App Router — a file-system based routing system where every folder under `app/` becomes a URL route.

**Why we use it for Admin (not React Native Web):**
- The admin panel is a web dashboard, not a mobile app.
- Next.js provides **Server-Side Rendering (SSR)** and **Static Generation** out of the box — making pages load fast.
- The App Router makes it easy to create nested layouts (sidebar + content area).

**How it is used in ServeEase:**

| Route | Page |
|---|---|
| `/` | Overview dashboard with charts and live map |
| `/workers` | Worker approval queue + document inspection |
| `/bookings` | All bookings table + reassignment tools |
| `/tickets` | Support desk with real-time chat |

**Where the config lives:**
```
apps/admin-dashboard/src/app/layout.tsx    ← Global sidebar layout
apps/admin-dashboard/src/app/page.tsx      ← Overview dashboard
apps/admin-dashboard/tailwind.config.js    ← Custom brand colors
```

---

### 🎨 Tailwind CSS — Styling for Admin Dashboard

**What it is:**
Tailwind CSS is a utility-first CSS framework. Instead of writing custom CSS files, you apply pre-built utility classes directly in HTML/JSX.

**Why we use it:**
- **Fast development**: No context switching between JSX and CSS files.
- **Consistent design**: All spacing, colors, and typography follow a design system.
- **Tiny bundle size**: Tailwind automatically removes unused CSS in production (tree-shaking).

**Example:**
```jsx
// Instead of writing separate CSS, you write:
<div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
```

---

### 📊 Recharts — Data Visualization

**What it is:**
Recharts is a charting library built on top of D3.js for React applications.

**Why we use it:**
- Easy to integrate with React components.
- Supports Area Charts, Bar Charts, Pie Charts, Line Charts — all needed for the admin analytics.
- Responsive out of the box.

**How it is used in ServeEase:**

| Chart Type | What it shows |
|---|---|
| Area Chart | Revenue & bookings trend over 7 days |
| Pie Chart | Booking distribution by service category |
| Bar Chart | Top performing cities comparison |

---

### 🛡️ Helmet.js — Security Headers

**What it is:**
Helmet.js is an Express middleware that sets secure HTTP response headers automatically.

**Why we use it:**
Prevents common web attacks like:
- **XSS (Cross-Site Scripting)** — via `Content-Security-Policy` header
- **Clickjacking** — via `X-Frame-Options` header
- **MIME Sniffing** — via `X-Content-Type-Options` header

**One line of setup:**
```typescript
app.use(helmet());  // Applies 14 security headers automatically
```

---

### 📡 Twilio — SMS OTP Delivery

**What it is:**
Twilio is a cloud communications platform that can send SMS, make phone calls, and deliver OTP verification codes.

**Why we use it:**
- Sending OTP via SMS is the standard authentication method in India.
- Twilio supports 180+ countries and delivers SMS instantly.

**How it is used in ServeEase:**
```
Customer enters phone → Backend calls Twilio → Twilio sends SMS with 6-digit OTP
```

**Simulation Mode:**
In development, OTPs are printed directly in the backend terminal console. No Twilio account needed.

---

### ☁️ Cloudinary — Media & Document Storage

**What it is:**
Cloudinary is a cloud-based image and video management service.

**Why we use it:**
- Workers upload Aadhaar, PAN, police certificates, and selfies during registration.
- These files need to be stored securely in the cloud (not on the server's local disk).
- Cloudinary provides automatic image optimization, CDN delivery, and secure URLs.

**How it is used in ServeEase:**

| What gets uploaded | Storage Path |
|---|---|
| Worker selfie | `workers/{workerId}/documents/selfie` |
| Aadhaar front/back | `workers/{workerId}/documents/aadhaar` |
| PAN card | `workers/{workerId}/documents/pan` |
| Job completion proof photo | `bookings/{bookingId}/completion` |

---

### 🔒 bcrypt — Password Hashing

**What it is:**
bcrypt is a password hashing algorithm that makes stored passwords unreadable even if the database is compromised.

**Why we use it:**
- Admin panel passwords are never stored as plain text.
- bcrypt adds a random "salt" to each password before hashing, making rainbow table attacks impossible.

---

## 🚀 How to Run Locally

### Prerequisites
- Node.js 18+
- Docker Desktop
- Android Studio (for mobile apps)

### Step 1 — Install all dependencies
```bash
# From the root directory:
npm install --legacy-peer-deps
```

### Step 2 — Start database services
```bash
npm run db:up
```

### Step 3 — Start the backend API server
```bash
# Open a new terminal:
cd backend
npm run dev
```
Verify: Open [http://localhost:5000/health](http://localhost:5000/health) → Should show `"mongodb":"connected"`

### Step 4 — Run database schema verification
```bash
# Open a new terminal:
cd backend
npx ts-node src/tests/verify.ts
```
Expected output: `Verification passed!`

### Step 5 — Start the Admin Dashboard
```bash
# Open a new terminal from root:
npm run admin:dev
```
Open [http://localhost:3000](http://localhost:3000)

### Step 6 — Run the mobile apps (requires Android Emulator)
```bash
# Customer App:
cd apps/customer-app
npm start
# In another terminal:
npm run android

# Worker App:
cd apps/worker-app
npm start
npm run android
```

---

## 🔑 Environment Variables

All environment variables are in `backend/.env`:

| Variable | What it controls |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_ACCESS_SECRET` | Signs access tokens |
| `JWT_REFRESH_SECRET` | Signs refresh tokens |
| `SIMULATION_MODE` | `true` = mock Twilio, Razorpay, Cloudinary locally |
| `RAZORPAY_KEY_ID` | Razorpay payment gateway key |
| `TWILIO_ACCOUNT_SID` | Twilio SMS account |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary media storage account |
| `PLATFORM_COMMISSION_PERCENT` | % platform takes from each booking (default: 20%) |

---

## 🏗️ System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────┐   │
│  │ Customer App  │  │  Worker App  │  │  Admin Dashboard   │   │
│  │ React Native  │  │ React Native │  │     Next.js 14     │   │
│  │     CLI       │  │     CLI      │  │   Tailwind + SSR   │   │
│  └──────┬───────┘  └──────┬───────┘  └─────────┬──────────┘   │
└─────────┼─────────────────┼──────────────────────┼─────────────┘
          │   REST API      │   Socket.io (WSS)    │
          ▼                 ▼                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                       BACKEND LAYER                             │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Express.js + TypeScript                     │   │
│  │  /api/auth  /api/bookings  /api/workers  /api/admin     │   │
│  └─────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Socket.io Server                            │   │
│  │  GPS Tracking | Real-time Chat | Status Events          │   │
│  └─────────────────────────────────────────────────────────┘   │
└──────────┬─────────────────────────────────────────────────────┘
           │
    ┌──────┴──────┐
    ▼             ▼
┌───────┐    ┌────────┐
│MongoDB│    │ Redis  │
│ Data  │    │ Cache  │
│ Store │    │  + GPS │
└───────┘    └────────┘
           │
    ┌──────┴──────────────┐
    ▼           ▼          ▼
┌────────┐ ┌────────┐ ┌──────────┐
│Razorpay│ │ Twilio │ │Cloudinary│
│Payment │ │  SMS   │ │  Media   │
└────────┘ └────────┘ └──────────┘
```

---

## 📋 API Reference

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/send-otp` | Send 6-digit OTP via SMS |
| POST | `/api/auth/verify-otp` | Verify OTP, get JWT tokens |
| POST | `/api/auth/google` | Google Sign-In |
| POST | `/api/auth/refresh` | Refresh expired access token |

### Bookings
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookings` | Create a new booking |
| GET | `/api/bookings/customer` | Get all bookings for logged-in customer |
| GET | `/api/bookings/:id` | Get single booking details |
| POST | `/api/bookings/payment-verify` | Verify Razorpay payment signature |
| POST | `/api/bookings/:id/verify-arrival` | Worker submits customer OTP to verify arrival |
| POST | `/api/bookings/:id/start-work` | Worker marks service started |
| POST | `/api/bookings/:id/complete` | Worker marks job complete + triggers payout |

### Workers
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/workers/register` | Worker multi-step registration |
| POST | `/api/workers/toggle-online` | Toggle worker online/offline status |
| GET | `/api/workers/dashboard` | Get worker dashboard stats |
| GET | `/api/workers/jobs` | Get worker job history |

### Admin
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/admin/login` | Admin login (email + password) |
| GET | `/api/admin/dashboard-metrics` | Platform overview metrics |
| GET | `/api/admin/workers/approvals` | List workers pending approval |
| POST | `/api/admin/workers/:id/approve` | Approve a worker |
| POST | `/api/admin/workers/:id/reject` | Reject a worker with reason |
| POST | `/api/admin/bookings/:id/reassign` | Override and reassign booking to different worker |
| GET | `/api/admin/tickets` | List all support tickets |

---

## 🧪 Testing

```bash
# Run schema + pricing verification against live MongoDB:
cd backend
npx ts-node src/tests/verify.ts
```

Expected results:
- ✓ MongoDB connection
- ✓ User model creation
- ✓ Worker model with 2dsphere index
- ✓ Booking pricing math (GST + platform fee + discount)
- ✓ Cleanup

---

## 📦 Key Package Decisions

| Package | Chosen | Alternative | Why |
|---|---|---|---|
| Database ORM | Mongoose | Prisma | Native MongoDB features like 2dsphere indexes |
| Real-time | Socket.io | Kafka, RabbitMQ | Simpler setup, perfect for this scale |
| Auth | JWT | Session cookies | Stateless, works for mobile apps |
| State (mobile) | Redux Toolkit | Zustand, MobX | Industry standard, RTK Query built-in |
| Storage (mobile) | MMKV | AsyncStorage | 10x faster, C++ native binding |
| Payment | Razorpay | Stripe, PayU | Best support for Indian UPI + bank transfers |
| SMS | Twilio | MSG91, Fast2SMS | Global reliability, great developer experience |
| Images | Cloudinary | AWS S3 | Built-in image optimization + free CDN |

---

*Built with ❤️ — ServeEase Platform v1.0.0*
