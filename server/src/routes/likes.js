const express = require('express');
const router = express.Router();
const { toggle, getStatus } = require('../controllers/likeController');
const { auth, optionalAuth } = require('../middleware/auth');

router.post('/:id/like', auth, toggle);
router.get('/:id/like-status', optionalAuth, getStatus);

module.exports = router;
