import type {Kind, Round, Strike} from './game'

type Ctx = CanvasRenderingContext2D
const tau = Math.PI * 2
const colors = {blue: '#3feaff', red: '#ff4568', gold: '#ffcc47'}
const jet = new Image()
jet.src = './interceptor.svg'
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const stars = Array.from({length: 148}, () => [Math.random(), Math.random(), Math.random()])

function circle(c: Ctx, r: number, color: string, width = 0, start = 0, end = tau) {
  c.beginPath()
  c.arc(0, 0, r, start, end)
  if (width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke()
  } else {
    c.fillStyle = color;
    c.fill()
  }
}

function glow(c: Ctx, radius: number, color: string) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, radius)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(-radius, -radius, radius * 2, radius * 2)
}

function line(c: Ctx, x: number, y: number, x2: number, y2: number, color: string, width = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke()
}

function text(c: Ctx, s: string, y: number, size: number, color: string) {
  c.textAlign = 'center'
  c.font = '900 ' + size + 'px "Exo 2 Variable",sans-serif'
  c.fillStyle = color
  c.fillText(s, 0, y)
}

function aircraft(c: Ctx, x: number, y: number, size: number, angle: number, t: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 800 * .89, size / 800)
  c.globalCompositeOperation = 'lighter'
  for (const sign of [-1, 1]) {
    c.save()
    c.translate(sign * 90, 220)
    c.rotate(-sign * .014)
    for (const [half, len, color] of [[90, 920, '#0067ff2a'], [64, 1030, '#0055ff42'], [45, 920, '#0088ff77'], [28, 780, '#039dffcc'], [19, 565, '#04caff'], [11, 430, '#bfffff'], [6, 290, '#ffffff']] as const) {
      const h = len * (1 + Math.sin(t * .04) * .055)
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, color)
      g.addColorStop(1, color.slice(0, 7) + '00')
      c.fillStyle = g
      c.beginPath()
      c.moveTo(-half, 0);
      c.lineTo(-half * .34, h);
      c.lineTo(half * .34, h);
      c.lineTo(half, 0);
      c.fill()
    }
    for (let i = 0; i < 10; i++) {
      const k = (t * .003 + i * .162) % 1, a = 50 * Math.sin(i * 7.3)
      line(c, a, k * 800, a, k * 800 + 78, '#8cfdff70', 2)
    }
    glow(c, 175, '#0580ff')
    c.restore()
  }
  c.globalCompositeOperation = 'source-over'
  if (jet.naturalWidth) c.drawImage(jet, -400, -400, 800, 800)
  c.globalCompositeOperation = 'lighter'
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(sign * 90, 224)
    glow(c, 100, '#009eff')
    c.scale(1, .24);
    glow(c, 85, '#91ffff')
    c.restore()
    c.save();
    c.translate(sign * 352, 152);
    glow(c, 28, '#37eaff');
    c.restore()
  }
  c.restore()
}

// Every core uses the same silhouette in the tutorial, demo and arena.
function target(c: Ctx, kind: Kind, r: number, p: number, t: number) {
  const col = colors[kind]
  c.save()
  c.scale(r / 100, r / 100)
  glow(c, 155, col + '65')
  circle(c, 99, '#03132ee6')
  circle(c, 99, col + '90', 2)
  circle(c, 90, col + '40', 7)
  circle(c, 90, col, 7, -Math.PI / 2, tau * p - Math.PI / 2)
  c.save();
  c.rotate(t * .001)
  for (let j = 0; j < 4; j++) {
    circle(c, 70, col + '8c', 2, .15, 1.41)
    c.fillStyle = col;
    c.fillRect(68, -3, 11, 6)
    c.rotate(tau / 4)
  }
  c.restore()
  glow(c, 79, col + 'ac')
  c.shadowColor = col;
  c.shadowBlur = r * .18
  c.fillStyle = '#ffffff'
  if (kind === 'blue') {
    c.rotate(Math.PI / 4)
    c.fillStyle = col;
    c.fillRect(-32, -32, 64, 64)
    c.fillStyle = '#0b5994';
    c.fillRect(-24, -24, 48, 48)
    c.fillStyle = '#f1ffff';
    c.fillRect(-16, -16, 32, 32)
  } else if (kind === 'gold') {
    for (const scale of [1, .6]) {
      c.fillStyle = scale === 1 ? col : '#fff'
      c.beginPath()
      for (let i = 0; i < 8; i++) {
        const rad = (i % 2 ? 22 : 57) * scale
        c.lineTo(Math.cos(i * tau / 8) * rad, Math.sin(i * tau / 8) * rad)
      }
      c.fill()
    }
  } else {
    c.rotate(Math.PI / 4)
    c.fillStyle = col;
    c.fillRect(-46, -10, 92, 20);
    c.fillRect(-10, -46, 20, 92)
    c.fillStyle = 'white';
    c.fillRect(-41, -4, 82, 8);
    c.fillRect(-4, -41, 8, 82)
  }
  c.restore()
}

