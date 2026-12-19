import test from 'node:test'
import assert from 'node:assert/strict'
import {BOOST, DURATION, Round, cleanTag, leaderboard, rank, type Kind} from '../src/game.ts'

function place(g: Round, kind: Kind, lane = 1) {
  g.lanes[lane] = {kind, born: g.elapsed, left: 700, life: 700}
}

test('first core is always in the middle and the perfect window includes 325 ms', () => {
  for (const ms of [0, 325, 326]) {
    const g = new Round()
    g.advance(ms)
    const hit = g.hit(1)!
    assert.equal(hit.grade, ms <= 325 ? 'PERFECT' : 'GREAT')
    assert.equal(hit.value, ms <= 325 ? 150 : 100)
    assert.equal(g.reaction, ms)
  }
})

test('gold triples score and expires sooner than blue', () => {
  const g = new Round(() => .6)
  g.hit(1)
  for (let ms = 10; ms < 2500; ms += 10) {
    g.advance(ms)
    for (const [i, c] of g.lanes.entries()) if (c) {
      if (c.kind === 'gold') {
        assert.ok(c.life < 860)
        assert.equal(g.hit(i)?.value, 450)
        return
      }
      g.hit(i)
    }
  }
  assert.fail('no bonus in the opening sequence')
})

test('misses and traps reset streak, accuracy includes expired targets and empty strikes', () => {
  const g = new Round()
  g.advance(200);
  g.hit(1)
  place(g, 'red');
  assert.equal(g.hit(1)?.value, -150)
  assert.equal(g.combo, 0)
  assert.equal(g.score, 0)
  assert.equal(g.best, 1)
  place(g, 'blue');
  g.advance(900)
  assert.equal(g.hit(1)?.grade, 'MISS')
  assert.equal(g.misses, 3)
  assert.equal(g.accuracy, 25)
  assert.equal(g.reaction, 200)
})

test('ignoring a red target preserves combo', () => {
  const g = new Round()
  g.hit(1)
  place(g, 'red');
  g.advance(710)
  assert.equal(g.misses, 0)
  assert.equal(g.combo, 1)
})

test('combo cap, overclock double score, real-time expiry and slowed rings', () => {
  const g = new Round()
  for (let i = 1; i <= 15; i++) {
    place(g, 'blue')
    const s = g.hit(1)!
    assert.equal(s.boost, i === 7)
    assert.equal(s.value, 150 * Math.min(4, 1 + Math.floor(i / 5)) * (i > 7 ? 2 : 1))
  }
  assert.equal(g.multiplier, 8)
  place(g, 'blue');
  g.advance(500)
  assert.equal(g.lanes[1]?.left, 375)
  assert.equal(g.hit(1)?.grade, 'PERFECT')
  assert.equal(g.reaction, 31)
  g.advance(BOOST)
  assert.equal(g.boosted, false)
})

test('frame stalls and nonmonotonic timestamps do not add time or change spawns', () => {
  const a = new Round(() => .72), b = new Round(() => .72)
  a.advance(5000);
  a.advance(1000)
  assert.equal(a.elapsed, 5000)
  for (let i = 0; i <= DURATION; i += 7) b.advance(i)
  a.advance(DURATION * 2)
  assert.equal(a.misses, b.misses)
  assert.equal(a.finished, true)
  assert.equal(a.elapsed, 35000)
  assert.equal(a.hit(1), undefined)
  assert.equal(a.reaction, 0)
  assert.equal(a.accuracy, 0)
})

test('rank thresholds are inclusive', () => {
  assert.deepEqual([0, 2999, 3000, 9000, 18000, 32000].map(rank), ['Stratus', 'Stratus', 'Storm', 'Cyclone', 'Apex', 'Sovereign'])
})

test('tags, corrupt storage, ties and top ten', () => {
  assert.equal(cleanTag('c-9x!y'), 'C9X')
  assert.deepEqual(leaderboard({}), [])
  const entry = {tag: 'JET', score: 800}
  const rows = leaderboard([...Array.from({length: 12}, (_, i) => ({tag: 'AIR', score: 100 * i})),
    {tag: 'abc', score: 5e4}, {tag: 'BAD', score: Infinity}, null], entry)
  assert.equal(rows.length, 10)
  assert.equal(rows[0].score, 1100)
  assert.equal(rows[4], entry)
  assert.equal(rows[9].score, 300)
})

