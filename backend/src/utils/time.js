/**
 * Timestamp helpers
 *
 * SQLite's CURRENT_TIMESTAMP stores UTC in the naive format
 * "YYYY-MM-DD HH:MM:SS" — with no timezone marker. Handed to the browser as-is,
 * `new Date(...)` parses it as *local* time, so every timestamp is wrong by the
 * viewer's UTC offset (a message sent a minute ago reads as "1h ago" in WAT).
 *
 * Normalise to ISO-8601 with an explicit Z before it leaves the API.
 */

// "YYYY-MM-DD HH:MM:SS" with an optional fractional part
const SQLITE_UTC = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2})(\.\d+)?$/;

/**
 * Convert a SQLite UTC timestamp to ISO-8601. Idempotent: values that are
 * already ISO-8601 (or null/undefined) are passed through untouched.
 * @param {string|Date|null|undefined} value
 * @returns {string|null|undefined}
 */
function toISO(value) {
  if (value === null || value === undefined) {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  const str = String(value);
  const match = SQLITE_UTC.exec(str);

  if (!match) {
    return str;
  }

  const [, date, time, fraction] = match;
  return `${date}T${time}${fraction || ''}Z`;
}

module.exports = { toISO };
