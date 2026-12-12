const express = require('express');
const c = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

const router = express.Router();
router.use(protect, adminOnly);

router.get('/stats', c.getStats);
router.get('/users', c.listUsers);
router.get('/localities', c.listAdminLocalities);
// Locality create/update/delete live on /api/localities (admin-guarded there).

module.exports = router;
