# LG5 – Brief 15: Gym Membership Management System

Full-stack **Gym Membership Management System** built with **Node.js, Express.js, MongoDB Atlas, Mongoose, bcryptjs, JWT**, and a **React + Vite + Tailwind CSS** frontend UI.

All backend modules strictly follow the **Backend Development Fundamentals (Modules 1–10)** course syllabus.

## Team & Roles

| Role | Student | Reg. no. | Owns |
| --- | --- | --- | --- |
| 1 | Vikranth | 252U1R9066 | Server setup, MongoDB connection and `.env` config (`server.js`, `config/db.js`, `.env.example`) |
| 2 | Yashwanth | 252U1R9073 | User model, register and password hashing (`models/User.js`, `controllers/authController.js`) |
| 3 | Varun | 252U1R9013 | Login and JWT token (`controllers/authController.js`, `routes/authRoutes.js`) |
| 4 | Varshith | 252U1R9042 | Auth middleware and the **Access rule** (`middleware/authMiddleware.js`, `middleware/accessRule.js`) |
| 5 | Charan | 252U1R9012 | CRUD on members/plans and the **Limit rule** (`models/Member.js`, `models/Plan.js`, `controllers/planController.js`, `controllers/memberController.js`) |
| 6 | B. Navdeep | 252U1R9017 | Validation, error handling, async file logging, Postman tests, README and the **Data rule** (`middleware/validate.js`, `middleware/errorMiddleware.js`, `controllers/checkinController.js`, `postman/`) |

## Business Rules Enforced on the Server

- **Access rule (Role 4):** A trainer sees and manages **only** assigned members (`403 Forbidden` otherwise).
- **Limit rule (Role 5):** A member can have **only one active plan** at a time (`409 Conflict` if assigning a second active plan).
- **Data rule (Role 6):** A member with an **expired plan cannot check in** (`403 Forbidden`).

## Syllabus Alignment (Modules 1–10)

- **Module 1:** Express server, modular routing, HTTP methods & status codes
- **Module 3:** RESTful API endpoints, params/query params, input validation
- **Module 4:** User registration/login, bcryptjs (10 salt rounds), JWT tokens
- **Module 5:** Built-in & custom middleware, RBAC (`admin` / `trainer`), error handling
- **Module 6:** Async `fs.promises` error logging to `logs/error.log`
- **Module 7:** Node.js `Readable` + `Transform` stream CSV export (`GET /api/members/export`)
- **Module 8:** MongoDB Atlas + Mongoose schemas, references, unique indexes
- **Module 9:** CRUD with Mongoose model methods, filtering, case-insensitive search, sorting
- **Module 10:** End-to-end secured MongoDB API integration & verification

## Setup Instructions

### 1. Backend (`gym-membership/`)
```bash
cd gym-membership
npm install
cp .env.example .env
```
Update `MONGODB_URI` and `JWT_SECRET` in `gym-membership/.env`, then:
```bash
npm run seed:demo   # Seeds admin, 2 trainers, 4 plans & 5 sample members
npm run dev         # Starts API on http://localhost:5000
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev         # Starts UI on http://localhost:5173
```

### 3. Verify API Rules
With the backend running:
```bash
cd gym-membership
npm run verify
```

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Health check (`Gym Membership API is running`) |
| `POST` | `/api/auth/register` | Public | Register trainer (`201`, `400`, `409`) |
| `POST` | `/api/auth/login` | Public | Login and return JWT (`200`, `400`, `401`) |
| `GET` | `/api/auth/me` | Protected | Get logged-in user profile |
| `GET` | `/api/users/trainers` | Admin | List trainers with member counts |
| `GET` | `/api/plans` | Protected | List all membership plans |
| `POST/PUT/DELETE` | `/api/plans/:id?` | Admin | Create, update, delete plans |
| `GET` | `/api/members` | Protected | List members (Access rule, search, filter, sort) |
| `GET` | `/api/members/export` | Protected | Stream CSV export (Module 7) |
| `POST` | `/api/members` | Protected | Create member |
| `GET/PUT` | `/api/members/:id` | Protected | Get/update member (Access rule) |
| `DELETE` | `/api/members/:id` | Admin | Delete member |
| `POST` | `/api/members/:id/plan` | Protected | Assign plan (**Limit rule**: `409` if active) |
| `PATCH` | `/api/members/:id/plan/cancel` | Protected | Cancel active plan & archive to history |
| `POST` | `/api/members/:id/checkin` | Protected | Check in member (**Data rule**: `403` if expired) |
| `GET` | `/api/checkins` | Protected | Recent check-in feed |
| `GET` | `/api/checkins/stats` | Protected | Dashboard KPI summary |
