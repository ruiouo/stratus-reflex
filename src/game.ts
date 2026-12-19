export const DURATION = 35000
export const BOOST = 4400
export type Kind = 'blue' | 'gold' | 'red'

export interface Core {
  kind: Kind
  born: number
  life: number
  left: number
}

export type Strike = {
  lane: number
  grade: 'PERFECT' | 'GREAT' | 'MISS' | 'OVERLOAD'
  value: number
  kind?: Kind
  boost: boolean
}

export class Round {
  elapsed = 0
  score = 0
  combo = 0
  best = 0
  hits = 0
  misses = 0
  totalReaction = 0
  charge = 0
  boostUntil = 0
  lanes: (Core | null)[] = [null, null, null]
  private next = 0
  private last = -1
  private count = 0
  private random: () => number

  constructor(random = Math.random) {
    this.random = random
    this.spawn()
  }

  get finished() {
    return this.elapsed >= DURATION
  }

  get boosted() {
    return this.elapsed < this.boostUntil
  }

  get multiplier() {
    return Math.min(4, 1 + Math.floor(this.combo / 5)) * (this.boosted ? 2 : 1)
  }

  get accuracy() {
    return Math.round(100 * this.hits / Math.max(1, this.hits + this.misses))
  }

  get reaction() {
    return Math.round(this.totalReaction / Math.max(1, this.hits))
  }

  private spawn() {
    const free = [0, 1, 2].filter(i => !this.lanes[i] && i !== this.last)
    if (!free.length) {
      this.next = this.elapsed + 60;
      return
    }
    const lane = this.count === 0 ? 1 : free[Math.floor(this.random() * free.length)]
    const roll = this.random()
    const kind = this.count < 3 ? 'blue' : this.count % 5 === 3 ? 'gold' :
      roll < .32 && !this.lanes.some(c => c?.kind === 'red') && this.count % 5 !== 4 ? 'red' : 'blue'
    const p = this.elapsed / DURATION
    const life = this.count === 0 ? 1800 : (kind === 'gold' ? 860 : 1330) - 310 * p
    this.lanes[lane] = {kind, life, left: life, born: this.elapsed}
    this.last = lane
    this.next = this.elapsed + (this.count === 0 ? 1040 : 670 - p * 298)
    this.count++
  }

  private fail(lane: number, trap = false): Strike {
    this.combo = 0
    this.charge = Math.max(0, this.charge - (trap ? 35 : 15))
    this.misses++
    const value = trap ? -Math.min(this.score, 300) : 0
    this.score += value
    return {lane, grade: trap ? 'OVERLOAD' : 'MISS', value, boost: false}
  }

  // Integrate up to each spawn/boost boundary. A stalled frame cannot extend the round.
  advance(to: number) {
    const events: Strike[] = []
    const end = Math.min(to, DURATION)
    while (this.elapsed < end) {
      const until = Math.min(end, this.next, this.boosted ? this.boostUntil : Infinity)
      const delta = (until - this.elapsed) * (this.boosted ? .65 : 1)
      this.elapsed = until
      this.lanes.forEach((c, i) => {
        if (c && (c.left -= delta) <= 0) {
          this.lanes[i] = null
          if (c.kind !== 'red') events.push(this.fail(i))
        }
      })
      if (this.elapsed >= this.next && this.elapsed < DURATION - 400) this.spawn()
      else if (this.elapsed >= this.next) this.next = Infinity
    }
    return events
  }

  hit(lane: number): Strike | undefined {
    if (this.finished || ![0, 1, 2].includes(lane)) return
    const core = this.lanes[lane]
    this.lanes[lane] = null
    if (!core || core.kind === 'red') return this.fail(lane, !!core)
    const reaction = this.elapsed - core.born
    this.totalReaction += reaction
    const perfect = core.life - core.left <= 325
    this.hits++
    this.best = Math.max(this.best, ++this.combo)
    const value = (perfect ? 150 : 100) * (core.kind === 'gold' ? 3 : 1) * this.multiplier
    this.score += value
    if (!this.boosted) this.charge += core.kind === 'gold' ? 30 : perfect ? 16 : 11
    const boost = this.charge >= 100
    if (boost) {
      this.charge = 0;
      this.boostUntil = this.elapsed + BOOST
    }
    return {lane, grade: perfect ? 'PERFECT' : 'GREAT', value, kind: core.kind, boost}
  }
}

export function rank(score: number) {
  return ['Stratus', 'Storm', 'Cyclone', 'Apex', 'Sovereign'][[3000, 9000, 18000, 32000].filter(n => score >= n).length]
}

export type Entry = { tag: string; score: number }

export function cleanTag(s: string) {
  return s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3)
}

export function leaderboard(data: unknown, entry?: Entry): Entry[] {
  const rows = Array.isArray(data) ? [...data] : []
  if (entry) rows.push(entry)
  return rows.filter(r => r && typeof r.tag === 'string' && /^[A-Z0-9]{3}$/.test(r.tag)
    && Number.isSafeInteger(r.score) && r.score >= 0 && r.score < 1000000)
    .sort((a, b) => b.score - a.score).slice(0, 10)
}

