# Design Document

This document details the database schema, API contracts, validations, security specifications, and error handling behaviors.

## Database Design

The application utilizes an SQLite database file. There are two primary tables: `Users` and `LeaveRequests`.

```mermaid
erDiagram
    Users {
        INTEGER id PK
        TEXT name
        TEXT email UK
        TEXT password
        TEXT role
        REAL leaveBalance
    }
    LeaveRequests {
        INTEGER id PK
        INTEGER userId FK
        TEXT leaveType
        TEXT startDate
        TEXT endDate
        REAL totalDays
        TEXT reason
        TEXT status
        TEXT managerResponse
        TEXT createdAt
    }
    Users ||--o{ LeaveRequests : "submits"
```

### Table Schema Definitions

#### Users Table
- `id`: INTEGER PRIMARY KEY AUTOINCREMENT
- `name`: TEXT NOT NULL
- `email`: TEXT UNIQUE NOT NULL (stored in lowercase, trimmed format)
- `password`: TEXT NOT NULL (hashed with bcrypt, 10 rounds)
- `role`: TEXT NOT NULL CHECK(role IN ('employee', 'manager'))
- `leaveBalance`: REAL DEFAULT 15.0 (represents paid leave balance)

#### LeaveRequests Table
- `id`: INTEGER PRIMARY KEY AUTOINCREMENT
- `userId`: INTEGER NOT NULL, FOREIGN KEY REFERENCES Users(id)
- `leaveType`: TEXT NOT NULL CHECK(leaveType IN ('Annual', 'Sick', 'Maternity', 'Paternity', 'Unpaid'))
- `startDate`: TEXT NOT NULL (YYYY-MM-DD format)
- `endDate`: TEXT NOT NULL (YYYY-MM-DD format)
- `totalDays`: REAL NOT NULL (number of days requested)
- `reason`: TEXT NOT NULL
- `status`: TEXT DEFAULT 'Pending' CHECK(status IN ('Pending', 'Approved', 'Rejected'))
- `managerResponse`: TEXT (optional manager feedback, mandatory if rejected)
- `createdAt`: TEXT DEFAULT CURRENT_TIMESTAMP

---

## API Design

All endpoints accept and return JSON payloads. Authentication tokens must be sent via the standard header: `Authorization: Bearer <TOKEN>`.

### 1. Authentication

#### `POST /auth/login`
- **Request Body**:
  ```json
  {
    "email": "employee@example.com",
    "password": "Password123"
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "message": "Login successful",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John Employee",
      "email": "employee@example.com",
      "role": "employee",
      "leaveBalance": 15.0
    }
  }
  ```
- **Error Response (401 Unauthorized)**:
  ```json
  {
    "error": "Invalid email or password."
  }
  ```

### 2. Leave Management

#### `POST /leave/apply`
- **Headers**: `Authorization: Bearer <TOKEN>`
- **Request Body**:
  ```json
  {
    "leaveType": "Sick",
    "startDate": "2026-09-01",
    "endDate": "2026-09-03",
    "reason": "Dental surgery recovery."
  }
  ```
- **Success Response (201 Created)**:
  ```json
  {
    "message": "Leave request submitted successfully.",
    "leaveRequest": {
      "id": 5,
      "userId": 1,
      "leaveType": "Sick",
      "startDate": "2026-09-01",
      "endDate": "2026-09-03",
      "totalDays": 3,
      "reason": "Dental surgery recovery.",
      "status": "Pending"
    }
  }
  ```

#### `GET /leave/my-requests`
- **Headers**: `Authorization: Bearer <TOKEN>` (must be an Employee)
- **Success Response (200 OK)**:
  ```json
  {
    "leaveBalance": 15.0,
    "requests": [
      {
        "id": 5,
        "leaveType": "Sick",
        "startDate": "2026-09-01",
        "endDate": "2026-09-03",
        "totalDays": 3,
        "reason": "Dental surgery recovery.",
        "status": "Pending",
        "managerResponse": null,
        "createdAt": "2026-08-13 09:37:48"
      }
    ]
  }
  ```

