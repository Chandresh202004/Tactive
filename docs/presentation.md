# Presentation Deck: Leave Approval Management System

This document outlines a 10-slide presentation summarizing the application, architecture, and developer workflows.

---

## Slide 1: Problem Statement
### Challenges in Modern Leave Tracking
* **Manual Bottlenecks**: Processing leave requests via email or paper is slow and error-prone.
* **Lack of Visibility**: Employees cannot easily track their leave balance or historical statuses.
* **Compliance and Validation Risks**: Errors in calculating durations or approving overlapping/past date leaves create accounting discrepancies.
* **Audit Difficulties**: Lack of comments or structured feedback logs on rejection/approvals.

---

## Slide 2: Solution Overview
### The Leave Approval Portal
* **Role-Based Workflows**: Custom dashboard interfaces for Employees and Managers.
* **Autonomous Validations**: Automated checks for negative dates, past days, empty reasons, and balance overflows.
* **Transparent Audits**: Forced comments on request rejections to maintain feedback loops.
* **High-Aesthetic Client**: Modern React UI styled with Tailwind CSS, clean layouts, and glassmorphism cards.

---

## Slide 3: System Architecture
### Client-Server Layout
* **Frontend**: React SPA scaffolded with Vite. Incorporates React Router for views separation and Context API for global session management.
* **Backend**: Express.js server providing standard REST endpoints.
* **Database**: Embedded SQLite file-based relational storage.
* **Session Security**: Stateless, secure authentication utilizing JWT (JSON Web Tokens).

---

## Slide 4: Database Design
### Relational Schema Diagram
* **`Users` Table**:
  - Store credentials safely via `bcryptjs` hashing.
  - Track name, email, role, and leave balance.
* **`LeaveRequests` Table**:
  - References applicant via `userId`.
  - Store leave parameters (`leaveType`, `startDate`, `endDate`, `totalDays`, `reason`).
  - Auditing parameters (`status`, `managerResponse`, `createdAt`).

---

## Slide 5: Frontend Screens
### User Experience Breakdown
* **Login**: Clean card interface with instant autocomplete profile buttons for testing.
* **Employee Dashboard**: Available leave balance indicator card and recent requests.
* **Apply Leave**: Dynamic date preview counter and live client-side validations.
* **Leave History**: Filterable and searchable record logs showing manager remarks.
* **Manager Dash**: Operations pipeline, stats counters, and review board.
* **Manage Requests**: Table lists with action drawers for inline feedback.

---

## Slide 6: Backend APIs
### RESTful API Specifications
* **Auth**:
  - `POST /auth/login` (signs token with role-claims payload)
* **Leaves (Protected)**:
  - `POST /leave/apply` (checks balance, type constraints, and date validity)
  - `GET /leave/my-requests` (returns employee's historical requests)
* **Operations (Manager-Only)**:
  - `GET /leave/all` (joins user data for management grid)
  - `PUT /leave/approve/:id` (reduces user balance on approval transaction)
  - `PUT /leave/reject/:id` (requires manager comment payload)

---

## Slide 7: Testing Strategy
### End-to-End Automation via Playwright
* **Happy Paths**: Confirms login redirects, leave application, approval deductions, and rejections.
* **Boundary Validation**: Rejects requests if reason is blank, dates are reversed, or dates are in the past.
* **Limits Enforcement**: Rejects paid leaves that exceed the user's balance.
* **Sequential Reliability**: Single worker setup prevents database query races. Orchestrates web servers automatically during boot.

---

## Slide 8: AI Change Loop Demonstration
### Half-Day Leave Support
* **The Request**: Enable employees to apply for full or half-day leaves (with 0.5 value).
* **The Implementation**:
  - Database schema upgraded to support fractional days.
  - Front-end selector options added.
  - System calculations altered to register 0.5-day duration when selected.
  - Playwright test cases updated to assert fractional balances.

---

## Slide 9: Deployment Strategy
### Secure and Scalable Deployments
* **Frontend**: Deployed to Vercel (static React files with environment configuration).
* **Backend**: Deployed to Render (Node/Express web service).
* **Database Management**: Render persistent disk configuration or integrated database instance.
* **Production Checklist**:
  - Rotate secrets (`JWT_SECRET`).
  - Disable console debug logging.
  - Configure CORS limits.

---

## Slide 10: Future Enhancements
### Roadmap and Scalability Goals
* **Multi-Tier Approvals**: Add secondary review levels for senior executive teams.
* **Calendar Integrations**: Sync approvals to Outlook, Google Calendar, or Slack.
* **Automated Accruals**: Automatically credit additional leave balances monthly.
* **Detailed Analytics**: Managers dashboard showing seasonal leave trends and department heatmaps.
