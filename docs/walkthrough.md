# Leave Approval Management System Walkthrough

This document outlines the final walkthrough for the completed Leave Approval Management System.

---

## 1. Project Achievements Summary

We have built a production-quality, full-stack monorepo application:

1. **Backend API Service**
   - Express server in [server.js](file:///c:/Users/chand/Desktop/Tactive/backend/src/server.js).
   - Relational schema and initial seeds in [db.js](file:///c:/Users/chand/Desktop/Tactive/backend/src/config/db.js).
   - JWT sessions and role guards in [auth.js](file:///c:/Users/chand/Desktop/Tactive/backend/src/middleware/auth.js).
   - Validations and leave logic in [leaveController.js](file:///c:/Users/chand/Desktop/Tactive/backend/src/controllers/leaveController.js).

2. **Frontend UI Portal**
   - Scaffolded using Vite + React.js, styled with Tailwind CSS, and routed with React Router.
   - Global session management in [AuthContext.jsx](file:///c:/Users/chand/Desktop/Tactive/frontend/src/context/AuthContext.jsx).
   - Responsive page elements for Login, Employee Dashboards, Apply Forms, Request History, and Manager Pipelines.

3. **E2E Automation Suite**
   - Playwright config in [playwright.config.js](file:///c:/Users/chand/Desktop/Tactive/e2e/playwright.config.js).
   - Auth scenarios in [auth.spec.js](file:///c:/Users/chand/Desktop/Tactive/e2e/tests/auth.spec.js).
   - Leave validations and half-day scenarios in [leave.spec.js](file:///c:/Users/chand/Desktop/Tactive/e2e/tests/leave.spec.js).

4. **Detailed Technical Artifacts**
   - [architecture.md](file:///c:/Users/chand/Desktop/Tactive/docs/architecture.md) (Architecture overview & flow diagrams)
   - [design.md](file:///c:/Users/chand/Desktop/Tactive/docs/design.md) (API request/responses, schemas, and checks)
   - [user_guide.md](file:///c:/Users/chand/Desktop/Tactive/docs/user_guide.md) (Setup and user manual)
   - [presentation.md](file:///c:/Users/chand/Desktop/Tactive/docs/presentation.md) (Slide decks outline)
   - [red_run_demo.md](file:///c:/Users/chand/Desktop/Tactive/docs/red_run_demo.md) (Regression checks demo report)
   - [ai_change_loop_demo.md](file:///c:/Users/chand/Desktop/Tactive/docs/ai_change_loop_demo.md) (Half-Day feature addition details)

---

## 2. Completed Test Suite Verification

We successfully ran 14 E2E Playwright tests verifying the system's operational integrity.

### Positive Scenarios
- **Successful Logins**: Verified redirection for both employees (`/dashboard`) and managers (`/manager-dashboard`).
- **Valid Applications**: Submitted sick leave, verified that it updates history, and confirmed status displays as "Pending".
- **Approve Request**: Approved an employee's application, verified status changes, and checked balance subtraction.
- **Reject Request**: Rejected an employee's application, verified status changes, and confirmed comments log.

### Negative Scenarios
- **Empty Fields**: Verified error handling when reason/comments are missing.
- **Invalid Date Range**: Caught and blocked cases where the end date falls before the start date.
- **Past Date Application**: Prevented submitting leave requests starting before the current day.
- **Balance Overflow**: Restriced requests when duration exceeds the user's available leave balance.

### Edge Scenarios
- **Single Day Duration**: Verified that a single-day request registers as exactly 1.0 day.
- **Half-Day Support**: Confirmed that single-day leaves can select "Half Day" and register as 0.5 days.
- **Access Guarding**: Blocked employees trying to navigate directly to manager URLs, redirecting them to their dashboard.

### Playwright Terminal Run Results
```
Running 14 tests using 1 worker

[1/14] [chromium] › tests\auth.spec.js:10:3 › Authentication Tests › Successful login as Employee
[2/14] [chromium] › tests\auth.spec.js:22:3 › Authentication Tests › Successful login as Manager
[3/14] [chromium] › tests\auth.spec.js:34:3 › Authentication Tests › Negative Case: Invalid credentials
[4/14] [chromium] › tests\auth.spec.js:46:3 › Authentication Tests › Edge Case: Auto-fill helper buttons
[5/14] [chromium] › tests\auth.spec.js:58:3 › Authentication Tests › Unauthorized Access redirection
[6/14] [chromium] › tests\leave.spec.js:41:3 › Leave Applications E2E Tests › Positive Case: Apply for a valid leave request and see it in history
[7/14] [chromium] › tests\leave.spec.js:68:3 › Leave Applications E2E Tests › Positive Case: Approve a pending leave request
[8/14] [chromium] › tests\leave.spec.js:97:3 › Leave Applications E2E Tests › Positive Case: Reject a pending leave request with mandatory comment
[9/14] [chromium] › tests\leave.spec.js:131:3 › Leave Applications E2E Tests › Negative Case: Invalid date range (End before Start)
[10/14] [chromium] › tests\leave.spec.js:147:3 › Leave Applications E2E Tests › Negative Case: Past date selection
[11/14] [chromium] › tests\leave.spec.js:163:3 › Leave Applications E2E Tests › Negative Case: Empty reason
[12/14] [chromium] › tests\leave.spec.js:177:3 › Leave Applications E2E Tests › Negative Case: Exceed leave balance
[13/14] [chromium] › tests\leave.spec.js:192:3 › Leave Applications E2E Tests › Edge Case: Same start and end date (1-day leave)
[14/14] [chromium] › tests\leave.spec.js:208:3 › Leave Applications E2E Tests › Edge Case: Apply for a Half-Day leave request (0.5 days)

  14 passed (33.8s)
```
