import type {Strike} from './game'

export class Synth {
  private ctx?: AudioContext
  muted = false

  unlock() {
    if (this.muted || !window.AudioContext) return
    try {
      this.ctx ??= new AudioContext({latencyHint: 'interactive'})
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {
      })
    } catch { /* Sound is optional on locked-down kiosks. */
    }
  }

  private tone(from: number, to: number, duration: number, volume: number, delay = 0, type: OscillatorType = 'sine') {
    const c = this.ctx
    if (!c || this.muted) return
    const t = c.currentTime + delay
    const osc = c.createOscillator(), gain = c.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(from, t).exponentialRampToValueAtTime(to, t + duration)
    gain.gain.setValueAtTime(.0001, t).exponentialRampToValueAtTime(volume, t + .005)
      .exponentialRampToValueAtTime(.0001, t + duration)
    osc.connect(gain).connect(c.destination)
    osc.start(t)
    osc.stop(t + duration + .01)
  }

  chord(end = false) {
    const notes = end ? [440, 554, 659, 880, 1108] : [330, 494, 660]
    notes.forEach((f, i) => this.tone(f, f * 1.005, .45, .12, i * (end ? .105 : .065), 'triangle'))
  }

  tick() {
    this.tone(860, 680, .09, .075)
  }

  strike(s: Strike, combo: number) {
    if (s.value <= 0) {
      this.tone(164, 38, .24, .11, 0, 'triangle')
      this.tone(120, 42, .12, .033, 0, 'sawtooth')
      return
    }
    const freq = [523, 587, 659, 784, 880, 1046][Math.min(5, Math.floor(combo / 3))]
    this.tone(248, 46, .145, .23)
    this.tone(freq * 1.6, freq, .095, .08, 0, 'triangle')
    if (s.grade === 'PERFECT') this.tone(freq * 1.5, freq * 1.5, .23, .055, .038)
    if (s.kind === 'gold') this.tone(freq * 2, freq * 2, .34, .07, .082)
    if (s.boost) {
      this.tone(90, 1280, .7, .16, 0, 'triangle')
      this.chord()
    }
  }
}