function scope(c: Ctx, r: number, t: number) {
  c.save()
  c.rotate(t * .00009)
  circle(c, r, '#72ddff55', 1.4)
  circle(c, r * .81, '#88ecff45', 1)
  for (let j = 0; j < 120; j++) {
    c.rotate(tau / 120)
    line(c, r * .965, 0, r * (j % 5 ? .986 : 1.018), 0, j % 5 ? '#82dfff77' : '#c4faffbb', j % 5 ? 1 : 2)
    if (j % 30 === 0) {
      circle(c, r * 1.035, '#62e5ffb8', 3, 0, .34)
      circle(c, r * 1.035, '#62e5ffb8', 3, .36, .41)
    }
  }
  c.restore()
}

export function layout(w: number, h: number) {
  const narrow = w / h < 1.05
  const gap = Math.min(w * (narrow ? .324 : .274), h * .54)
  const r = Math.min(gap * .395, h * .119)
  return {narrow, gap, r, y: h * (narrow ? .475 : .485)}
}

type Burst = Strike & { time: number }

export class Scene {
  c: Ctx
  w = 0
  h = 0
  bursts: Burst[] = []
  freeze = 0
  tilt = 0

  constructor(canvas: HTMLCanvasElement) {
    this.c = canvas.getContext('2d')!
    this.resize()
  }

