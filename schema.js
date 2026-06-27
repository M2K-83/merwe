/**
 * Tüm adapter'ların döndürdüğü ortak veri formatı.
 * Aggregator ve frontend sadece bu şemayı bilir.
 */

function makeOffer({ sourceId, sourceLabel, price = null, currency = 'TRY', url, isLive, type = 'official' }) {
  return { sourceId, sourceLabel, price, currency, url, isLive, type };
}

function makeEvent({ id, name, date, time = null, venueId = null, venue, city, imageUrl = '', offers, category = null }) {
  return { id, name, date, time, venueId, venue, city, imageUrl, offers, category };
}

module.exports = { makeOffer, makeEvent };
