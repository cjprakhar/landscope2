/**
 * ILLUSTRATIVE SAMPLE DATA – NOT LIVE OR OFFICIAL MEASUREMENTS.
 * Values are hand-picked for demonstration only. Coordinates are approximate.
 * Do not treat AQI, safety, price or any other value here as a verified measurement.
 */
const base = { city: 'Bengaluru', state: 'Karnataka' };

module.exports = [
  {
    ...base, name: 'Whitefield', latitude: 12.9698, longitude: 77.75,
    airQuality: { aqi: 118 }, waterlogging: { risk: 'HIGH', historicalReports: 34 }, safety: { score: 72 },
    property: { pricePerSqFt: 8200, averageMonthlyRent: 28000 },
    connectivity: { score: 74, metroAvailable: true, busAvailable: true, nearbyHospitals: 14, nearbySchools: 26 },
    greenSpaces: { nearbyParks: 9, greenCoverPercent: 18 },
  },
  {
    ...base, name: 'Electronic City', latitude: 12.8452, longitude: 77.6602,
    airQuality: { aqi: 104 }, waterlogging: { risk: 'MODERATE', historicalReports: 17 }, safety: { score: 70 },
    property: { pricePerSqFt: 5600, averageMonthlyRent: 17000 },
    connectivity: { score: 66, metroAvailable: true, busAvailable: true, nearbyHospitals: 9, nearbySchools: 18 },
    greenSpaces: { nearbyParks: 7, greenCoverPercent: 21 },
  },
  {
    ...base, name: 'Marathahalli', latitude: 12.9591, longitude: 77.6974,
    airQuality: { aqi: 132 }, waterlogging: { risk: 'HIGH', historicalReports: 41 }, safety: { score: 66 },
    property: { pricePerSqFt: 7600, averageMonthlyRent: 24000 },
    connectivity: { score: 71, metroAvailable: false, busAvailable: true, nearbyHospitals: 12, nearbySchools: 20 },
    greenSpaces: { nearbyParks: 5, greenCoverPercent: 12 },
  },
  {
    ...base, name: 'Sarjapur Road', latitude: 12.9107, longitude: 77.6847,
    airQuality: { aqi: 96 }, waterlogging: { risk: 'MODERATE', historicalReports: 22 }, safety: { score: 74 },
    property: { pricePerSqFt: 7200, averageMonthlyRent: 26000 },
    connectivity: { score: 58, metroAvailable: false, busAvailable: true, nearbyHospitals: 10, nearbySchools: 24 },
    greenSpaces: { nearbyParks: 8, greenCoverPercent: 24 },
  },
  {
    ...base, name: 'HSR Layout', latitude: 12.9116, longitude: 77.6474,
    airQuality: { aqi: 88 }, waterlogging: { risk: 'MODERATE', historicalReports: 15 }, safety: { score: 81 },
    property: { pricePerSqFt: 11500, averageMonthlyRent: 32000 },
    connectivity: { score: 79, metroAvailable: false, busAvailable: true, nearbyHospitals: 16, nearbySchools: 21 },
    greenSpaces: { nearbyParks: 14, greenCoverPercent: 27 },
  },
  {
    ...base, name: 'Indiranagar', latitude: 12.9784, longitude: 77.6408,
    airQuality: { aqi: 92 }, waterlogging: { risk: 'LOW', historicalReports: 6 }, safety: { score: 84 },
    property: { pricePerSqFt: 16500, averageMonthlyRent: 42000 },
    connectivity: { score: 90, metroAvailable: true, busAvailable: true, nearbyHospitals: 19, nearbySchools: 17 },
    greenSpaces: { nearbyParks: 11, greenCoverPercent: 25 },
  },
  {
    ...base, name: 'Koramangala', latitude: 12.9352, longitude: 77.6245,
    airQuality: { aqi: 99 }, waterlogging: { risk: 'HIGH', historicalReports: 29 }, safety: { score: 80 },
    property: { pricePerSqFt: 15000, averageMonthlyRent: 38000 },
    connectivity: { score: 85, metroAvailable: false, busAvailable: true, nearbyHospitals: 22, nearbySchools: 23 },
    greenSpaces: { nearbyParks: 12, greenCoverPercent: 22 },
  },
  {
    ...base, name: 'Hebbal', latitude: 13.0358, longitude: 77.597,
    airQuality: { aqi: 84 }, waterlogging: { risk: 'LOW', historicalReports: 8 }, safety: { score: 77 },
    property: { pricePerSqFt: 10500, averageMonthlyRent: 29000 },
    connectivity: { score: 76, metroAvailable: false, busAvailable: true, nearbyHospitals: 11, nearbySchools: 15 },
    greenSpaces: { nearbyParks: 10, greenCoverPercent: 34 },
  },
  {
    ...base, name: 'Yelahanka', latitude: 13.1007, longitude: 77.5963,
    airQuality: { aqi: 68 }, waterlogging: { risk: 'LOW', historicalReports: 4 }, safety: { score: 79 },
    property: { pricePerSqFt: 6200, averageMonthlyRent: 18000 },
    connectivity: { score: 60, metroAvailable: false, busAvailable: true, nearbyHospitals: 8, nearbySchools: 19 },
    greenSpaces: { nearbyParks: 13, greenCoverPercent: 38 },
  },
  {
    ...base, name: 'Jayanagar', latitude: 12.925, longitude: 77.5938,
    airQuality: { aqi: 76 }, waterlogging: { risk: 'LOW', historicalReports: 5 }, safety: { score: 86 },
    property: { pricePerSqFt: 14000, averageMonthlyRent: 35000 },
    connectivity: { score: 88, metroAvailable: true, busAvailable: true, nearbyHospitals: 20, nearbySchools: 28 },
    greenSpaces: { nearbyParks: 18, greenCoverPercent: 36 },
  },
];