  resize() {
    const c = this.c
    this.w = c.canvas.clientWidth;
    this.h = c.canvas.clientHeight
    const dpr = Math.min(devicePixelRatio, 2, 2400 / this.w)
    c.canvas.width = Math.round(this.w * dpr)
    c.canvas.height = Math.round(this.h * dpr)
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  impact(s: Strike, now: number) {
    this.bursts = this.bursts.filter(b => b.lane !== s.lane)
    this.bursts.push({...s, time: now})
    if (s.value > 0) {
      this.freeze = now + (s.kind === 'gold' ? 55 : 32)
      this.tilt = (s.lane - 1) * .42
    }
  }

  paint(now: number, mode: string, g: Round) {
    const {w, h, c} = this
    const {narrow, gap, y, r} = layout(w, h)
    const active = mode === 'play', boost = active && g.boosted
    const t = reduced ? 0 : active ? Math.max(this.freeze, now) : now
    c.clearRect(0, 0, w, h)
    c.save()
    this.bursts = this.bursts.filter(b => now - b.time < 550)
    const last = this.bursts.at(-1)
    const shake = active && last && !reduced ? Math.max(0, 1 - (now - last.time) / 118) * (last.kind === 'gold' ? 6 : 3) : 0
    if (shake) c.translate(shake * Math.sin(now), shake * Math.cos(now * 7))
    const cx = w * (narrow ? .5 : .718), cy = h * (narrow ? .303 : .48)
    for (const [a, b, k] of stars) {
      const q = (b + t * .00009 * (.25 + k) * (boost ? 4 : 1)) % 1
      const px = active ? w * a : ((a - q * .54 + 1) % 1) * w
      const py = q * h
      c.fillStyle = k > .8 ? '#62fbff' : '#c5efff'
      c.globalAlpha = .16 + k * .59
      if (k > (narrow ? .946 : .88)) line(c, px, py, px + (active ? 0 : h * .04), py - h * .04 * (boost ? 3 : 1), '#66d6ff88', 1.4)
      else c.fillRect(px, py, 1 + k * 1.5, 1 + k * 1.5)
    }
    c.globalAlpha = 1
    if (mode === 'home') {
      const radius = Math.min(h * (narrow ? .172 : .335), w * (narrow ? .34 : .205))
      c.save();
      c.translate(cx, cy)
      scope(c, radius, t)
      aircraft(c, Math.sin(t * .001) * 5, Math.sin(t * .0018) * radius * .03, radius * 2.01, .76 + .03 * Math.sin(t * .001), t)
      const kinds: Kind[] = ['blue', 'gold', 'red']
      for (let i = 0; i < 3; i++) {
        const a = [-2.43, -.13, 1.405][i] + Math.sin(t * .0006 + i) * .063
        c.save();
        c.translate(radius * Math.cos(a) * 1.02, radius * Math.sin(a) * 1.02)
        const p = reduced ? .2 : (i * .52 + t / 3550) % 1
        const size = radius * (i === 0 ? .177 : .149)
        if (p < .82 || i === 2) target(c, kinds[i], size, 1 - p * .64, t)
        else {
          const f = (p - .82) / .18
          c.globalAlpha = 1 - f
          circle(c, size * (1 + f), colors[kinds[i]], 2)
          text(c, i ? '+450' : '+150', -size * f, Math.max(14, size * .85), '#ffffff')
        }
        c.restore()
      }
      c.restore()
    }
    if (active) {
      const unit = Math.min(w / 800, h / 650)
      const jy = h * (narrow ? .731 : .789)
      if (now > this.freeze) this.tilt *= .9
      if (boost && !narrow) {
        for (const sign of [-1, 1]) {
          c.save();
          c.translate(w / 2 + sign * w * .46, h * .49)
          for (let j = -2; j <= 2; j++) {
            c.globalAlpha = .42 + .38 * Math.sin(j + t * .01)
            line(c, -sign * r * .14, j * r * .41, 0, (j * .41 + .14) * r, '#67ffe2', r * .045)
            line(c, -sign * r * .14, j * r * .41, 0, (j * .41 - .14) * r, '#67ffe2', r * .045)
          }
          c.restore()
        }
      }
      for (let i = 0; i < 3; i++) {
        c.save();
        c.translate(w / 2 + gap * (i - 1), y)
        const core = g.lanes[i]
        circle(c, r, '#07172bb3')
        c.setLineDash([4, 7]);
        circle(c, r * .84, '#a0d8ff55', 2);
        c.setLineDash([])
        circle(c, r, '#8beaff88', 1.5)
        line(c, -9, 0, 9, 0, '#99dfff99', 2);
        line(c, 0, -9, 0, 9, '#99dfff99', 2)
        if (core) target(c, core.kind, r * (.93 + .07 * Math.min(1, (g.elapsed - core.born) / 66)), core.left / core.life, t)
        const key = ['A', 'SPACE', 'D'][i], fs = Math.max(13, 18 * unit)
        const kw = fs * (i === 1 ? 4.8 : 2.35)
        c.beginPath();
        c.roundRect(-kw / 2, r + fs * .94, kw, fs * 1.64, 5)
        c.fillStyle = '#071327dd';
        c.fill()
        c.strokeStyle = '#c5f5ff99';
        c.lineWidth = 1.3;
        c.stroke()
        text(c, key, r + fs * 2.1, fs, '#e4f9ff')
        c.restore()
      }
      for (const b of this.bursts) {
        const age = now - b.time
        const hold = b.value > 0 ? (b.kind === 'gold' ? 55 : 32) : 0
        const f = Math.max(0, (age - hold) / (550 - hold))
        const x = w / 2 + (b.lane - 1) * gap
        const col = b.value > 0 ? colors[b.kind!] : '#ff5473'
        if (age < 115 && b.value > 0) {
          c.save();
          c.globalAlpha = 1 - age / 115
          line(c, w / 2, jy, x, y, col, 12 * unit)
          line(c, w / 2, jy, x, y, 'white', 4 * unit)
          c.restore()
        }
        c.save();
        c.translate(x, y)
        c.globalAlpha = Math.max(0, 1 - f)
        if (!reduced) {
          c.save()
          circle(c, r * (.34 + Math.sqrt(f) * 1.06), col, 4 * (1 - f) + .1)
          for (let i = 1; i <= 25; i++) {
            c.rotate(2.4)
            const d = (.26 + Math.sqrt(f) * (.68 + (i * 13 % 17) / 16)) * r
            line(c, d, 0, d + (.17 * (1 - f)) * r, 0, i % 3 ? col : '#fff', 3)
          }
          c.restore()
        }
        c.shadowBlur = 6;
        c.shadowColor = '#000916'
        const sz = Math.min(r * .40, Math.max(16, 26 * unit))
        const ty = -Math.min(r * (1.28 + .55 * f), y - h * .205 - 2 * sz)
        c.transform(1, 0, -.1, 1, ty * .1, 0)
        text(c, b.grade, ty, sz, col)
        if (b.value) text(c, (b.value > 0 ? '+' : '') + b.value, ty - sz * 1.08, sz, 'white')
        c.restore()
      }
      aircraft(c, w / 2, jy, Math.min(h * .196, w * .29), reduced ? 0 : this.tilt, t)
    }
    c.restore()
  }
}

