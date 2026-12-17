import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { addAnswer, saveKey } from '../src/football/progress.mjs'

const roster = JSON.parse(readFileSync('src/football/clubs.json', 'utf8'))
const storage = new Map()
const browser = { getItem: (key) => storage.get(key) ?? null }
for (const country of ['england', 'scotland', 'germany', 'spain', 'italy', 'france', 'turkiye','usa','china']) {
  const ids = roster[country].clubs.map(c => c.id)
  assert.equal(new Set(ids).size, ids.length)
  const oldKey = 'football:2026-27:' + country
  const key = saveKey(country)
  assert.equal(key, oldKey)
  // Simulate the original app, a hidden division and an older roster.
  const old = [ids[0], ids.at(-1), -1]
  storage.set(oldKey, JSON.stringify(old))
  const next = addAnswer(key, ids[1], [ids[0]], browser)
  assert.deepEqual(next, [ids[1], ...old])
  storage.set(key, JSON.stringify(next))
  const updated = await import('../src/football/progress.mjs?redeployed')
  assert.deepEqual(JSON.parse(browser.getItem(updated.saveKey(country))), next)
  assert.deepEqual(updated.addAnswer(key, ids[1], [], browser), next)
  storage.set(key, '[]')
  assert.deepEqual(updated.addAnswer(key, ids[2], old, browser), [ids[2]])
}
console.log('Save compatibility passed for all nine countries')
