const express = require('express');
const router = express.Router();

// We successfully imported our new getLedgerLogs function
const { logAttendance, getTodayLogs, getLedgerLogs } = require('../controllers/AttendanceController');

// Existing POST route for the Python AI
router.post('/', logAttendance);

// Existing GET route for the React Dashboard hydration
router.get('/today', getTodayLogs);

// NEW GET route for the Master Attendance Ledger (supports query filters)
router.get('/ledger', getLedgerLogs);

module.exports = router;