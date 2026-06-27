const BaseAdapter = require('./baseAdapter');
const { makeEvent, makeOffer } = require('./schema');

class TicketmasterAdapter extends BaseAdapter {
  constructor({ apiKey, countryCode = 'TR' } = {}) {
    super({ id: 'ticketmaster', label: 'Ticketmaster', status: apiKey ? 'live' : 'pending_key', type: 'official' });
    this.apiKey = apiKey;
    this.countryCode = countryCode;
  }

  async search(query, { city } = {}) {
    if (!this.apiKey) return [];
    const url = new URL('https://app.ticketmaster.com/discovery/v2/events.json');
    url.searchParams.set('apikey', this.apiKey);
    url.searchParams.set('keyword', query);
    url.searchParams.set('countryCode', this.countryCode);
    url.searchParams.set('size', '20');
    url.searchParams.set('sort', 'date,asc');
    if (city) url.searchParams.set('city', city);

    const res = await fetch(url.toString());
    if (!res.ok) return [];
    const data = await res.json();
    const events = data._embedded?.events ?? [];

    return events.map((ev) => {
      const venue = ev._embedded?.venues?.[0];
      const priceRange = ev.priceRanges?.[0];
      return makeEvent({
        id: `tm_${ev.id}`,
        name: ev.name,
        date: ev.dates?.start?.localDate || null,
        time: ev.dates?.start?.localTime?.slice(0,5) || null,
        venue: venue?.name || '',
        city: venue?.city?.name || '',
        imageUrl: ev.images?.find(i => i.ratio === '16_9')?.url || '',
        category: ev.classifications?.[0]?.segment?.name || null,
        offers: [makeOffer({
          sourceId: this.id, sourceLabel: this.label,
          price: priceRange?.min ?? null,
          currency: priceRange?.currency ?? 'TRY',
          url: ev.url, isLive: true, type: 'official',
        })],
      });
    });
  }
}

module.exports = TicketmasterAdapter;
