const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 3600 });

const VENUE_COORDS = {
  harbiye:      { lat: 41.0453, lng: 28.9894 },
  kucukciftlik: { lat: 41.0456, lng: 28.9878 },
  zorlu:        { lat: 41.0752, lng: 29.0153 },
  volkswagen:   { lat: 41.1077, lng: 29.0219 },
  bostanci:     { lat: 40.9631, lng: 29.0820 },
};

async function getNearbyRestaurants(venueId, apiKey, radius = 600) {
  if (!apiKey) return [];
  const cacheKey = `rest_${venueId}_${radius}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;
  const coords = VENUE_COORDS[venueId];
  if (!coords) return [];

  try {
    const res = await fetch('https://places.googleapis.com/v1/places:searchNearby', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'places.displayName,places.rating,places.priceLevel,places.primaryTypeDisplayName,places.googleMapsUri',
      },
      body: JSON.stringify({
        includedTypes: ['restaurant', 'cafe'],
        maxResultCount: 6,
        locationRestriction: { circle: { center: { latitude: coords.lat, longitude: coords.lng }, radius } },
      }),
    });
    if (!res.ok) return [];
    const data = await res.json();
    const results = (data.places || []).map(p => ({
      name: p.displayName?.text || 'Restoran',
      rating: p.rating || null,
      priceLevel: p.priceLevel || null,
      type: p.primaryTypeDisplayName?.text || 'Restoran',
      mapsUrl: p.googleMapsUri || null,
    }));
    cache.set(cacheKey, results);
    return results;
  } catch (err) {
    console.error('[Google Places]', err.message);
    return [];
  }
}

function priceLevelToSymbol(level) {
  const map = { PRICE_LEVEL_INEXPENSIVE: '₺', PRICE_LEVEL_MODERATE: '₺₺', PRICE_LEVEL_EXPENSIVE: '₺₺₺', PRICE_LEVEL_VERY_EXPENSIVE: '₺₺₺₺' };
  return map[level] || '—';
}

module.exports = { getNearbyRestaurants, priceLevelToSymbol, VENUE_COORDS };
