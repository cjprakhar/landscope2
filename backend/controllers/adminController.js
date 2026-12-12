const User = require('../models/User');
const Locality = require('../models/Locality');
const Favorite = require('../models/Favorite');
const { scored } = require('./localityController');

// GET /api/admin/stats
async function getStats(req, res) {
  const [users, admins, localities, favorites, cities, lastUpdated] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'ADMIN' }),
    Locality.countDocuments(),
    Favorite.countDocuments(),
    Locality.distinct('city'),
    Locality.findOne().sort({ updatedAt: -1 }).select('name updatedAt').lean(),
  ]);
  const topFavorited = await Favorite.aggregate([
    { $group: { _id: '$locality', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
    { $lookup: { from: 'localities', localField: '_id', foreignField: '_id', as: 'locality' } },
    { $unwind: '$locality' },
    { $project: { _id: 0, name: '$locality.name', slug: '$locality.slug', count: 1 } },
  ]);
  res.json({
    success: true,
    data: { users, admins, localities, favorites, cities: cities.length, lastUpdated, topFavorited },
  });
}

// GET /api/admin/users
async function listUsers(req, res) {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  const counts = await Favorite.aggregate([{ $group: { _id: '$user', count: { $sum: 1 } } }]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  const data = users.map((u) => ({
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt,
    favorites: countMap[String(u._id)] || 0,
  }));
  res.json({ success: true, count: data.length, data });
}

// GET /api/admin/localities
async function listAdminLocalities(req, res) {
  const docs = await Locality.find().sort({ name: 1 }).lean();
  const data = await scored(docs);
  res.json({ success: true, count: data.length, data });
}

module.exports = { getStats, listUsers, listAdminLocalities };
