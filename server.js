require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { searchAllSources, buildAdapters } = require('./aggregator');
const { getNearbyRestaurants, priceLevelToSymbol } = require('./placesAdapter');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

const config = {
  TICKETMASTER_API_KEY:  process.env.TICKETMASTER_API_KEY  || null,
  BILETIX_AFFILIATE_KEY: process.env.BILETIX_AFFILIATE_KEY || null,
  PASSO_API_KEY:         process.env.PASSO_API_KEY         || null,
  MOBILET_API_KEY:       process.env.MOBILET_API_KEY       || null,
  BILETINIAL_API_KEY:    process.env.BILETINIAL_API_KEY    || null,
  BUBILET_API_KEY:       process.env.BUBILET_API_KEY       || null,
  BUGECE_API_KEY:        process.env.BUGECE_API_KEY        || null,
  BILETIMGO_API_KEY:     process.env.BILETIMGO_API_KEY     || null,
  BILETINO_API_KEY:      process.env.BILETINO_API_KEY      || null,
  ITICKET_API_KEY:       process.env.ITICKET_API_KEY       || null,
  VIAGOGO_API_KEY:       process.env.VIAGOGO_API_KEY       || null,
  GOOGLE_PLACES_API_KEY: process.env.GOOGLE_PLACES_API_KEY || null,
};

// ── ETKİNLİK ARAMA ────────────────────────────────────────────
app.get('/api/search', async (req, res) => {
  const query = (req.query.q || '').trim();
  const city  = (req.query.city || '').trim();
  if (!query) return res.status(400).json({ error: 'q parametresi gerekli' });

  try {
    const result = await searchAllSources(query, config, { city });
    res.json(result);
  } catch (err) {
    console.error('[/api/search]', err.message);
    res.status(500).json({ error: 'Arama sırasında hata oluştu' });
  }
});

// ── YAKINDA RESTORANLAR ────────────────────────────────────────
app.get('/api/restaurants/:venueId', async (req, res) => {
  const { venueId } = req.params;
  const radius = parseInt(req.query.radius) || 600;

  try {
    const rests = await getNearbyRestaurants(venueId, config.GOOGLE_PLACES_API_KEY, radius);
    const formatted = rests.map(r => ({
      ...r,
      priceLevelSymbol: priceLevelToSymbol(r.priceLevel),
    }));
    res.json({ venueId, restaurants: formatted });
  } catch (err) {
    console.error('[/api/restaurants]', err.message);
    res.status(500).json({ error: 'Restoran verisi alınamadı' });
  }
});

// ── KAYNAK DURUMLARI ──────────────────────────────────────────
app.get('/api/sources', (req, res) => {
  const adapters = buildAdapters(config);
  res.json(adapters.map(a => ({ id: a.id, label: a.label, status: a.status, type: a.type })));
});

// ── SAĞLIK KONTROLÜ ──────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    env: {
      ticketmaster: !!config.TICKETMASTER_API_KEY,
      googlePlaces: !!config.GOOGLE_PLACES_API_KEY,
      mockMode: process.env.MOCK_MODE === 'true',
    },
    uptime: Math.round(process.uptime()),
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🎟️  merwe sunucu çalışıyor: http://localhost:${PORT}`);
  console.log(`   Ticketmaster: ${config.TICKETMASTER_API_KEY ? '✅ Aktif' : '❌ Key eksik'}`);
  console.log(`   Google Places: ${config.GOOGLE_PLACES_API_KEY ? '✅ Aktif' : '❌ Key eksik'}`);
  console.log(`   Mock Mode: ${process.env.MOCK_MODE === 'true' ? '✅ Açık' : '❌ Kapalı'}\n`);
});
