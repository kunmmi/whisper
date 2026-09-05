/**
 * Chat model
 * Handles all database operations related to chats
 */

const { query } = require('../config/database');

/**
 * Create a new chat
 * @param {boolean} isGroup - Whether this is a group chat
 * @param {string|null} name - Chat name (null for private chats)
 * @returns {Promise<Object>} Created chat object
 */
async function createChat(isGroup = false, name = null) {
  const { rows } = await query(
    `INSERT INTO chats (is_group, name)
     VALUES ($1, $2)
     RETURNING id, is_group, name, created_at`,
    [isGroup ? 1 : 0, name]
  );
  return rows[0];
}

/**
 * Add a member to a chat. Existing memberships are left untouched.
 * @param {number} chatId - Chat ID
 * @param {number} userId - User ID
 * @param {string} role - Member role ('admin' or 'member')
 */
async function addMember(chatId, userId, role = 'member') {
  // ON CONFLICT DO NOTHING is the Postgres equivalent of INSERT OR IGNORE
  await query(
    `INSERT INTO chat_members (chat_id, user_id, role)
     VALUES ($1, $2, $3)
     ON CONFLICT (chat_id, user_id) DO NOTHING`,
    [chatId, userId, role]
  );
}

/**
 * Find chat by ID
 * @param {number} chatId - Chat ID
 * @returns {Promise<Object|null>} Chat object or null if not found
 */
async function findChatById(chatId) {
  const { rows } = await query('SELECT * FROM chats WHERE id = $1', [chatId]);
  return rows[0] || null;
}

/**
 * Find private chat between two users
 * @param {number} userId1 - First user ID
 * @param {number} userId2 - Second user ID
 * @returns {Promise<Object|null>} Chat object or null if not found
 */
async function findPrivateChatBetweenUsers(userId1, userId2) {
  const { rows } = await query(
    `SELECT c.*
     FROM chats c
     INNER JOIN chat_members cm1 ON c.id = cm1.chat_id
     INNER JOIN chat_members cm2 ON c.id = cm2.chat_id
     WHERE c.is_group = 0
       AND cm1.user_id = $1
       AND cm2.user_id = $2
       AND cm1.user_id != cm2.user_id
     LIMIT 1`,
    [userId1, userId2]
  );
  return rows[0] || null;
}

/**
 * Get all chats for a user with metadata
 * @param {number} userId - User ID
 * @returns {Promise<Array>} Array of chat objects
 */
async function getUserChats(userId) {
  const { rows } = await query(
    `SELECT DISTINCT c.*
     FROM chats c
     INNER JOIN chat_members cm ON c.id = cm.chat_id
     WHERE cm.user_id = $1
     ORDER BY c.created_at DESC`,
    [userId]
  );
  return rows;
}

/**
 * Get chat members
 * @param {number} chatId - Chat ID
 * @returns {Promise<Array>} Array of member objects with user info
 */
async function getChatMembers(chatId) {
  const { rows } = await query(
    `SELECT cm.user_id, cm.role, u.username, u.email, u.profile_picture_url
     FROM chat_members cm
     INNER JOIN users u ON cm.user_id = u.id
     WHERE cm.chat_id = $1`,
    [chatId]
  );
  return rows;
}

/**
 * Check if user is a member of a chat
 * @param {number} chatId - Chat ID
 * @param {number} userId - User ID
 * @returns {Promise<boolean>} True if user is a member
 */
async function isUserMember(chatId, userId) {
  const { rows } = await query(
    'SELECT 1 FROM chat_members WHERE chat_id = $1 AND user_id = $2 LIMIT 1',
    [chatId, userId]
  );
  return rows.length > 0;
}

/**
 * Get other participant in private chat
 * @param {number} chatId - Chat ID
 * @param {number} currentUserId - Current user ID
 * @returns {Promise<Object|null>} Other user object or null
 */
async function getOtherParticipant(chatId, currentUserId) {
  const { rows } = await query(
    `SELECT u.id, u.username, u.email, u.profile_picture_url
     FROM chat_members cm
     INNER JOIN users u ON cm.user_id = u.id
     WHERE cm.chat_id = $1 AND cm.user_id != $2
     LIMIT 1`,
    [chatId, currentUserId]
  );
  return rows[0] || null;
}

/**
 * Get group members with roles
 * @param {number} chatId - Chat ID
 * @returns {Promise<Array>} Array of member objects
 */
function getGroupMembers(chatId) {
  return getChatMembers(chatId);
}

/**
 * Get count of admins in a group
 * @param {number} chatId - Chat ID
 * @returns {Promise<number>} Number of admins
 */
async function getAdminCount(chatId) {
  const { rows } = await query(
    `SELECT COUNT(*) AS count
     FROM chat_members
     WHERE chat_id = $1 AND role = 'admin'`,
    [chatId]
  );
  // Postgres COUNT returns bigint, which the driver hands back as a string
  return Number(rows[0].count);
}

/**
 * Check if user is an admin of a chat
 * @param {number} chatId - Chat ID
 * @param {number} userId - User ID
 * @returns {Promise<boolean>} True if user is admin
 */
async function isUserAdmin(chatId, userId) {
  const { rows } = await query(
    `SELECT 1 FROM chat_members
     WHERE chat_id = $1 AND user_id = $2 AND role = 'admin'
     LIMIT 1`,
    [chatId, userId]
  );
  return rows.length > 0;
}

/**
 * Get user's role in a chat
 * @param {number} chatId - Chat ID
 * @param {number} userId - User ID
 * @returns {Promise<string|null>} Role ('admin' or 'member') or null
 */
async function getUserRole(chatId, userId) {
  const { rows } = await query(
    `SELECT role FROM chat_members
     WHERE chat_id = $1 AND user_id = $2`,
    [chatId, userId]
  );
  return rows[0] ? rows[0].role : null;
}

/**
 * Remove a member from a chat
 * @param {number} chatId - Chat ID
 * @param {number} userId - User ID to remove
 */
async function removeMember(chatId, userId) {
  await query(
    `DELETE FROM chat_members
     WHERE chat_id = $1 AND user_id = $2`,
    [chatId, userId]
  );
}

/**
 * Update group name
 * @param {number} chatId - Chat ID
 * @param {string} name - New group name
 */
async function updateGroupName(chatId, name) {
  await query(
    `UPDATE chats
     SET name = $1
     WHERE id = $2`,
    [name, chatId]
  );
}

/**
 * Get member count for a chat
 * @param {number} chatId - Chat ID
 * @returns {Promise<number>} Number of members
 */
async function getMemberCount(chatId) {
  const { rows } = await query(
    `SELECT COUNT(*) AS count
     FROM chat_members
     WHERE chat_id = $1`,
    [chatId]
  );
  return Number(rows[0].count);
}

module.exports = {
  createChat,
  addMember,
  findChatById,
  findPrivateChatBetweenUsers,
  getUserChats,
  getChatMembers,
  isUserMember,
  getOtherParticipant,
  getGroupMembers,
  getAdminCount,
  isUserAdmin,
  getUserRole,
  removeMember,
  updateGroupName,
  getMemberCount
};
