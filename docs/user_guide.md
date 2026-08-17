# User Guide

This guide walks you through the Leave Approval Management System features for both Employees and Managers.

## 1. Login Instructions

When you first load the portal at `http://localhost:5173`, you will see the login screen.

### Running with Seed Data
The application is pre-seeded with two accounts for easy testing. Click the helper buttons under **Developer Demo Accounts** to auto-fill them, or type them manually:

* **Employee Account**:
  - Email: `employee@example.com`
  - Password: `Password123`
* **Manager Account**:
  - Email: `manager@example.com`
  - Password: `Password123`

Click **Sign In**.

---

## 2. Employee Features

### dashboard
Once logged in as an Employee, the dashboard displays:
- **Available Leave Balance**: Your remaining annual leave allowance (starts at 15.0 days).
- **Request Stats**: Counters for Pending, Approved, and Rejected requests.
- **Recent Requests**: A mini-table showing your latest submissions.

### Applying for Leave
1. Click **Apply For Leave** on the dashboard or navbar.
2. Select the **Leave Type** (e.g., Annual, Sick, Maternity, Paternity, Unpaid).
3. Select the **Start Date** and **End Date** using the date pickers.
   * *Note*: The start date must not be in the past.
   * *Note*: The system will display a live days calculation preview.
4. Input a detailed **Reason for Leave**.
5. Click **Submit Request**.

### Viewing Leave History
Click **Leave History** in the navigation header.
- View a detailed list of all requests, including their ID, dates, status, and remarks.
- Use the **Search bar** to filter by keywords (reasons, types).
- Use the **Status dropdown filter** to view requests by a specific status (Pending, Approved, Rejected).

---

## 3. Manager Features

### Manager Dashboard
Once logged in as a Manager, your dashboard displays:
- **Total Requests**: Total number of leave requests submitted across the organization.
- **Pending Pipeline**: Requests needing immediate review.
- **Approved/Rejected counters**.
- **Pending Review Board**: An overview of outstanding leave applications.

### Reviewing Leave Requests
1. Click **Manage Requests** in the navigation header or **Manage Leave Requests** on the dashboard.
2. View all submitted leave requests. Filter the list by status using the selector buttons (Pending, Approved, Rejected, All) or use the search bar.
3. For pending requests:
   * Click the **Green Checkmark (Approve)** icon to approve.
     - An approval modal opens.
     - Add any optional comment/feedback.
     - Click **Confirm Approve**.
   * Click the **Red X (Reject)** icon to reject.
     - A rejection modal opens.
     - **Required**: Input feedback explaining the rejection.
     - Click **Confirm Reject**.
4. The system automatically handles leave balance adjustments upon approval.

---

## 4. Troubleshooting & FAQs

### Why can't I submit my leave request?
- **Date validation**: Ensure that your start date is not in the past, and that your end date is after or equal to the start date.
- **Leave balance limits**: You cannot request a paid leave duration that exceeds your current leave balance. Check your available balance in the dashboard. If you need unpaid leave, select the **Unpaid Leave** option.
- **Reason empty**: The system requires a descriptive reason before submitting.

### Why is my token expired?
For security, login sessions are valid for **8 hours**. If your session expires, the application will automatically log you out and return you to the login screen. Simply sign in again to obtain a new token.

### How do I reset the seed database back to default?
To restore the database (wipe all test requests and reset the employee balance back to 15.0 days):
1. Stop the backend server.
2. Delete the file `database.sqlite` located in the `backend` folder.
3. Restart the backend server. The database and default seed accounts will be automatically recreated.
