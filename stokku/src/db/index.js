import Dexie from 'dexie';

const db = new Dexie('StokKuDB');

db.version(1).stores({
  products: '++id, name, sku, category, createdAt',
  transactions: '++id, productId, type, date, reason, createdAt',
  categories: '++id, name',
  settings: 'key'
});

// Seed default categories if empty
db.on('populate', () => {
  db.categories.bulkAdd([
    { name: 'Sembako' },
    { name: 'Minuman' },
    { name: 'Makanan Ringan' },
    { name: 'Peralatan Rumah' },
    { name: 'Lainnya' }
  ]);
  db.settings.bulkAdd([
    { key: 'storeName', value: 'Toko Saya' },
    { key: 'storeAddress', value: '' },
    { key: 'theme', value: 'dark' },
    { key: 'currency', value: 'IDR' }
  ]);
});

export default db;
