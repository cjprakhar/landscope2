const express = require('express');
const c = require('../controllers/favoriteController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);

router.get('/', c.listFavorites);
router.get('/check/:localityId', c.checkFavorite);
router.post('/:localityId', c.addFavorite);
router.delete('/:localityId', c.removeFavorite);

module.exports = router;
