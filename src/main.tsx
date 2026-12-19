import {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource/orbitron/latin-900.css'

import './style.css'
import {BOOST, DURATION, Round, cleanTag, leaderboard, rank, type Entry} from './game'
import {Scene, layout} from './scene'
import {Synth} from './audio'

const icons = {
  trophy: 'M8 17h8M12 14v6M7 21h10M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2c0 5 2 7 6 7M18 5h4c0 5-2 7-6 7',
  sound: 'M3 9h4l5-5v16l-5-5H3ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  shrink: 'M9 4v5H4m11-5v5h5m-5 11v-5h5M4 15h5v5',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.6 2.55q-1.6.9-1.6 2.45M12 17v.1',
  close: 'M5 5l14 14M19 5 5 19',
  clock: 'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 1h4m-2 8v5l3 1',
  bolt: 'M14 2 4 14h7l-1 8 10-13h-7z',
  play: 'M6 3v18l14-9z',
  back: 'M4 12h16M11 5l-7 7 7 7',
  replay: 'M4 11a8 8 0 1 1 2 7M4 5v6h6',
  check: 'M3 13l6 6L21 5',
}

function Icon({name}: { name: keyof typeof icons }) {
  return <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"
              fill={name === 'play' || name === 'bolt' ? 'currentColor' : 'none'} strokeLinecap="round"
              strokeLinejoin="round" aria-hidden>
    <path d={icons[name]}/>
  </svg>
}

function Legend() {
  return <div className="legend">{['Hit', '3× Bonus', 'Avoid'].map((s, i) => <span key={s}>
    <svg viewBox="0 0 40 40" aria-hidden>
      <circle cx="20" cy="20" r="18" fill="#041125" stroke="currentColor" strokeWidth="2"/>
      <path fill="currentColor" fillRule="evenodd"
            d={['M20 7 33 20 20 33 7 20ZM20 12 12 20 20 28 28 20ZM20 15 25 20 20 25 15 20Z', 'M20 5 24 16 35 20 24 24 20 35 16 24 5 20 16 16Z', 'M10 14l4-4 6 6 6-6 4 4-6 6 6 6-4 4-6-6-6 6-4-4 6-6Z'][i]}/>
    </svg>
    {s}</span>)}</div>
}

const storeKey = 'stratus.scores.v1'

function getRows(): Entry[] {
  try {
    return leaderboard(JSON.parse(localStorage.getItem(storeKey) || '[]'))
  } catch {
    return []
  }
}

const num = (v: number) => v.toLocaleString('en-US', {minimumIntegerDigits: 5})

function Board({rows, highlight}: { rows: Entry[], highlight?: Entry }) {
  return <section className="board">
    <h2><Icon name="trophy"/> Leaderboard</h2>
    <div className="row labels"><span>Rank</span><span>Tag</span><span>Score</span></div>
    {rows.length === 0 && <p>No scores yet. Set the first record!</p>}
    {rows.map((e, i) => <div className={'row ' + (highlight === e ? 'current' : '')} key={i}>
      <span>#{i + 1}</span><b>{e.tag}</b><strong>{num(e.score)}</strong></div>)}
  </section>
}

function Badge({tier}: { tier: string }) {
  return <div className={'badge ' + tier}>
    <svg viewBox="0 0 142 84" fill="currentColor" aria-hidden>
      <path
        d="M50 25 0 15 16 35 53 44ZM48 48 17 40 34 57 57 63ZM92 25l50-10-16 20-37 9ZM94 48l31-8-17 17-23 6Z"/>
      <path fill="#072043" stroke="currentColor" strokeWidth="4"
            d="M71 4 99 21 96 53 71 80 46 53 43 21Z"/>
      <path d="M71 12 93 26 71 67 49 26Z"/>
      <path fill="white" d="M71 12v55L49 26Z"/>
      <path fill="#0a2243" d="M71 23 82 29 71 49 60 29Z"/>
    </svg>
    {tier}</div>
}

function Help() {
  return <div className="guide">
    <h2>How to play</h2>
    <Legend/>
    <p>Tap a lit core before its ring runs out. Hit within <b>325 ms</b> for a perfect shot. Gold is
      worth triple!</p>
    <div className="keys"><kbd>A</kbd><kbd>Space</kbd><kbd>D</kbd></div>
    <p>Left, center, right. Use the arrow keys too. Skip red cores. Hitting one costs 300 points and
      breaks your combo.</p>
    <p>Every 5 hits raises your multiplier up to <b>4×</b>. Fill the meter for <b>Overclock</b> — slower
      rings and double points.</p>
  </div>
}

type Mode = 'home' | 'play' | 'results'
type Panel = 'help' | 'scores' | null
const audio = new Synth()
const lanes: Record<string, number> = {
  KeyA: 0,
  ArrowLeft: 0,
  Space: 1,
  ArrowUp: 1,
  ArrowDown: 1,
  KeyD: 2,
  ArrowRight: 2
}

function App() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [mode, setMode] = useState<Mode>('home')
  const [panel, setPanel] = useState<Panel>(null)
  const [rows, setRows] = useState(getRows)
  const [tag, setTag] = useState('')
  const [saved, setSaved] = useState<Entry>()
  const [localOnly, setLocalOnly] = useState(false)
  const [muted, setMuted] = useState(false)
  const [full, setFull] = useState(false)
  const [message, setMessage] = useState('')
  const [game, setGame] = useState(() => new Round())
  const [, refresh] = useState(0)
  const lastInput = useRef(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const startTime = useRef(0)
  const scene = useRef<Scene | null>(null)

  function home() {
    setPanel(null);
    setMode('home')
  }

  function start() {
    audio.unlock();
    audio.chord()
    setSaved(undefined);
    setTag('');
    setPanel(null)
    setGame(new Round());
    setMode('play')
    startTime.current = performance.now()
    if (scene.current) {
      scene.current.bursts = [];
      scene.current.tilt = 0
    }
  }

  function submit() {
    if (tag.length !== 3 || saved) return
    const entry = {tag, score: game.score}
    const updated = leaderboard(localOnly ? rows : getRows(), entry)
    setSaved(entry);
    setRows(updated)
    try {
      localStorage.setItem(storeKey, JSON.stringify(updated))
    } catch {
      setLocalOnly(true)
    }
    audio.chord()
  }

  useEffect(() => {
    if (!canvas.current) return
    const s = new Scene(canvas.current)
    scene.current = s
    const resize = () => s.resize()
    const fs = () => setFull(!!document.fullscreenElement)
    const activity = () => {
      lastInput.current = performance.now()
    }
    window.addEventListener('resize', resize)
    document.addEventListener('fullscreenchange', fs)
    document.addEventListener('pointerdown', activity)
    document.addEventListener('keydown', activity)
    try {
      setMuted(audio.muted = localStorage.getItem('stratus.muted') === '1')
    } catch { /* session only */
    }
    return () => {
      window.removeEventListener('resize', resize)
      document.removeEventListener('fullscreenchange', fs)
      document.removeEventListener('pointerdown', activity)
      document.removeEventListener('keydown', activity)
    }
  }, [])
  useEffect(() => {
    if (panel) dialog.current?.showModal()
    else dialog.current?.close()
  }, [panel])
  useEffect(() => {
    if (message) {
      const id = setTimeout(() => setMessage(''), 2200);
      return () => clearTimeout(id)
    }
  }, [message])
  useEffect(() => {
    const s = scene.current!
    let frame = 0, prev = 0, lastSecond = 35
    lastInput.current = performance.now()

    function advance(now: number) {
      for (const miss of game.advance(now - startTime.current)) {
        if (!game.finished) {
          s.impact(miss, now);
          audio.strike(miss, 0)
        }
      }
      const sec = Math.ceil((DURATION - game.elapsed) / 1000)
      if (sec > 0 && sec <= 5 && sec !== lastSecond) audio.tick()
      lastSecond = sec
    }

    function fire(i: number) {
      const now = performance.now()
      advance(now)
      const result = game.hit(i)
      if (result) {
        audio.unlock();
        audio.strike(result, game.combo)
        s.impact(result, now);
        refresh(v => v + 1)
      }
    }

    function paint(now: number) {
      if (mode === 'play') {
        advance(now)
        if (game.finished) {
          audio.chord(true)
          setMode('results')
          return
        }
        if (now - prev > 48) {
          refresh(v => v + 1);
          prev = now
        }
      } else if ((mode === 'results' || panel) && now - lastInput.current > 45000) home()
      s.paint(now, mode, game)
      frame = requestAnimationFrame(paint)
    }

    function keys(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
      if (panel) {
        if (panel === 'help' && e.code === 'Space') {
          e.preventDefault();
          if (!e.repeat) start()
        }
        return
      }
      if (e.code === 'Escape' && mode !== 'home' && !document.fullscreenElement) {
        home();
        return
      }
      if (mode === 'results' && document.activeElement?.tagName !== 'INPUT' && /^[a-zA-Z0-9]$/.test(e.key)) {
        const input = document.querySelector<HTMLInputElement>('input')
        if (input) {
          e.preventDefault()
          input.focus({preventScroll: true})
          setTag(prev => cleanTag(prev + e.key))
        }
      }
      if (mode === 'play' && e.code in lanes) {
        e.preventDefault()
        if (!e.repeat) fire(lanes[e.code])
      } else if (mode !== 'play' && e.code === 'Space') {
        e.preventDefault()
        if (!e.repeat) start()
      }
    }

    const tap = (e: PointerEvent) => {
      if (mode !== 'play' || e.button !== 0) return
      const {w, h} = s
      const {gap, r, y, narrow} = layout(w, h)
      if (Math.abs(e.clientY - y) > Math.max(r * 1.65, h * (narrow ? .15 : .19))) return
      fire(Math.max(0, Math.min(2, Math.round((e.clientX - w / 2) / gap) + 1)))
    }
    window.addEventListener('keydown', keys)
    s.c.canvas.addEventListener('pointerdown', tap)
    frame = requestAnimationFrame(paint)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', keys)
      s.c.canvas.removeEventListener('pointerdown', tap)
    }
  }, [mode, panel, game])
  const sound = () => {
    setMuted(audio.muted = !audio.muted)
    audio.unlock();
    audio.tick()
    try {
      localStorage.setItem('stratus.muted', audio.muted ? '1' : '0')
    } catch { /* session only */
    }
  }
  const fullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setMessage('Fullscreen is unavailable')
    }
  }
  const playButton = (again = false) => <button className="start" onClick={start}>
    <Icon name={again ? 'replay' : 'play'}/>{again ? 'Play again' : 'Start run'}<kbd>Space</kbd></button>
  const charge = game.boosted ? (game.boostUntil - game.elapsed) / BOOST * 100 : game.charge
  const time = Math.max(0, (DURATION - game.elapsed) / 1000)
  return <main className={mode + (mode === 'play' && game.boosted ? ' boosted' : '')}>
    <canvas ref={canvas} aria-label="Three target lanes. A for left, Space for center, D for right."/>
    <header>
      {mode === 'home' ?
        <div className="logo"><img src="./wing.svg" alt=""/>Skyline<span>Arcade</span></div> :
        <button aria-label="Back to title" className="icon" onClick={home}><Icon name="back"/></button>}
      <div className="tools">
        {mode === 'home' &&
          <button className="scores" aria-label="Leaderboard" onClick={() => setPanel('scores')}><Icon
            name="trophy"/><span>Leaderboard</span></button>}
        <button className="icon" aria-label={muted ? 'Unmute' : 'Mute'} onClick={sound}><Icon
          name={muted ? 'mute' : 'sound'}/></button>
        {document.fullscreenEnabled &&
          <button className="icon" aria-label={full ? 'Exit fullscreen' : 'Fullscreen'}
                  onClick={fullscreen}><Icon name={full ? 'shrink' : 'expand'}/></button>}
      </div>
    </header>
    {mode === 'home' && <>
      <section className="hero">
        <div className="eyebrow"><i/>35 Second Challenge</div>
        <h1>Stratus<br/><span>Reflex</span></h1>
        <Legend/>{playButton()}
      </section>
      <footer>
        <div className="record"><Icon name="trophy"/>Local
          best <b>{num(rows[0]?.score || 0)}</b>{rows[0] && <em>{rows[0].tag}</em>}</div>
        <button className="help" onClick={() => setPanel('help')}><Icon name="help"/>How to play</button>
      </footer>
    </>}
    {mode === 'play' && <>
      <div className="hud">
        <div>Score<strong>{num(game.score)}</strong></div>
        <div className={time <= 5 ? 'timer urgent' : 'timer'}><span><Icon
          name="clock"/>Time</span><strong>{time.toFixed(1)}</strong></div>
        <div>Combo<strong>{game.combo} <i>×{game.multiplier}</i></strong></div>
      </div>
      <div className="progress"><span style={{width: time / 35 * 100 + '%'}}/></div>
      <div className="meter">
        <div><Icon name="bolt"/>Overclock<b>{game.boosted ? '2× LIVE' : Math.round(charge) + '%'}</b>
        </div>
        <div className="bar"><span style={{width: charge + '%'}}/></div>
      </div>
    </>}
    {mode === 'results' && <div className="finish">
      <section className="result">
        <div className="eyebrow"><i/>Run complete<i/></div>
        <Badge tier={rank(game.score)}/>
        <h2>{num(game.score)}</h2><span>Total score</span>
        <div className="stats">
          <div><b>{game.hits ? game.reaction : '—'}<small> ms</small></b>Reaction</div>
          <div><b>{game.accuracy}%</b>Accuracy</div>
          <div><b>{game.best}</b>Best combo</div>
        </div>
        {!saved ? <form onSubmit={e => {
          e.preventDefault();
          submit()
        }}>
          <label>Arcade tag<input value={tag} placeholder="AAA" autoComplete="off"
                                  autoCapitalize="characters" aria-label="Arcade tag"
                                  onChange={e => setTag(cleanTag(e.target.value))}/></label>
          <button disabled={tag.length !== 3}>Save score</button>
        </form> : <div className="saved"><Icon
          name="check"/>{saved.tag} · {rows[0] === saved ? 'Local best' : rows.includes(saved) ? 'Rank #' + (rows.indexOf(saved) + 1) : 'Outside top 10'} {localOnly ? '· Session only' : ''}
        </div>}
        {playButton(true)}
      </section>
      <Board rows={rows} highlight={saved}/>
    </div>}
    <dialog ref={dialog} onCancel={() => setPanel(null)}
            aria-label={panel === 'help' ? 'How to play' : 'Leaderboard'}>
      <button className="icon close" aria-label="Close" onClick={() => setPanel(null)}><Icon
        name="close"/></button>
      {panel === 'help' ? <><Help/>{playButton()}</> : <Board rows={rows}/>}
    </dialog>
    {message && <output>{message}</output>}
  </main>
}

createRoot(document.getElementById('root')!).render(<App/>)

