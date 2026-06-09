const express = require('express');
const router = express.Router();
const { getProfile, getStats } = require('../controllers/userController');

router.get('/:id', getProfile);
router.get('/:id/stats', getStats);

module.exports = router;
