/**
 * User model
 * Handles all database operations related to users
 */

const { query } = require('../config/database');

// Postgres unique_violation
const UNIQUE_VIOLATION = '23505';

/**
 * Create a new user
 * @param {string} username - Unique username
 * @param {string} email - Unique email
 * @param {string} passwordHash - Hashed password
 * @returns {Promise<Object>} Created user object (without password_hash)
 */
async function createUser(username, email, passwordHash) {
  try {
    const { rows } = await query(
      `INSERT INTO users (username, email, password_hash, profile_picture_url)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, email, profile_picture_url, created_at`,
      [username, email, passwordHash, null]
    );

    return rows[0];
  } catch (error) {
    if (error.code === UNIQUE_VIOLATION) {
      throw new Error('Username or email already exists');
    }
    throw error;
  }
}

/**
 * Find user by email
 * @param {string} email - User email
 * @returns {Promise<Object|null>} User object or null if not found
 */
async function findByEmail(email) {
  const { rows } = await query('SELECT * FROM users WHERE email = $1', [email]);
  return rows[0] || null;
}

/**
 * Find user by username
 * @param {string} username - Username
 * @returns {Promise<Object|null>} User object or null if not found
 */
async function findByUsername(username) {
  const { rows } = await query('SELECT * FROM users WHERE username = $1', [username]);
  return rows[0] || null;
}

/**
 * Find user by ID
 * @param {number} id - User ID
 * @returns {Promise<Object|null>} User object (without password_hash) or null
 */
async function findById(id) {
  const { rows } = await query(
    'SELECT id, username, email, profile_picture_url, created_at FROM users WHERE id = $1',
    [id]
  );
  return rows[0] || null;
}

/**
 * Find user by email or username
 * Used for login when user can login with either email or username
 * @param {string} identifier - Email or username
 * @returns {Promise<Object|null>} User object or null if not found
 */
async function findByEmailOrUsername(identifier) {
  const { rows } = await query(
    `SELECT id, username, email, password_hash, profile_picture_url, created_at
     FROM users WHERE email = $1 OR username = $1`,
    [identifier]
  );
  return rows[0] || null;
}

/**
 * Check if email exists
 * @param {string} email - Email to check
 * @returns {Promise<boolean>} True if email exists
 */
async function emailExists(email) {
  const { rows } = await query('SELECT 1 FROM users WHERE email = $1 LIMIT 1', [email]);
  return rows.length > 0;
}

/**
 * Check if username exists
 * @param {string} username - Username to check
 * @returns {Promise<boolean>} True if username exists
 */
async function usernameExists(username) {
  const { rows } = await query('SELECT 1 FROM users WHERE username = $1 LIMIT 1', [username]);
  return rows.length > 0;
}

/**
 * Search users by username (partial match)
 * Excludes the current user from results
 *
 * ILIKE, not LIKE: SQLite's LIKE is case-insensitive for ASCII, Postgres's is
 * not, so a plain port would silently stop matching "Bob" when typing "bob".
 *
 * @param {string} searchTerm - Partial username to search for
 * @param {number} currentUserId - ID of current user to exclude
 * @param {number} limit - Maximum number of results (default: 20)
 * @returns {Promise<Array>} Array of matching users
 */
async function searchUsers(searchTerm, currentUserId, limit = 20) {
  const { rows } = await query(
    `SELECT id, username, profile_picture_url
     FROM users
     WHERE username ILIKE $1
       AND id != $2
     LIMIT $3`,
    [`%${searchTerm}%`, currentUserId, limit]
  );
  return rows;
}

/**
 * Update user profile picture
 * @param {number} userId - User ID
 * @param {string} profilePictureUrl - URL to profile picture
 * @returns {Promise<Object|null>} Updated user object or null if not found
 */
async function updateProfilePicture(userId, profilePictureUrl) {
  const { rows } = await query(
    `UPDATE users
     SET profile_picture_url = $1
     WHERE id = $2
     RETURNING id, username, email, profile_picture_url, created_at`,
    [profilePictureUrl, userId]
  );
  return rows[0] || null;
}

module.exports = {
  createUser,
  findByEmail,
  findByUsername,
  findById,
  findByEmailOrUsername,
  emailExists,
  usernameExists,
  searchUsers,
  updateProfilePicture
};
