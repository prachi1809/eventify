# Eventify: MERN Event Booking System

A full-stack event booking web application built with **MongoDB, Express.js, React (Vite) and Node.js**.
Users browse and book events and get a printable ticket; admins manage events and monitor bookings.

## Abstract

Booking tickets for local events is often done through phone calls, spreadsheets or unreliable forms, which leads to double bookings and no record of who is attending. Eventify replaces that with a single web application: an event catalogue with search and filters, secure user accounts, real-time seat tracking that prevents overbooking, ticket references, and an admin dashboard with sales figures.

## Features

**Users**

- Register and log in (JWT authentication)
- Browse upcoming events, search by name or city, filter by category
- Book 1 to 10 tickets; seats cannot be oversold
- View bookings, open and print a ticket with a booking reference, cancel a booking (seats are returned)

**Admin**

- Add, edit and delete events
- See every booking with customer details
- Dashboard totals: events, tickets sold, revenue

## Tech stack

| Layer    | Technology                                              |
| -------- | ------------------------------------------------------- |
| Frontend | React 18, React Router 6, Axios, Vite, plain CSS        |
| Backend  | Node.js, Express 4                                      |
| Database | MongoDB with Mongoose 8                                 |
| Security | JWT, bcrypt, Helmet, CORS, rate limiting on auth routes |

## Architecture

```
Browser (React, :5173)
   |  /api/*  (Vite dev proxy)
   v
Express API (:5001)  --->  middleware: helmet, cors, rate limit, JWT auth, admin check
   |
   v
Mongoose models  --->  MongoDB (event_booking)
```

## Database design

```
User     (name, email*, password(hash), role: user|admin)
Event    (title, description, location, date, price, totalSeats, availableSeats, category, imageUrl, createdBy -> User)
Booking  (reference*, user -> User, event -> Event, tickets, totalPrice, status: confirmed|cancelled)

* unique
User 1 --- * Booking * --- 1 Event
```

**Overbooking protection.** A booking runs one atomic MongoDB update that only succeeds if
`availableSeats >= requested tickets`, then decrements the seats in the same operation. Two users
booking the last seat at the same moment cannot both succeed.

## Requirements

- Node.js 18 or newer (`node -v`)
- MongoDB running locally, or a free MongoDB Atlas connection string

## Run it in VS Code

Open the `event-booking-app` folder in VS Code.

**Option A: one command**

```bash
npm run install:all     # installs root, server and client packages
npm run seed            # sample events + demo accounts
npm run dev             # starts API (5001) and website (5173) together
```

**Option B: two terminals**

```bash
# Terminal 1
cd server
npm install
npm run seed
npm run dev

# Terminal 2
cd client
npm install
npm run dev
```

Open http://localhost:5173

Quick backend check: http://localhost:5001/api/health should show `{"status":"ok","database":"connected"}`.

## Demo accounts (created by `npm run seed`)

| Role  | Email             | Password |
| ----- | ----------------- | -------- |
| Admin | admin@example.com | admin123 |
| User  | user@example.com  | user123  |

## Configuration (`server/.env`)

```
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/event_booking
JWT_SECRET=replace_this_with_a_long_random_string
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas, set `MONGO_URI` to `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/event_booking`
and allow your IP under Network Access.

## Folder structure

```
event-booking-app/
  package.json            root scripts (install:all, seed, dev)
  server/
    config/db.js
    models/               User, Event, Booking
    middleware/           auth.js (JWT + admin), error.js
    controllers/          auth, event, booking
    routes/               /api/auth, /api/events, /api/bookings
    server.js, seed.js
  client/
    src/
      components/         Navbar, EventCard, ProtectedRoute
      context/            AuthContext
      pages/              Home, EventDetails, Login, Register, MyBookings,
                          TicketPage, AdminDashboard, EventForm
      api.js, App.jsx, main.jsx, index.css
```

## API reference

| Method | Route                    | Access      | Purpose                                  |
| ------ | ------------------------ | ----------- | ---------------------------------------- |
| POST   | /api/auth/register       | public      | Create account                           |
| POST   | /api/auth/login          | public      | Log in, returns JWT                      |
| GET    | /api/auth/me             | user        | Current user                             |
| GET    | /api/events              | public      | List events (search, category, upcoming) |
| GET    | /api/events/:id          | public      | One event                                |
| POST   | /api/events              | admin       | Create event                             |
| PUT    | /api/events/:id          | admin       | Update event                             |
| DELETE | /api/events/:id          | admin       | Delete event and its bookings            |
| POST   | /api/bookings            | user        | Book tickets                             |
| GET    | /api/bookings/mine       | user        | My bookings                              |
| GET    | /api/bookings/:id        | owner/admin | One booking (ticket)                     |
| PUT    | /api/bookings/:id/cancel | owner/admin | Cancel a booking                         |
| GET    | /api/bookings            | admin       | All bookings                             |

## Security measures

- Passwords hashed with bcrypt, never returned by the API
- JWT in the `Authorization` header, 7-day expiry
- Role checks on every admin route; users can only open or cancel their own bookings
- Helmet security headers, CORS limited to the client URL, request size limit
- Rate limiting on login and register
- Server-side validation of all booking and event input

## Troubleshooting

- **"Request failed with status code 403" on events**: something else is using port 5000 (macOS AirPlay Receiver does this). This project uses port **5001** to avoid it. If you have an older copy, set `PORT=5001` in `server/.env`, change the proxy in `client/vite.config.js` to `http://127.0.0.1:5001`, and restart both servers.
- **"Cannot reach the server"**: the backend is not running. Start it and check `/api/health`.
- **`MongoDB connection failed`**: start MongoDB, or use an Atlas URI.
- **Port already in use**: change `PORT` in `server/.env` and the proxy port in `client/vite.config.js` to match.

## Future scope

- Online payments (Razorpay or Stripe) and email confirmation
- QR code tickets with a scanner page for entry staff
- Seat-map selection and waiting lists
- Pagination, image upload, and automated tests (Jest and Supertest)
- Deployment: backend on Render, frontend on Vercel or Netlify, database on MongoDB Atlas