#### `GET /leave/all`
- **Headers**: `Authorization: Bearer <TOKEN>` (must be a Manager)
- **Success Response (200 OK)**:
  ```json
  [
    {
      "id": 5,
      "leaveType": "Sick",
      "startDate": "2026-09-01",
      "endDate": "2026-09-03",
      "totalDays": 3,
      "reason": "Dental surgery recovery.",
      "status": "Pending",
      "managerResponse": null,
      "createdAt": "2026-08-13 09:37:48",
      "employeeName": "John Employee",
      "employeeEmail": "employee@example.com",
      "employeeLeaveBalance": 15.0
    }
  ]
  ```

#### `PUT /leave/approve/:id`
- **Headers**: `Authorization: Bearer <TOKEN>` (must be a Manager)
- **Request Body**:
  ```json
  {
    "managerResponse": "Approved. Rest up."
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "message": "Leave request approved successfully.",
    "leaveRequest": {
      "id": 5,
      "userId": 1,
      "leaveType": "Sick",
      "startDate": "2026-09-01",
      "endDate": "2026-09-03",
      "totalDays": 3,
      "reason": "Dental surgery recovery.",
      "status": "Approved",
      "managerResponse": "Approved. Rest up."
    }
  }
  ```

#### `PUT /leave/reject/:id`
- **Headers**: `Authorization: Bearer <TOKEN>` (must be a Manager)
- **Request Body**:
  ```json
  {
    "managerResponse": "Rejected. Deadline collision with release."
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "message": "Leave request rejected successfully.",
    "leaveRequest": {
      "id": 5,
      "userId": 1,
      "leaveType": "Sick",
      "startDate": "2026-09-01",
      "endDate": "2026-09-03",
      "totalDays": 3,
      "reason": "Dental surgery recovery.",
      "status": "Rejected",
      "managerResponse": "Rejected. Deadline collision with release."
    }
  }
  ```

---

## Validation Rules Mapping

| Fields | Checked Rules | Frontend Action | Backend Action | Resulting Error |
| :--- | :--- | :--- | :--- | :--- |
| Reason | Empty or whitespace | Check empty trimmed value | `reason.trim() === ''` | "Reason is required." |
| Start Date | Empty check | `!startDate` | `!startDate` | "Start date is required." |
| End Date | Empty check | `!endDate` | `!endDate` | "End date is required." |
| Dates | Chronological order | `endDate < startDate` | `end < start` | "End date cannot be before start date." |
| Dates | In the past | `startDate < todayDate` | `startDate < todayStr` | "Leave request cannot be for a past date." |
| Leave Type | Correct enumeration | Dropdown restrict | `!validTypes.includes(type)` | "Invalid leave type selected." |
| Leave Balance | Available balance check | `totalDays > balance` (if not unpaid) | `totalDays > user.leaveBalance` | "Leave duration exceeds available balance." |

---

## Security Design

1. **Password Safety**: High-security one-way hashing using `bcryptjs` (salt factor 10) ensures that database compromises do not leak plaintext passwords.
2. **Stateless Sessions (JWT)**: Users exchange login details for a JSON Web Token signed with a strong backend key (`JWT_SECRET`). Tokens are configured to expire in 8 hours.
3. **Route Guards**:
   - Authentication check (`verifyToken`) decodes and verifies JWT signature. If missing/invalid, throws `401 Unauthorized`. If expired, returns a dedicated payload helping the client clear local sessions.
   - Role-based authorization (`requireRole`) checks the token claims payload. Only users marked with the `'manager'` role are allowed to hit request processing routes.
4. **Environment Isolation**: Sensitivities like database path, ports, and token keys are dynamically fetched from `.env` files.

---

## Error Handling

Standardized JSON error models are returned for non-2xx status codes:

```json
{
  "error": "Error message explanation here."
}
```

HTTP Codes Map:
- `400 Bad Request`: Validation failure or business rule violation.
- `401 Unauthorized`: No token provided, invalid JWT format, or token expired.
- `403 Forbidden`: Token is valid, but the user role lacks authorization permissions.
- `404 Not Found`: Entity not found (e.g. Leave request with ID doesn't exist).
- `500 Internal Server Error`: Generic database or code execution failure.
