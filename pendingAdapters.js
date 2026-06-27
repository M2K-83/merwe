/**
 * BD BEKLEYEN ADAPTER STUB'LARI
 * Her biri API key / affiliate feed gelince ayrı dosyaya taşınır.
 * Şimdilik MOCK_MODE=true ise demo veri döndürürler.
 */
const BaseAdapter = require('./baseAdapter');
const { makeEvent, makeOffer } = require('../schema');

const MOCK = process.env.MOCK_MODE === 'true';

function mockEvent(query, source, price, overrides = {}) {
  return makeEvent({
    id: `${source.id}_mock_${query}`,
    name: `${query} (örnek — ${source.label})`,
    date: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    time: '21:00',
    venue: 'Örnek Mekan',
    city: 'İstanbul',
    imageUrl: '',
    offers: [makeOffer({ sourceId: source.id, sourceLabel: source.label, price, currency: 'TRY', url: source.url, isLive: false, type: source.type })],
    ...overrides,
  });
}

// ── RESMI SATICILAR ──────────────────────────────────────────
class BiletixAdapter extends BaseAdapter {
  constructor({ affiliateKey } = {}) {
    super({ id: 'biletix', label: 'Biletix', status: affiliateKey ? 'live' : 'pending_bd', type: 'official' });
    this.affiliateKey = affiliateKey;
    this.url = 'https://www.biletix.com';
  }
  async search(query) {
    if (!this.affiliateKey) return MOCK ? [mockEvent(query, this, 850)] : [];
    // TODO: Biletix affiliate feed entegrasyonu
  }
}

class PassoAdapter extends BaseAdapter {
  constructor({ apiKey } = {}) {
    super({ id: 'passo', label: 'Passo', status: apiKey ? 'live' : 'pending_bd', type: 'official' });
    this.apiKey = apiKey;
    this.url = 'https://www.passo.com.tr';
  }
  async search(query) {
    if (!this.apiKey) return MOCK ? [mockEvent(query, this, 760)] : [];
    // TODO: Passo API entegrasyonu
  }
}

class MobiletAdapter extends BaseAdapter {
  constructor({ apiKey } = {}) {
    super({ id: 'mobilet', label: 'Mobilet', status: apiKey ? 'live' : 'pending_bd', type: 'official' });
    this.apiKey = apiKey;
    this.url = 'https://mobilet.com/tr';
  }
  async search(query) {
    if (!this.apiKey) return MOCK ? [mockEvent(query, this, 820)] : [];
    // TODO: Mobilet API entegrasyonu
  }
}

class BiletinialAdapter extends BaseAdapter {
  constructor({ apiKey } = {}) {
    super({ id: 'biletinial', label: 'Biletinial', status: apiKey ? 'live' : 'pending_bd', type: 'official' });
    this.apiKey = apiKey;
    this.url = 'https://biletinial.com/tr-tr';
  }
  async search(query) {
    if (!this.apiKey) return MOCK ? [mockEvent(query, this, 830)] : [];
    // TODO
  }
}

class BubiletAdapter extends BaseAdapter {
  constructor({ apiKey } = {}) {
    super({ id: 'bubilet', label: 'Bubilet', status: apiKey ? 'live' : 'pending_bd', type: 'official' });
    this.apiKey = apiKey;
    this.url = 'https://www.bubilet.com.tr';
  }
  async search(query) {
    if (!this.apiKey) return MOCK ? [mockEvent(query, this, 790)] : [];
    // TODO
  }
}

class BugeceAdapter extends BaseAdapter {
  constructor({ apiKey } = {}) {
    super({ id: 'bugece', label: 'Bugece', status: apiKey ? 'live' : 'pending_bd', type: 'official' });
    this.apiKey = apiKey;
    this.url = 'https://bugece.co/tr/browse';
  }
  async search(query) {
    if (!this.apiKey) return MOCK ? [mockEvent(query, this, 350)] : [];
    // TODO
  }
}

class BiletimgoAdapter extends BaseAdapter {
  constructor({ apiKey } = {}) {
    super({ id: 'biletimgo', label: 'biletimGO', status: apiKey ? 'live' : 'pending_bd', type: 'official' });
    this.apiKey = apiKey;
    this.url = 'https://www.biletimgo.com';
  }
  async search(query) {
    if (!this.apiKey) return MOCK ? [mockEvent(query, this, 340)] : [];
    // TODO
  }
}

class BiletinoAdapter extends BaseAdapter {
  constructor({ apiKey } = {}) {
    super({ id: 'biletino', label: 'Biletino', status: apiKey ? 'live' : 'pending_bd', type: 'official' });
    this.apiKey = apiKey;
    this.url = 'https://biletino.com/tr';
  }
  async search(query) {
    if (!this.apiKey) return MOCK ? [mockEvent(query, this, 840)] : [];
    // TODO
  }
}

class IticketAdapter extends BaseAdapter {
  constructor({ apiKey } = {}) {
    super({ id: 'iticket', label: 'iTicket', status: apiKey ? 'live' : 'pending_bd', type: 'official' });
    this.apiKey = apiKey;
    this.url = 'https://iticket.com.tr';
  }
  async search(query) {
    if (!this.apiKey) return MOCK ? [mockEvent(query, this, 870)] : [];
    // TODO
  }
}

// ── RESALE ───────────────────────────────────────────────────
class ViagogoAdapter extends BaseAdapter {
  constructor({ apiKey } = {}) {
    super({ id: 'viagogo', label: 'Viagogo', status: apiKey ? 'live' : 'pending_bd', type: 'resale' });
    this.apiKey = apiKey;
    this.url = 'https://www.viagogo.com.tr';
  }
  async search(query) {
    if (!this.apiKey) return MOCK ? [mockEvent(query, this, 4500)] : [];
    // TODO: Viagogo Inventory API
  }
}

// ── BELEDİYE ─────────────────────────────────────────────────
class IbbAdapter extends BaseAdapter {
  constructor() {
    super({ id: 'ibb', label: 'İBB Kültür', status: 'pending_bd', type: 'municipality' });
    this.url = 'https://kultursanat.istanbul';
  }
  async search(query) {
    return MOCK ? [mockEvent(query, this, 0, { name: `${query} — İBB Ücretsiz Etkinliği` })] : [];
    // TODO: İBB açık veri API veya RSS
  }
}

class RadarAdapter extends BaseAdapter {
  constructor() {
    super({ id: 'radar', label: 'Radar Türkiye', status: 'pending_bd', type: 'municipality' });
    this.url = 'https://www.radarturkiye.com';
  }
  async search(query) {
    return [];
    // TODO: Radar TR API ortaklığı
  }
}

module.exports = {
  BiletixAdapter, PassoAdapter, MobiletAdapter, BiletinialAdapter,
  BubiletAdapter, BugeceAdapter, BiletimgoAdapter, BiletinoAdapter,
  IticketAdapter, ViagogoAdapter, IbbAdapter, RadarAdapter,
};
