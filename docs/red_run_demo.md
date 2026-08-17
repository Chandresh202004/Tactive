# Red Run Demonstration Report

This guide demonstrates how to execute a "Red Run" to prove that the Playwright test suite successfully catches regressions and validation bypasses.

---

## 1. Intentionally Breaking the Application

To perform this demonstration, we will remove date validation checks. Specifically, we will allow employees to submit leave requests with an end date *before* the start date.

### Step A: Modify the Backend
Open [leaveController.js](file:///c:/Users/chand/Desktop/Tactive/backend/src/controllers/leaveController.js). Find the end-date validation check (around line 52):

```javascript
  if (end < start) {
    return res.status(400).json({ error: 'End date cannot be before start date.' });
  }
```

Comment it out:
```javascript
  // COMMENTED OUT FOR RED RUN DEMO
  // if (end < start) {
  //   return res.status(400).json({ error: 'End date cannot be before start date.' });
  // }
```

### Step B: Modify the Frontend
Open [ApplyLeave.jsx](file:///c:/Users/chand/Desktop/Tactive/frontend/src/pages/ApplyLeave.jsx). Find the date-order validation check (around line 43):

```javascript
    if (end < start) {
      return 'End date cannot be before start date.';
    }
```

Comment it out:
```javascript
    // COMMENTED OUT FOR RED RUN DEMO
    // if (end < start) {
    //   return 'End date cannot be before start date.';
    // }
```

---

## 2. Running Playwright Test Suite (The "Red Run")

Run the E2E test suite:
```bash
cd e2e
npm run test
```

### Expected Failing Results
The test suite will fail. Specifically, the following test case inside [leave.spec.js](file:///c:/Users/chand/Desktop/Tactive/e2e/tests/leave.spec.js) will fail:
- **Test Case**: `Negative Case: Invalid date range (End before Start)`

#### Why it fails:
The test fills the start date as 5 days in the future, and the end date as 3 days in the future (invalid range). It then clicks submit and expects to see the error message `"End date cannot be before start date."` displayed in `#error-message`.
Because we disabled the validation on both client and server:
1. The client does not block submission.
2. The server processes the request and returns a `201 Created` status code.
3. The client redirects the user to `/leave-history` instead of displaying the error alert.
4. Playwright times out waiting for `#error-message` to contain `"End date cannot be before start date."`, resulting in a test failure.

---

## 3. Restoring and Verifying ("Green Run")

Restore the commented-out validation blocks in both files:

1. In [leaveController.js](file:///c:/Users/chand/Desktop/Tactive/backend/src/controllers/leaveController.js):
   ```javascript
     if (end < start) {
       return res.status(400).json({ error: 'End date cannot be before start date.' });
     }
   ```
2. In [ApplyLeave.jsx](file:///c:/Users/chand/Desktop/Tactive/frontend/src/pages/ApplyLeave.jsx):
   ```javascript
       if (end < start) {
         return 'End date cannot be before start date.';
       }
   ```

Re-run the tests:
```bash
npm run test
```
All tests will compile and pass successfully.

---

## 4. E2E Test Run Evidence Log Template

Use the following log template to document test run statuses.

| Run Type | Timestamp | Total Executed | Passed | Failed | Failing Test Details & Cause |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Red Run** | *[Insert Timestamp]* | 9 | 8 | 1 | **Test**: `Negative Case: Invalid date range (End before Start)`<br>**Reason**: Redirection to dashboard occurred instead of showing the inline date-order error alert. |
| **Green Run**| *[Insert Timestamp]* | 9 | 9 | 0 | None. All test assertions succeeded. |
