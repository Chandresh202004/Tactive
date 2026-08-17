const { dbRun, dbGet, dbAll } = require('../config/db');

// Helper to get ISO date string for today at 00:00:00 (local time offset friendly)
const getTodayDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// 1. Apply Leave
const applyLeave = async (req, res) => {
  const { leaveType, startDate, endDate, reason, dayType = 'Full' } = req.body;
  const userId = req.user.id;

  // Basic presence checks
  if (!leaveType) {
    return res.status(400).json({ error: 'Leave type is required.' });
  }
  if (!startDate) {
    return res.status(400).json({ error: 'Start date is required.' });
  }
  if (!endDate) {
    return res.status(400).json({ error: 'End date is required.' });
  }
  if (!reason || reason.trim() === '') {
    return res.status(400).json({ error: 'Reason is required.' });
  }

  // Validate Day Type
  if (dayType !== 'Full' && dayType !== 'Half') {
    return res.status(400).json({ error: 'Invalid day type selected.' });
  }

  // Validate Leave Type
  const validLeaveTypes = ['Annual', 'Sick', 'Maternity', 'Paternity', 'Unpaid'];
  if (!validLeaveTypes.includes(leaveType)) {
    return res.status(400).json({ error: 'Invalid leave type selected.' });
  }

  // Date format check
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(startDate) || !dateRegex.test(endDate)) {
    return res.status(400).json({ error: 'Dates must be in YYYY-MM-DD format.' });
  }

  // Check end date is before start date
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return res.status(400).json({ error: 'Invalid date values provided.' });
  }

  if (end < start) {
    return res.status(400).json({ error: 'End date cannot be before start date.' });
  }

  // Check if leave request is for a past date
  const todayStr = getTodayDate();
  if (startDate < todayStr) {
    return res.status(400).json({ error: 'Leave request cannot be for a past date.' });
  }

  // Calculate duration (totalDays)
  const diffTime = end.getTime() - start.getTime();
  let totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  
  // Apply half day leave deduction logic
  if (startDate === endDate && dayType === 'Half') {
    totalDays = 0.5;
  }

  try {
    // Fetch user leave balance
    const user = await dbGet('SELECT leaveBalance FROM Users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Check balance for all except Unpaid
    if (leaveType !== 'Unpaid' && totalDays > user.leaveBalance) {
      return res.status(400).json({ error: 'Leave duration exceeds available balance.' });
    }

    // Insert Leave Request
    const result = await dbRun(
      `INSERT INTO LeaveRequests (userId, leaveType, startDate, endDate, totalDays, reason, status, dayType)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?)`,
      [userId, leaveType, startDate, endDate, totalDays, reason.trim(), dayType]
    );

    return res.status(201).json({
      message: 'Leave request submitted successfully.',
      leaveRequest: {
        id: result.id,
        userId,
        leaveType,
        startDate,
        endDate,
        totalDays,
        reason: reason.trim(),
        status: 'Pending',
        dayType
      }
    });
  } catch (error) {
    console.error('Apply leave error:', error);
    return res.status(500).json({ error: 'Failed to process leave request.' });
  }
};

// 2. View My Requests (Employee)
const getMyRequests = async (req, res) => {
  const userId = req.user.id;

  try {
    // We should also fetch the current leave balance to return alongside, or get requests
    const requests = await dbAll(
      'SELECT id, leaveType, startDate, endDate, totalDays, reason, status, managerResponse, createdAt FROM LeaveRequests WHERE userId = ? ORDER BY id DESC',
      [userId]
    );

    const user = await dbGet('SELECT leaveBalance FROM Users WHERE id = ?', [userId]);

    return res.json({
      leaveBalance: user ? user.leaveBalance : 0,
      requests
    });
  } catch (error) {
    console.error('Get my requests error:', error);
    return res.status(500).json({ error: 'Failed to retrieve leave requests.' });
  }
};

// 3. View All Requests (Manager Only)
const getAllRequests = async (req, res) => {
  try {
    const requests = await dbAll(
      `SELECT lr.id, lr.leaveType, lr.startDate, lr.endDate, lr.totalDays, lr.reason, lr.status, lr.managerResponse, lr.createdAt,
              u.name as employeeName, u.email as employeeEmail, u.leaveBalance as employeeLeaveBalance
       FROM LeaveRequests lr
       JOIN Users u ON lr.userId = u.id
       ORDER BY lr.id DESC`
    );

    return res.json(requests);
  } catch (error) {
    console.error('Get all requests error:', error);
    return res.status(500).json({ error: 'Failed to retrieve leave requests.' });
  }
};

// 4. Approve Request (Manager Only)
const approveLeave = async (req, res) => {
  const { id } = req.params;
  const { managerResponse } = req.body;

  try {
    // Get leave request details
    const request = await dbGet('SELECT * FROM LeaveRequests WHERE id = ?', [id]);
    if (!request) {
      return res.status(404).json({ error: 'Leave request not found.' });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({ error: `Cannot approve. Request is already ${request.status}.` });
    }

    // Get applicant's info
    const applicant = await dbGet('SELECT id, leaveBalance FROM Users WHERE id = ?', [request.userId]);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant user not found.' });
    }

    // Deduct leave balance if not unpaid leave
    if (request.leaveType !== 'Unpaid') {
      if (applicant.leaveBalance < request.totalDays) {
        return res.status(400).json({ error: 'Cannot approve. Leave duration exceeds available balance.' });
      }

      const newBalance = applicant.leaveBalance - request.totalDays;
      await dbRun('UPDATE Users SET leaveBalance = ? WHERE id = ?', [newBalance, applicant.id]);
    }

    // Update status to Approved
    await dbRun(
      'UPDATE LeaveRequests SET status = "Approved", managerResponse = ? WHERE id = ?',
      [managerResponse ? managerResponse.trim() : null, id]
    );

    return res.json({
      message: 'Leave request approved successfully.',
      leaveRequest: {
        ...request,
        status: 'Approved',
        managerResponse: managerResponse ? managerResponse.trim() : null
      }
    });
  } catch (error) {
    console.error('Approve leave error:', error);
    return res.status(500).json({ error: 'Failed to approve leave request.' });
  }
};

// 5. Reject Request (Manager Only)
const rejectLeave = async (req, res) => {
  const { id } = req.params;
  const { managerResponse } = req.body;

  if (!managerResponse || managerResponse.trim() === '') {
    return res.status(400).json({ error: 'Manager feedback/reason is required for rejection.' });
  }

  try {
    // Get leave request details
    const request = await dbGet('SELECT * FROM LeaveRequests WHERE id = ?', [id]);
    if (!request) {
      return res.status(404).json({ error: 'Leave request not found.' });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({ error: `Cannot reject. Request is already ${request.status}.` });
    }

    // Update status to Rejected
    await dbRun(
      'UPDATE LeaveRequests SET status = "Rejected", managerResponse = ? WHERE id = ?',
      [managerResponse.trim(), id]
    );

    return res.json({
      message: 'Leave request rejected successfully.',
      leaveRequest: {
        ...request,
        status: 'Rejected',
        managerResponse: managerResponse.trim()
      }
    });
  } catch (error) {
    console.error('Reject leave error:', error);
    return res.status(500).json({ error: 'Failed to reject leave request.' });
  }
};

module.exports = {
  applyLeave,
  getMyRequests,
  getAllRequests,
  approveLeave,
  rejectLeave
};
