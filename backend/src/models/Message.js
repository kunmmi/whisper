/**
 * Message model
 * Handles all database operations related to messages
 */

const { query } = require('../config/database');
const { toISO } = require('../utils/time');

/**
 * Create a new message
 * @param {number} chatId - Chat ID
 * @param {number} senderId - Sender user ID
 * @param {string} content - Message content
 * @param {number|null} replyToMessageId - ID of message being replied to (optional)
 * @param {string|null} mediaUrl - URL of media (optional)
 * @param {string|null} mediaType - Type of media: 'image', 'video', 'file', 'audio'
 * @returns {Promise<Object>} Created message object
 */
async function createMessage(chatId, senderId, content, replyToMessageId = null, mediaUrl = null, mediaType = null) {
  const { rows } = await query(
    `INSERT INTO messages (chat_id, sender_id, content, reply_to_message_id, media_url, media_type)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, chat_id, sender_id, content, reply_to_message_id, media_url, media_type, timestamp`,
    [chatId, senderId, content, replyToMessageId, mediaUrl, mediaType]
  );

  const msg = rows[0];
  // The database is the source of truth for the timestamp, rather than a
  // second clock reading taken here.
  return { ...msg, timestamp: toISO(msg.timestamp) };
}

/**
 * Get a message by ID
 * @param {number} messageId - Message ID
 * @returns {Promise<Object|null>} Message object or null if not found
 */
async function findMessageById(messageId) {
  const { rows } = await query(
    `SELECT
       m.id, m.chat_id, m.sender_id, m.content, m.reply_to_message_id,
       m.media_url, m.media_type, m.timestamp,
       u.username AS sender_username,
       u.profile_picture_url AS sender_profile_picture_url
     FROM messages m
     INNER JOIN users u ON m.sender_id = u.id
     WHERE m.id = $1`,
    [messageId]
  );

  const msg = rows[0];
  if (!msg) {
    return null;
  }

  const messageObj = {
    id: msg.id,
    chatId: msg.chat_id,
    sender: {
      id: msg.sender_id,
      username: msg.sender_username,
      profile_picture_url: msg.sender_profile_picture_url
    },
    content: msg.content,
    reply_to_message_id: msg.reply_to_message_id,
    timestamp: toISO(msg.timestamp)
  };

  if (msg.media_url && msg.media_type) {
    messageObj.media = {
      url: msg.media_url,
      type: msg.media_type
    };
  }

  return messageObj;
}

/**
 * Get messages for a chat with pagination
 * @param {number} chatId - Chat ID
 * @param {number} limit - Maximum number of messages
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of message objects, oldest first
 */
async function getMessagesByChatId(chatId, limit = 50, offset = 0) {
  const { rows } = await query(
    `SELECT
       m.id, m.chat_id, m.sender_id, m.content, m.reply_to_message_id,
       m.media_url, m.media_type, m.timestamp,
       u.username AS sender_username,
       u.profile_picture_url AS sender_profile_picture_url,
       reply_msg.id AS reply_message_id,
       reply_msg.content AS reply_message_content,
       reply_msg.sender_id AS reply_message_sender_id,
       reply_user.username AS reply_message_sender_username,
       reply_user.profile_picture_url AS reply_message_sender_profile_picture_url
     FROM messages m
     INNER JOIN users u ON m.sender_id = u.id
     LEFT JOIN messages reply_msg ON m.reply_to_message_id = reply_msg.id
     LEFT JOIN users reply_user ON reply_msg.sender_id = reply_user.id
     WHERE m.chat_id = $1
     ORDER BY m.timestamp DESC
     LIMIT $2 OFFSET $3`,
    [chatId, limit, offset]
  );

  return rows.map((msg) => {
    const messageObj = {
      id: msg.id,
      chatId: msg.chat_id,
      sender: {
        id: msg.sender_id,
        username: msg.sender_username,
        profile_picture_url: msg.sender_profile_picture_url
      },
      content: msg.content,
      timestamp: toISO(msg.timestamp)
    };

    if (msg.media_url && msg.media_type) {
      messageObj.media = {
        url: msg.media_url,
        type: msg.media_type
      };
    }

    if (msg.reply_to_message_id && msg.reply_message_id && msg.reply_message_content && msg.reply_message_sender_username) {
      messageObj.reply_to = {
        id: msg.reply_message_id,
        content: msg.reply_message_content,
        sender: {
          id: msg.reply_message_sender_id,
          username: msg.reply_message_sender_username,
          profile_picture_url: msg.reply_message_sender_profile_picture_url || null
        }
      };
    }

    return messageObj;
  }).reverse(); // Reverse to show oldest first
}

