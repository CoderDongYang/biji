const express = require('express');
const router = express.Router();
const { getBySnippet, create } = require('../controllers/commentController');
const { auth } = require('../middleware/auth');

router.get('/:id/comments', getBySnippet);
router.post('/:id/comments', auth, create);

module.exports = router;
