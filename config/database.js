const store = require('../data/store');

// Test the database connection (just logs success now)
async function testConnection() {
  try {
    await new Promise(resolve => setTimeout(resolve, 100));
    console.log('✅ JSON Database ready!');
  } catch (error) {
    console.error('❌ Database error:', error.message);
    process.exit(1);
  }
}

module.exports = { store, testConnection };
