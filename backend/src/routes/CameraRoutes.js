const express = require('express');
const router = express.Router();
const { getActiveCameras } = require('../controllers/CameraController');

// Matches the Python request: GET /api/cameras
router.get('/', getActiveCameras);

module.exports = router;