const mongoose = require('mongoose');
const { aqiCategory } = require('../utils/localityScoring');

const slugify = (s) =>
  String(s)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const num = (min, max, label) => ({
  type: Number,
  required: [true, `${label} is required`],
  min: [min, `${label} must be at least ${min}`],
  max: [max, `${label} must be at most ${max}`],
});

const localitySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Locality name is required'], trim: true, maxlength: 80 },
    slug: { type: String, required: true, lowercase: true, trim: true },
    city: { type: String, required: [true, 'City is required'], trim: true, maxlength: 60 },
    state: { type: String, required: [true, 'State is required'], trim: true, maxlength: 60 },
    latitude: num(-90, 90, 'Latitude'),
    longitude: num(-180, 180, 'Longitude'),

    airQuality: {
      aqi: num(0, 500, 'AQI'),
      category: { type: String },
    },
    waterlogging: {
      risk: { type: String, enum: ['LOW', 'MODERATE', 'HIGH'], required: [true, 'Waterlogging risk is required'] },
      historicalReports: num(0, 10000, 'Historical reports'),
    },
    safety: {
      score: num(0, 100, 'Safety score'),
    },
    property: {
      pricePerSqFt: num(1, 1000000, 'Price per sq. ft.'),
      averageMonthlyRent: num(0, 10000000, 'Average monthly rent'),
    },
    connectivity: {
      score: num(0, 100, 'Connectivity score'),
      metroAvailable: { type: Boolean, default: false },
      busAvailable: { type: Boolean, default: true },
      nearbyHospitals: num(0, 1000, 'Nearby hospitals'),
      nearbySchools: num(0, 1000, 'Nearby schools'),
    },
    greenSpaces: {
      nearbyParks: num(0, 1000, 'Nearby parks'),
      greenCoverPercent: num(0, 100, 'Green cover percentage'),
    },
    isSampleData: { type: Boolean, default: true },
    dataNote: {
      type: String,
      default: 'Illustrative sample data – not live or official measurements.',
    },
  },
  { timestamps: true }
);

localitySchema.index({ slug: 1, city: 1 }, { unique: true });

// Derive slug and AQI category so they can never drift from the source values.
localitySchema.pre('validate', function derive() {
  if (this.name && (!this.slug || this.isModified('name'))) this.slug = slugify(this.name);
  if (this.airQuality && typeof this.airQuality.aqi === 'number') {
    this.airQuality.category = aqiCategory(this.airQuality.aqi);
  }
});

localitySchema.statics.slugify = slugify;

module.exports = mongoose.model('Locality', localitySchema);
