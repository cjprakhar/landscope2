const mongoose = require('mongoose');
const Favorite = require('../models/Favorite');
const Locality = require('../models/Locality');
const HttpError = require('../utils/httpError');
const { scored } = require('./localityController');

function assertId(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid locality id');
}

// GET /api/favorites
async function listFavorites(req, res) {
  const favs = await Favorite.find({ user: req.user._id }).sort({ createdAt: -1 }).populate('locality').lean();
  const localities = favs.filter((f) => f.locality).map((f) => f.locality);
  const data = await scored(localities);
  res.json({ success: true, count: data.length, data, ids: data.map((l) => String(l._id)) });
}

// POST /api/favorites/:localityId
async function addFavorite(req, res) {
  const { localityId } = req.params;
  assertId(localityId);
  if (!(await Locality.exists({ _id: localityId }))) throw new HttpError(404, 'Locality not found');
  try {
    await Favorite.create({ user: req.user._id, locality: localityId });
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, 'Locality is already in your favourites');
    throw err;
  }
  res.status(201).json({ success: true, message: 'Added to favourites', favorited: true });
}

// DELETE /api/favorites/:localityId
async function removeFavorite(req, res) {
  const { localityId } = req.params;
  assertId(localityId);
  const result = await Favorite.deleteOne({ user: req.user._id, locality: localityId });
  if (!result.deletedCount) throw new HttpError(404, 'Locality is not in your favourites');
  res.json({ success: true, message: 'Removed from favourites', favorited: false });
}

// GET /api/favorites/check/:localityId
async function checkFavorite(req, res) {
  const { localityId } = req.params;
  assertId(localityId);
  const favorited = Boolean(await Favorite.exists({ user: req.user._id, locality: localityId }));
  res.json({ success: true, favorited });
}

module.exports = { listFavorites, addFavorite, removeFavorite, checkFavorite };
