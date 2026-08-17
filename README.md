# Leave Approval Management System

A production-ready full-stack Leave Approval Management System built with React, Node.js (Express), SQLite, and automated using Playwright. 

This repository was developed from scratch using industry-standard engineering practices suitable for internship assessments.

---

## Features

### 🔐 Security & Access Control
- Secure credentials storage using **bcryptjs** (10-round hashing).
- **Stateless session token auth** via JSON Web Tokens (JWT).
- Route guards and middleware for role-based authorization (Employee vs. Manager).

### 🧑‍💼 Employee Workflow
- Interactive Dashboard showing paid leave balance, request status counters, and recent applications.
- Easy **Apply Leave** form with real-time day calculation and strict validations (prevents past dates, invalid ranges, and balance overflows).
- Detailed **Leave History** tab with search capabilities and status filtering.

### 👩‍💼 Manager Workflow
- Comprehensive Analytics Dashboard summarizing total, pending, approved, and rejected requests.
- Unified **Leave Request Table** presenting clear employee information and pending request pipelines.
- Modals for **Approve** and **Reject** actions. Rejections strictly enforce a written justification.

---

## Tech Stack

- **Frontend**: React.js (Vite), Tailwind CSS, React Router v7, Lucide React
- **Backend**: Node.js, Express.js
- **Database**: SQLite (file-based relational store)
- **E2E Automation**: Playwright

---

## Directory Structure

```
├── backend/
│   ├── src/
│   │   ├── config/        # SQLite connection & seed migrations
│   │   ├── controllers/   # Request logic handlers & validations
│   │   ├── middleware/    # Auth token & role verification
│   │   ├── routes/        # Router endpoint scopes
│   │   └── server.js      # App initialization
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # Layout modules (Navbar)
│   │   ├── context/       # Auth state & api wrapper context
│   │   ├── pages/         # Login, Dashboards, Apply Forms
│   │   ├── App.jsx        # Routing setups
│   │   └── main.jsx
│   ├── tailwind.config.js
│   └── package.json
├── e2e/
│   ├── tests/             # Playwright test suites (auth, leave)
│   └── playwright.config.js
└── docs/                  # Project documentations
```

---

## Installation & Local Setup

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

### 1. Set Up Environment variables
Duplicate the environment configurations in the `backend` folder:
```bash
cd backend
cp .env.example .env
```
Inside `backend/.env`, you can customize:
- `PORT` (Default: `5000`)
- `JWT_SECRET` (For signing session tokens)
- `DATABASE_PATH` (Default: `database.sqlite`)

### 2. Install Project Dependencies
Run install commands inside the backend, frontend, and test folders:
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Install E2E test dependencies
cd ../e2e
npm install
npx playwright install chromium
```

---

## Running Locally

To start the system, you can run both backend and frontend servers:

### Start Backend Server
```bash
cd backend
npm run dev
```
The server will initialize the SQLite schema and seed default credentials. The API runs at `http://localhost:5000`.

### Start Frontend Client
```bash
cd frontend
npm run dev
```
The client website launches at `http://localhost:5173`.

### Default Seed Accounts
Click the **Developer Demo Accounts** helper links on the Login page to autofill, or input manually:
- **Employee User**: `employee@example.com` / `Password123`
- **Manager User**: `manager@example.com` / `Password123`

---

## Running E2E Tests

The system uses Playwright for end-to-end integration tests. It automatically starts local dev servers before executing.

Ensure you do not have instances already running on ports `5173` or `5000` to prevent port collision errors, then run:

```bash
cd e2e
npm run test
```

To run tests in interactive UI mode:
```bash
npm run test:ui
```

---

## Deployment

### Frontend (Vercel)
1. Import your repository into Vercel.
2. Set the root directory to `frontend`.
3. Configure the Build Command to `npm run build` and Output Directory to `dist`.
4. Add the Environment Variable `VITE_API_URL` pointing to your deployed backend.

### Backend (Render)
1. Deploy the backend directory as a Web Service.
2. Set the Build Command to `npm install` and Start Command to `npm start`.
3. Add the Environment Variables `JWT_SECRET` and `DATABASE_PATH`.
4. To persist SQLite data on Render, configure a Disk Mount and set `DATABASE_PATH` to point into that mounted directory (e.g. `/var/data/database.sqlite`).

---

## Future Improvements
- **Multi-Level Approvals**: Support escalations to senior managers or departments.
- **Accrual Systems**: Accrue additional leaves dynamically every month.
- **Third-Party Calendar Sync**: Push approved leave ranges directly to Outlook, Google Calendar, or Slack.
