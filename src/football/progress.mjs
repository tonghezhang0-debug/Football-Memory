// The original release used its season in the key. Keep this exact prefix
// permanently so old clients, new builds and rollbacks share the same save.
/** @param {string} country */
export const saveKey = (country) => 'football:2026-27:' + country

/**
 * Only add the new answer. The rendered list can be stale or exclude clubs
 * from hidden divisions and previous rosters. Reset bypasses this function.
 * @param {string} key
 * @param {number} id
 * @param {number[]} current
 * @param {Pick<Storage, 'getItem'>} [storage]
 */
export function addAnswer(key, id, current, storage) {
  let previous = current
  try {
    const stored = JSON.parse(
      (storage ?? window.localStorage).getItem(key) ?? 'null',
    )
    if (Array.isArray(stored)) previous = stored
  } catch {
    // Fall back to the last loaded save if storage cannot be read.
  }
  return Array.from(new Set([id, ...previous]))
}
