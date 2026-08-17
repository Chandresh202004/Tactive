const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const {
  applyLeave,
  getMyRequests,
  getAllRequests,
  approveLeave,
  rejectLeave
} = require('../controllers/leaveController');

// Employee Routes
router.post('/apply', verifyToken, applyLeave);
router.get('/my-requests', verifyToken, getMyRequests);

// Manager Routes
router.get('/all', verifyToken, requireRole('manager'), getAllRequests);
router.put('/approve/:id', verifyToken, requireRole('manager'), approveLeave);
router.put('/reject/:id', verifyToken, requireRole('manager'), rejectLeave);

module.exports = router;
