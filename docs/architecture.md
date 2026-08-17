# System Architecture Document

This document provides a technical overview of the Leave Approval Management System, detailing its components, data flows, and technical choices.

## System Overview

The Leave Approval Management System is a full-stack web application designed for processing and managing employee leave applications. It operates on a traditional client-server model, utilizing a React-based single-page application (SPA) on the frontend, an Express.js server for the API layer, and SQLite as a relational data store.

```mermaid
graph TD
    Client[React SPA Client]
    Server[Express JS Server]
    DB[(SQLite Database)]
    
    Client -- REST API / JWT Auth --> Server
    Server -- SQL Queries --> DB
```

## Component Architecture

The application is structured into three primary packages/directories:

1. **Frontend (Vite + React)**
   - **`src/context/AuthContext.jsx`**: Handles authentication state, stores JWT in browser memory/localStorage, and provides wrapper hooks for backend requests.
   - **`src/components/Navbar.jsx`**: Global layout navigation adapting dynamically to user roles (Employee vs. Manager).
   - **Pages**: Role-specific dashboard views, submission forms, history tables, and action panels.
   - **`src/index.css`**: Tailwind CSS integration for core styling.

2. **Backend (Node.js + Express.js)**
   - **`src/server.js`**: Application entrypoint initializing middleware, routes, and DB checks.
   - **`src/config/db.js`**: Database connection pool and schema migrations.
   - **`src/middleware/auth.js`**: Security middleware verifying JWT signatures and enforcing role authorizations.
   - **Controllers**: High-level handlers executing business rules, validations, and database mutations.
   - **Routes**: Router scopes mapping URLs to middleware and controller tasks.

3. **E2E Testing (Playwright)**
   - **`tests/`**: Test cases verifying page routes, forms, validations, and roles.
   - **`playwright.config.js`**: Environment setups, headless browser control, and automated server startup sequences.

## Data Flow Diagram

The following sequence details how an Employee applies for leave and a Manager processes that request.

```mermaid
sequenceDiagram
    autonumber
    actor Employee
    actor Manager
    participant Frontend
    participant Backend
    participant Database

    Employee->>Frontend: Enter Leave Request & Submit
    Frontend->>Frontend: Run Client-side Validations
    alt Validation Fails
        Frontend-->>Employee: Show Validation Alert
    else Validation Passes
        Frontend->>Backend: POST /leave/apply (Bearer Token + Details)
        Backend->>Backend: Verify Token & Check Role
        Backend->>Backend: Run Strict Server-side Validations
        alt Server Validation Fails
            Backend-->>Frontend: Return 400 Bad Request (Error Msg)
            Frontend-->>Employee: Show Error Message
        else Server Validation Success
            Backend->>Database: Query current balance
            Database-->>Backend: Return balance
            Backend->>Database: Insert Request (Status = 'Pending')
            Database-->>Backend: Return Request ID
            Backend-->>Frontend: Return 201 Created (Success Msg)
            Frontend-->>Employee: Show Success Notification & Redirect
        end
    end

    Manager->>Frontend: View Pending Requests Board
    Frontend->>Backend: GET /leave/all (Bearer Token)
    Backend->>Database: Query all LeaveRequests + User details
    Database-->>Backend: Return row records
    Backend-->>Frontend: Return JSON data
    Frontend-->>Manager: Display Requests Table

    Manager->>Frontend: Click Approve on Request #1
    Frontend->>Backend: PUT /leave/approve/1 (Bearer Token + Remarks)
    Backend->>Database: Verify status is Pending
    Backend->>Database: Query applicant's leave balance
    Backend->>Database: Deduct leave balance & update status to 'Approved'
    Database-->>Backend: Transaction Complete
    Backend-->>Frontend: Return 200 OK
    Frontend-->>Manager: Update list view & show success alert
```

## Technology Choices

| Tech Choice | Rationale |
| :--- | :--- |
| **Vite + React** | Offers fast build speeds, lightweight footprint, and efficient component-based UI rendering. |
| **Tailwind CSS** | Promotes component styling consistency, responsive layouts, and modern aesthetics without bloated CSS stylesheets. |
| **Node/Express** | Asynchronous execution, high scalability, and robust routing middleware support. |
| **SQLite** | Self-contained, serverless database that requires zero configuration, ideal for quick deployments, microservice architectures, and interview code reviews. |
| **Playwright** | Exceptional E2E testing capabilities, fast headless execution, robust page interactions, and automated dev server orchestration. |
| **JWT** | Stateless auth mechanism that is highly secure, standards-compliant, and integrates cleanly with client/server routing. |
