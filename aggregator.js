const TicketmasterAdapter = require('./adapters/ticketmasterAdapter');
const {
  BiletixAdapter, PassoAdapter, MobiletAdapter, BiletinialAdapter,
  BubiletAdapter, BugeceAdapter, BiletimgoAdapter, BiletinoAdapter,
  IticketAdapter, ViagogoAdapter, IbbAdapter, RadarAdapter,
} = require('./adapters/pendingAdapters');

function buildAdapters(config) {
  return [
    // CANLI
    new TicketmasterAdapter({ apiKey: config.TICKETMASTER_API_KEY }),

    // BD BEKLEYEN — affiliate key gelince aktif olur
    new BiletixAdapter({ affiliateKey: config.BILETIX_AFFILIATE_KEY }),
    new PassoAdapter({ apiKey: config.PASSO_API_KEY }),
    new MobiletAdapter({ apiKey: config.MOBILET_API_KEY }),
    new BiletinialAdapter({ apiKey: config.BILETINIAL_API_KEY }),
    new BubiletAdapter({ apiKey: config.BUBILET_API_KEY }),
    new BugeceAdapter({ apiKey: config.BUGECE_API_KEY }),
    new BiletimgoAdapter({ apiKey: config.BILETIMGO_API_KEY }),
    new BiletinoAdapter({ apiKey: config.BILETINO_API_KEY }),
    new IticketAdapter({ apiKey: config.ITICKET_API_KEY }),

    // RESALE
    new ViagogoAdapter({ apiKey: config.VIAGOGO_API_KEY }),

    // BELEDİYE
    new IbbAdapter(),
    new RadarAdapter(),
  ];
}

function matchKey(event) {
  const name = (event.name || '').toLowerCase().replace(/[^a-z0-9çğıöşü]/gi, '').slice(0, 40);
  const date = event.date || 'unknown';
  return `${name}__${date}`;
}

async function searchAllSources(query, config, options = {}) {
  const adapters = buildAdapters(config);
  const liveAdapters = adapters.filter(a => a.status === 'live');
  const pendingAdapters = adapters.filter(a => a.status !== 'live');

  const results = await Promise.allSettled(
    liveAdapters.map(a => a.search(query, options))
  );

  const merged = new Map();

  results.forEach((result, idx) => {
    const adapter = liveAdapters[idx];
    if (result.status === 'rejected') {
      console.error(`[${adapter.id}] hata:`, result.reason?.message);
      return;
    }
    for (const event of (result.value || [])) {
      const key = matchKey(event);
      if (merged.has(key)) {
        merged.get(key).offers.push(...event.offers);
      } else {
        merged.set(key, { ...event, offers: [...event.offers] });
      }
    }
  });

  const events = Array.from(merged.values()).map(ev => ({
    ...ev,
    offers: ev.offers.sort((a, b) => {
      if (a.type === 'resale' && b.type !== 'resale') return 1;
      if (a.type !== 'resale' && b.type === 'resale') return -1;
      return (a.price ?? Infinity) - (b.price ?? Infinity);
    }),
  })).sort((a, b) => {
    const ad = a.date || '9999';
    const bd = b.date || '9999';
    return ad.localeCompare(bd);
  });

  const sourceStatus = adapters.map(a => ({
    id: a.id, label: a.label, status: a.status, type: a.type,
  }));

  return { events, sourceStatus, query };
}

module.exports = { searchAllSources, buildAdapters };
