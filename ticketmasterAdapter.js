const BaseAdapter = require('./baseAdapter');
const { makeEvent, makeOffer } = require('../schema');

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
    if (!res.ok) {
      console.error(`[Ticketmaster] HTTP ${res.status}`);
      return [];
    }

    const data = await res.json();
    const events = data._embedded?.events ?? [];

    return events.map((ev) => {
      const venue = ev._embedded?.venues?.[0];
      const priceRange = ev.priceRanges?.[0];
      const dateTime = ev.dates?.start?.dateTime || ev.dates?.start?.localDate || null;
      const time = ev.dates?.start?.localTime || null;

      return makeEvent({
        id: `tm_${ev.id}`,
        name: ev.name,
        date: dateTime ? dateTime.slice(0, 10) : null,
        time: time ? time.slice(0, 5) : null,
        venue: venue?.name || '',
        city: venue?.city?.name || '',
        imageUrl: ev.images?.find(i => i.ratio === '16_9')?.url || ev.images?.[0]?.url || '',
        category: ev.classifications?.[0]?.segment?.name || null,
        offers: [
          makeOffer({
            sourceId: this.id,
            sourceLabel: this.label,
            price: priceRange?.min ?? null,
            currency: priceRange?.currency ?? 'TRY',
            url: ev.url,
            isLive: true,
            type: 'official',
          }),
        ],
      });
    });
  }
}

module.exports = TicketmasterAdapter;
