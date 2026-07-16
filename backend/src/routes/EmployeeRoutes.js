const express = require('express');
const router = express.Router();

const multerMiddleware = require('../middlewares/MulterMiddleware');

// pang destucture lang to nga mga gagamitin na methods.
const {
    registerEmployee,
    getAllEmployee,
    toggleEmployeeStatus,
    updateEmployee
} = require ('../controllers/EmployeeController');

// if gumana okay na sa multer yung uploaded image, saka na ma-register yung bagong employee.
router.post('/register', multerMiddleware, registerEmployee);

// request lang to para makuha yung list ng mga employees.
router.get('/', getAllEmployee);

// request lang din for toggling the employee status kung active pa or dae su impleyado.
router.patch('/:id/toggle', toggleEmployeeStatus);

// for requesting lang para ma-update yung sa employee.
router.put('/:id', updateEmployee);

module.exports = router;