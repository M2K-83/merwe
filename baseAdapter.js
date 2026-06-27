class BaseAdapter {
  constructor({ id, label, status, type = 'official' }) {
    this.id = id;
    this.label = label;
    this.status = status; // 'live' | 'pending_bd' | 'disabled'
    this.type = type;     // 'official' | 'resale' | 'municipality' | 'free'
  }

  async search(query, options = {}) {
    throw new Error(`${this.id}: search() implemente edilmemiş`);
  }
}

module.exports = BaseAdapter;
