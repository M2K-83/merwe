/**
 * GOOGLE PLACES ADAPTER — Mekan yakınındaki restoranlar
 * API Key: https://console.cloud.google.com → Places API (New) etkinleştir
 * Aylık 200$ ücretsiz kredi var — küçük ölçekte maliyetsiz.
 */

const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 3600 }); // 1 saat cache

// Bilinen mekanların koordinatları (Google Places'a koordinat verilir)
const VENUE_COORDS = {
  harbiye:      { lat: 41.0453, lng: 28.9894 },
  kucukciftlik: { lat: 41.0456, lng: 28.9878 },
  zorlu:        { lat: 41.0752, lng: 29.0153 },
  volkswagen:   { lat: 41.1077, lng: 29.0219 },
  bostanci:     { lat: 40.9631, lng: 29.0820 },
  babylon:      { lat: 41.0619, lng: 28.9785 },
  dorock:       { lat: 40.9908, lng: 29.0295 },
  jjarena:      { lat: 41.1073, lng: 28.9938 },
  crr:          { lat: 41.0455, lng: 28.9892 },
  ulker:        { lat: 40.9630, lng: 29.0821 },
  rams:         { lat: 41.0762, lng: 28.7866 },
  muze:         { lat: 40.9876, lng: 29.0398 },
};

async function getNearbyRestaurants(venueId, apiKey, radius = 600) {
  if (!apiKey) return [];

  const cacheKey = `rest_${venueId}_${radius}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const coords = VENUE_COORDS[venueId];
  if (!coords) return [];

  const url = 'https://places.googleapis.com/v1/places:searchNearby';
  const body = {
    includedTypes: ['restaurant', 'cafe', 'bar'],
    maxResultCount: 8,
    locationRestriction: {
      circle: {
        center: { latitude: coords.lat, longitude: coords.lng },
        radius,
      },
    },
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'places.displayName,places.rating,places.userRatingCount,places.priceLevel,places.primaryTypeDisplayName,places.googleMapsUri,places.websiteUri,places.regularOpeningHours',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      console.error(`[Google Places] HTTP ${res.status}`, await res.text());
      return [];
    }

    const data = await res.json();
    const results = (data.places || []).map(p => ({
      name: p.displayName?.text || 'Restoran',
      rating: p.rating ? Math.round(p.rating * 10) / 10 : null,
      ratingCount: p.userRatingCount || 0,
      priceLevel: p.priceLevel || null,
      type: p.primaryTypeDisplayName?.text || 'Restoran',
      mapsUrl: p.googleMapsUri || null,
      websiteUrl: p.websiteUri || null,
      isOpen: p.regularOpeningHours?.openNow ?? null,
    })).sort((a, b) => (b.rating || 0) - (a.rating || 0));

    cache.set(cacheKey, results);
    return results;
  } catch (err) {
    console.error('[Google Places] hata:', err.message);
    return [];
  }
}

function priceLevelToSymbol(level) {
  const map = { PRICE_LEVEL_INEXPENSIVE: '₺', PRICE_LEVEL_MODERATE: '₺₺', PRICE_LEVEL_EXPENSIVE: '₺₺₺', PRICE_LEVEL_VERY_EXPENSIVE: '₺₺₺₺' };
  return map[level] || '—';
}

module.exports = { getNearbyRestaurants, priceLevelToSymbol, VENUE_COORDS };
