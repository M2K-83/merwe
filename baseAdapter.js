class BaseAdapter {
  constructor({ id, label, status, type = 'official' }) {
    this.id = id;
    this.label = label;
    this.status = status;
    this.type = type;
  }
  async search(query, options = {}) {
    throw new Error(`${this.id}: search() implemente edilmemiş`);
  }
}
module.exports = BaseAdapter;