/**
 * Get the last message in a chat
 * @param {number} chatId - Chat ID
 * @returns {Promise<Object|null>} Last message object or null if no messages
 */
async function getLastMessage(chatId) {
  const { rows } = await query(
    `SELECT m.*, u.username AS sender_username
     FROM messages m
     INNER JOIN users u ON m.sender_id = u.id
     WHERE m.chat_id = $1
     ORDER BY m.timestamp DESC
     LIMIT 1`,
    [chatId]
  );

  const msg = rows[0];
  if (!msg) {
    return null;
  }

  return {
    id: msg.id,
    content: msg.content,
    timestamp: toISO(msg.timestamp),
    sender_username: msg.sender_username
  };
}

/**
 * Get unread message count for a user in a chat
 * @param {number} chatId - Chat ID
 * @param {number} userId - User ID
 * @returns {Promise<number>} Number of unread messages
 */
async function getUnreadCount(chatId, userId) {
  const { rows: statusRows } = await query(
    `SELECT last_read_message_id
     FROM chat_read_status
     WHERE chat_id = $1 AND user_id = $2`,
    [chatId, userId]
  );

  const readStatus = statusRows[0];

  // No read status yet: everything not sent by this user is unread
  if (!readStatus || !readStatus.last_read_message_id) {
    const { rows } = await query(
      `SELECT COUNT(*) AS count
       FROM messages
       WHERE chat_id = $1 AND sender_id != $2`,
      [chatId, userId]
    );
    return Number(rows[0].count);
  }

  const { rows } = await query(
    `SELECT COUNT(*) AS count
     FROM messages
     WHERE chat_id = $1
       AND id > $2
       AND sender_id != $3`,
    [chatId, readStatus.last_read_message_id, userId]
  );
  return Number(rows[0].count);
}

/**
 * Mark messages as read for a user in a chat
 * @param {number} chatId - Chat ID
 * @param {number} userId - User ID
 * @returns {Promise<Object>} Updated read status
 */
async function markAsRead(chatId, userId) {
  const { rows: latestRows } = await query(
    `SELECT MAX(id) AS id FROM messages WHERE chat_id = $1`,
    [chatId]
  );

  const latestId = latestRows[0] ? latestRows[0].id : null;

  if (!latestId) {
    return { chatId, userId, last_read_message_id: null };
  }

  // Single upsert, replacing the previous update-then-insert-if-nothing-changed
  const { rows } = await query(
    `INSERT INTO chat_read_status (chat_id, user_id, last_read_message_id, last_read_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (chat_id, user_id)
     DO UPDATE SET last_read_message_id = EXCLUDED.last_read_message_id,
                   last_read_at = EXCLUDED.last_read_at
     RETURNING last_read_message_id, last_read_at`,
    [chatId, userId, latestId]
  );

  return {
    chatId,
    userId,
    last_read_message_id: rows[0].last_read_message_id,
    last_read_at: toISO(rows[0].last_read_at)
  };
}

module.exports = {
  createMessage,
  findMessageById,
  getMessagesByChatId,
  getLastMessage,
  getUnreadCount,
  markAsRead
};
