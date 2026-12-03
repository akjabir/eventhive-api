EventHive API — Event & Ticket Booking Backend 

A modular backend REST API built with Node.js, TypeScript, Express.js, and PostgreSQL (pg). It implements a 3-tier architecture, relational modeling with foreign keys and row-level locking, JWT authentication with role-based access control, and atomic booking and cancellation transactions.

eventhive-api/
├── package.json
├── tsconfig.json
├── .env.example
├── README.md
└── src/
    ├── app.ts                      
    ├── server.ts                  
    ├── config/
    │   ├── db.ts                
    │   └── env.ts      
    │   └── index.ts              
    ├── middleware/
    │   ├── auth.middleware.ts     
    │   └── error.middleware.ts     
    ├── utils/
    │   ├── appError.ts              
    │   ├── catchAsync.ts           
    │   ├── jwt.ts           
    │   ├── sendResponse.ts           
    ├── type/
    │   ├── express.d.ts               
    └── modules/
        ├── auth/                  
        │   ├── auth.controller.ts
        │   ├── auth.interface.ts
        │   ├── auth.route.ts
        │   └── auth.service.ts
        ├── events/                
        │   ├── event.controller.ts
        │   ├── event.interface.ts
        │   ├── event.route.ts
        │   └── event.service.ts
        └── bookings/               
            ├── booking.controller.ts
            ├── booking.interface.ts
            ├── booking.route.ts
            └── booking.service.ts


Key Features & Architectural Patterns
1. Modular 3-Tier Pattern (Route -> Controller -> Service)
Each domain feature is organized under src/modules/<feature>:

*.route.ts: Registers Express routes, attaches authentication/role middleware, and binds controller handlers.

*.controller.ts: Handles HTTP request/response formatting and delegates business logic to the service layer.

*.service.ts: Contains business rules, input validation, SQL queries via pool / transactional clients, and domain errors.

*.interface.ts: Defines TypeScript interfaces and payload/response types.

2. Relational Database Modeling in PostgreSQL
The database models users, events, and bookings with foreign keys and seat integrity constraints:

users Table:

id SERIAL PRIMARY KEY

name VARCHAR(255) NOT NULL

email VARCHAR(255) UNIQUE NOT NULL

password VARCHAR(255) NOT NULL (Bcrypt hashed)

role VARCHAR(20) NOT NULL DEFAULT 'attendee' (attendee | organizer)

created_at TIMESTAMP, updated_at TIMESTAMP

events Table:

id SERIAL PRIMARY KEY

title VARCHAR(255) NOT NULL

description TEXT NOT NULL

category VARCHAR(100) NOT NULL

date TIMESTAMP NOT NULL

location VARCHAR(255) NOT NULL

total_seats INT NOT NULL

available_seats INT NOT NULL

price NUMERIC(10, 2) NOT NULL

organizer_id INT NOT NULL REFERENCES users(id)

created_at TIMESTAMP, updated_at TIMESTAMP

bookings Table:

id SERIAL PRIMARY KEY

event_id INT NOT NULL REFERENCES events(id)

attendee_id INT NOT NULL REFERENCES users(id)

tickets_booked INT NOT NULL

total_price NUMERIC(10, 2) NOT NULL

status VARCHAR(20) NOT NULL DEFAULT 'confirmed' (confirmed | cancelled)

created_at TIMESTAMP, updated_at TIMESTAMP

3. Authentication, Authorization & Atomic Transactions
Password Hashing & Verification: Passwords are hashed before storage and verified on login using bcrypt.

JWT & Role Guards: Authenticated requests pass a bearer token (Authorization: Bearer <token>) verified in auth.middleware.ts, with role checks (attendee, organizer) and event/booking ownership checks.

Transactional Seat Locking: Ticket bookings and cancellations run inside PostgreSQL transactions (BEGIN / COMMIT / ROLLBACK) using row-level locks (FOR UPDATE) so available_seats and total_price stay consistent under concurrent requests.

4. Application vs Server Separation
src/app.ts: Configures Express middlewares (express.json(), etc.), mounts /api/v1/auth, /api/v1/events, and /api/v1/bookings, exposes the root route (GET /), and attaches notFoundHandler and errorHandler.

src/server.ts: Loads environment configuration, verifies/initializes the database connection, and starts the HTTP listener on the configured port.

🔗 Project Links
GitHub Repository: https://github.com/akjabir/eventhive-api

Live Deployment URL: https://b8-a2-ten.vercel.app/

Interview Walkthrough Video: https://drive.google.com/drive/u/0/folders/1jEPAJ7jHq1uFAe9LAiB6Q1_0armxygpe
