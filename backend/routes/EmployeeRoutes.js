const express = require('express');
const router = express.Router();
const multer = require('multer');

const upload = multer({ dest: 'uploads/dataset/' }); 

const {
    registerEmployee,
    getAllEmployees,
    toggleEmployeeStatus,
    updateEmployee // <-- Imported the new controller
} = require('../controllers/EmployeeController');

router.post('/register', upload.array('employee_photos'), registerEmployee);
router.get('/', getAllEmployees);
router.patch('/:id/toggle', toggleEmployeeStatus);

// --- NEW: The Edit Route ---
router.put('/:id', updateEmployee);

module.exports = router;