import test from 'node:test'
import assert from 'node:assert/strict'
import { arrange, create, fit, level, read, sample, stats, upgrades } from '../src/model.ts'
test('the starter is reproducible and eight independent units survive a round trip', () => {
  const list = sample()
  assert.deepEqual(read(JSON.parse(JSON.stringify({ version: 1, rigs: list }))).rigs, list)
  const sum = list.reduce((n, r) => n + stats(r).xp, 0)
  assert.equal(sum, 4548)
  assert.equal(level(sum).name, 'Commander')
  assert.equal(level(0).progress, 0)
  assert.equal(level(64000).progress, 1)
})
test('unrated PCs are not available seats and have no score', () => {
  const r = create('mini', 'no-parts')
  assert.equal(stats(r).xp, 0)
  assert.equal(arrange([r], [{ role: 0, kind: 'Any' }]).ids[0], null)
})
test('a later restricted player can displace an earlier flexible seat', () => {
  const list = [create('lite', 'a'), create('series', 'b')]
  const plan = arrange(list, [
    { role: 1, kind: 'Any' },
    { role: 2, kind: 'Handheld' },
  ])
  assert.deepEqual(plan.ids, ['b', 'a'])
})
test('duplicate models are distinct, no device may be used twice', () => {
  const list = [create('lite', 'a'), create('lite', 'b')]
  const plan = arrange(
    list,
    Array.from({ length: 8 }, () => ({ role: 1, kind: 'Handheld' })),
  )
  assert.deepEqual(plan.ids.filter(Boolean).sort(), ['a', 'b'])
  assert.equal(plan.score, 2 * fit(list[0], 1))
})
test('matching agrees with exhaustive permutations', () => {
  const list = sample()
  for (let n = 0; n < 16; n++) {
    const seats = [n % 4, Math.floor(n / 4), 2].map((role) => ({ role, kind: 'Any' }))
    let best = 0
    for (const a of list)
      for (const b of list)
        for (const c of list) {
          if (new Set([a, b, c]).size === 3)
            best = Math.max(
              best,
              [a, b, c].reduce((acc, r, i) => acc + fit(r, seats[i].role), 0),
            )
        }
    assert.equal(arrange(list, seats).score, best)
  }
})
test('every more expensive upgrade on the frontier improves the score', () => {
  const input = sample()[6],
    before = structuredClone(input)
  const { best, checked } = upgrades(input, 130)
  assert.ok(checked > 50 && best.length > 1)
  assert.deepEqual(input, before)
  for (const [i, x] of best.entries()) {
    assert(x.cost <= 130)
    if (i) assert(x.cost < best[i - 1].cost && x.value < best[i - 1].value)
    assert.equal(stats(x.rig).xp, stats(input).xp + x.value)
  }
  assert.deepEqual(upgrades(input, 0).best, [])
})
test('backups reject unexpected model types, unsafe IDs, duplicates and invalid limits', () => {
  const h = create('deck', 'd')
  for (const rigs of [
    [h, h],
    [{ ...h, id: '"' }],
    [{ ...h, tint: 'url(x)' }],
    [{ ...h, model: 'other' }],
    [{ ...h, ram: -1 }],
    Array(65).fill(h),
  ])
    assert.throws(() => read({ version: 1, rigs }))
  assert.throws(() => read({ version: 2, rigs: [h] }))
})
