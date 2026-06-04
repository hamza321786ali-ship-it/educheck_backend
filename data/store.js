const fs = require('fs').promises;
const path = require('path');
const initialData = require('./init-data');

const dataDir = path.join(__dirname, 'db');
const dataFile = path.join(dataDir, 'database.json');

let db = null;

// Initialize the database
async function init() {
  try {
    await fs.mkdir(dataDir, { recursive: true });
    try {
      const fileContent = await fs.readFile(dataFile, 'utf8');
      db = JSON.parse(fileContent);
      console.log('✅ Database loaded from file');
    } catch {
      db = JSON.parse(JSON.stringify(initialData));
      await save();
      console.log('✅ New database initialized');
    }
  } catch (error) {
    console.error('Error initializing database:', error);
    db = JSON.parse(JSON.stringify(initialData));
  }
}

// Save database to file
async function save() {
  try {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(dataFile, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error('Error saving database:', error);
  }
}

// Get next ID for a collection
function getNextId(collection) {
  if (!db[collection] || db[collection].length === 0) return 1;
  return Math.max(...db[collection].map(item => item.id)) + 1;
}

// Database operations
const store = {
  // Find all items in a collection
  find(collection, filter = {}) {
    if (!db[collection]) return [];
    return db[collection].filter(item => {
      return Object.entries(filter).every(([key, value]) => item[key] === value);
    });
  },

  // Find one item
  findOne(collection, filter = {}) {
    const results = store.find(collection, filter);
    return results[0] || null;
  },

  // Find by ID
  findById(collection, id) {
    return db[collection].find(item => item.id === id) || null;
  },

  // Create item
  create(collection, data) {
    const item = {
      id: getNextId(collection),
      ...data,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    db[collection].push(item);
    save();
    return item;
  },

  // Update item
  update(collection, id, updates) {
    const index = db[collection].findIndex(item => item.id === id);
    if (index === -1) return null;
    db[collection][index] = {
      ...db[collection][index],
      ...updates,
      updated_at: new Date().toISOString()
    };
    save();
    return db[collection][index];
  },

  // Delete item
  delete(collection, id) {
    const index = db[collection].findIndex(item => item.id === id);
    if (index === -1) return false;
    db[collection].splice(index, 1);
    save();
    return true;
  },

  // Get database
  getDb() {
    return db;
  }
};

// Initialize on load
init();

module.exports = store;
