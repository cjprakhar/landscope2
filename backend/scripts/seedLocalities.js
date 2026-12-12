/**
 * Upserts the sample Bengaluru localities into MongoDB Atlas.
 * Safe to rerun: matches on (slug, city), never deletes the collection.
 *   npm run seed
 */
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const Locality = require('../models/Locality');
const { aqiCategory } = require('../utils/localityScoring');
const localities = require('./localityData');

async function seed() {
  await connectDB();
  await Locality.syncIndexes();

  let inserted = 0;
  let updated = 0;
  for (const item of localities) {
    const slug = Locality.slugify(item.name);
    const doc = {
      ...item,
      slug,
      airQuality: { ...item.airQuality, category: aqiCategory(item.airQuality.aqi) },
      isSampleData: true,
      dataNote: 'Illustrative sample data – not live or official measurements.',
    };
    const res = await Locality.updateOne({ slug, city: item.city }, { $set: doc }, { upsert: true, runValidators: true });
    if (res.upsertedCount) inserted += 1;
    else updated += 1;
  }
  console.log(`[seed] Done. ${inserted} inserted, ${updated} updated (${localities.length} sample localities).`);
  console.log('[seed] Note: all values are illustrative sample data – not live or official measurements.');
}

seed()
  .catch((err) => {
    console.error('[seed] Failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.connection.close());
