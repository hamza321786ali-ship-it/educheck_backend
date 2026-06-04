const mysql = require('mysql2/promise');
require('dotenv').config();

async function setupDatabase() {
  console.log('🔧 Setting up database...\n');

  try {
    // First connect without database to create it
    console.log('Connecting to MySQL server...');
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: process.env.DB_PORT || 3306
    });

    console.log('✅ Connected to MySQL server!');
    
    // Create database if not exists
    console.log('Creating database `educheck`...');
    await connection.execute('CREATE DATABASE IF NOT EXISTS educheck CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    console.log('✅ Database created or already exists!');
    
    await connection.end();
    
    console.log('\nNow initializing tables...');
    
    // Now initialize tables
    await require('./config/initDatabase').initDatabase();
    
    console.log('\n🎉 Database setup complete!');
    console.log('✅ You can now run: npm run dev');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n💡 Make sure your MySQL password in .env is correct!');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Make sure MySQL server is running!');
    }
  }
}

setupDatabase();
