const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    locality: { type: mongoose.Schema.Types.ObjectId, ref: 'Locality', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

favoriteSchema.index({ user: 1, locality: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);
