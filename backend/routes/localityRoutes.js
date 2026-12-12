const express = require('express');
const c = require('../controllers/localityController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

const router = express.Router();

// Public read endpoints (specific paths before the :idOrSlug catch-all)
router.get('/', c.listLocalities);
router.get('/search', c.searchLocalities);
router.get('/compare', c.compareLocalities);
router.get('/:idOrSlug', c.getLocality);

// Admin-only write endpoints
router.post('/', protect, adminOnly, c.createLocality);
router.put('/:id', protect, adminOnly, c.updateLocality);
router.delete('/:id', protect, adminOnly, c.deleteLocality);

module.exports = router;
