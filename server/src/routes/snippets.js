const express = require('express');
const router = express.Router();
const { getList, getOne, create, update, remove, search } = require('../controllers/snippetController');
const { auth, optionalAuth } = require('../middleware/auth');

router.get('/search', search);
router.get('/', optionalAuth, getList);
router.get('/:id', optionalAuth, getOne);
router.post('/', auth, create);
router.put('/:id', auth, update);
router.delete('/:id', auth, remove);

module.exports = router;
