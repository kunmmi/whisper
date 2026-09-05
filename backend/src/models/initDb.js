/**
 * Database initialization
 * Creates all required tables and indexes.
 */

const { query } = require('../config/database');

/**
 * Create tables and indexes if they do not already exist.
 *
 * Notes on the Postgres types:
 *   - SERIAL replaces SQLite's INTEGER PRIMARY KEY AUTOINCREMENT.
 *   - TIMESTAMPTZ replaces DATETIME. The driver returns these as JS Date
 *     objects, which toISO() serialises to ISO-8601 UTC.
 *   - is_group stays an INTEGER rather than becoming a BOOLEAN, because
 *     callers compare it with `=== 1`.
 *
 * @returns {Promise<boolean>} true on success
 */
async function initDatabase() {
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        profile_picture_url TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS chats (
        id SERIAL PRIMARY KEY,
        is_group INTEGER NOT NULL DEFAULT 0,
        name TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS chat_members (
        chat_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        role TEXT NOT NULL DEFAULT 'member',
        PRIMARY KEY (chat_id, user_id),
        FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        chat_id INTEGER NOT NULL,
        sender_id INTEGER NOT NULL,
        content TEXT NOT NULL,
        reply_to_message_id INTEGER DEFAULT NULL,
        media_url TEXT DEFAULT NULL,
        media_type TEXT DEFAULT NULL,
        timestamp TIMESTAMPTZ DEFAULT NOW(),
        FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
        FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (reply_to_message_id) REFERENCES messages(id) ON DELETE SET NULL
      )
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS chat_read_status (
        chat_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        last_read_message_id INTEGER,
        last_read_at TIMESTAMPTZ DEFAULT NOW(),
        PRIMARY KEY (chat_id, user_id),
        FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (last_read_message_id) REFERENCES messages(id) ON DELETE SET NULL
      )
    `);

    await query(`CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_chat_members_chat_id ON chat_members(chat_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_chat_members_user_id ON chat_members(user_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_messages_chat_id ON messages(chat_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages(timestamp)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_chat_read_status_chat_user ON chat_read_status(chat_id, user_id)`);

    console.log('Database tables initialized successfully');
    return true;
  } catch (error) {
    console.error('Error initializing database:', error.message);
    throw error;
  }
}

module.exports = { initDatabase };
