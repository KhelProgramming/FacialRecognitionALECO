const express = require('express');
const router = express.Router();

const {
    getTodayLogs,
    getLedgerLogs,
    getAttendanceStats,
    getPersonnelStatus
} = require('../controllers/AttendanceController');

router.get('/today', getTodayLogs);
router.get('/ledger', getLedgerLogs);
router.get('/stats', getAttendanceStats);
router.get('/status', getPersonnelStatus);

module.exports = router;