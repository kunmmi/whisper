/**
 * Database configuration
 *
 * Postgres, via a connection pool. DATABASE_URL is the standard connection
 * string every managed provider hands you (Supabase, Neon, Render, ...).
 *
 * Managed Postgres requires TLS but usually presents a certificate signed by
 * its own CA, which Node will not verify against the system trust store. Set
 * PGSSL=disable only when talking to a local server with no TLS at all.
 */

const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error(
    'DATABASE_URL is not set. Point it at your Postgres instance, e.g.\n' +
    '  DATABASE_URL=postgresql://user:password@host:5432/dbname'
  );
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  ssl: process.env.PGSSL === 'disable' ? false : { rejectUnauthorized: false }
});

pool.on('error', (error) => {
  // A pooled connection dropped while idle -- the pool replaces it, but an
  // unhandled 'error' event would take the process down.
  console.error('Unexpected database pool error:', error.message);
});

/**
 * Run a query.
 * @param {string} text - SQL with $1, $2, ... placeholders
 * @param {Array} [params] - Values for the placeholders
 * @returns {Promise<import('pg').QueryResult>}
 */
function query(text, params) {
  return pool.query(text, params);
}

/**
 * Run several statements inside a single transaction.
 * @param {(client: import('pg').PoolClient) => Promise<any>} fn
 */
async function transaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Verify the database is reachable. Called on boot so a bad connection string
 * fails immediately and loudly, rather than on the first user request.
 */
async function connect() {
  const { rows } = await pool.query('SELECT 1 AS ok');
  if (rows[0].ok !== 1) {
    throw new Error('Unexpected response from database health check');
  }
  console.log('Database connected successfully');
}

module.exports = { pool, query, transaction, connect };
