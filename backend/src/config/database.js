/**
 * Database configuration and initialization
 * Uses SQLite for MVP
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Get database path from environment or use default
const dbPath = process.env.DB_PATH || path.join(__dirname, '../../database.sqlite');

// better-sqlite3 refuses to create the file if its directory is missing, so
// ensure the parent exists first -- a freshly mounted volume starts empty.
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

// Initialize database connection
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Test connection
try {
  db.prepare('SELECT 1').run();
  console.log('Database connected successfully');
} catch (error) {
  console.error('Database connection error:', error);
  process.exit(1);
}

module.exports = db;

