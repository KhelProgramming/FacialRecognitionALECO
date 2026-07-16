const express = require('express');
const { LoginAdmin } = require('../controllers/AuthController');

const router = express.Router();

// /api/admin/login
router.post('/login', LoginAdmin);

module.exports = router;

