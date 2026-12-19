import { Dispatch } from './game/dispatch.ts'
import { makeView } from './view.ts'
import './style.css'

const button = (id: string) => document.getElementById(id) as HTMLButtonElement
const canvas = document.querySelector('canvas')!
const context = canvas.getContext('webgl2', { antialias: true })
const view = context && makeView(canvas, context)
const pause = button('pause')
const restart = button('restart')
const sound = button('sound')
const signals = [button('east'), button('west')]
const points = ['A', 'B'] as const
const icon = (name: string, file = 'controls') =>
  `<svg aria-hidden="true"><use href="/icons/${file}.svg#${name}"/></svg>`
let game = new Dispatch()
let muted = false
let audio: AudioContext | undefined
let last = performance.now()

function tone(hz: number, duration: number) {
  if (muted || !audio) return
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.frequency.value = hz
  gain.gain.value = 0.08
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration)
  osc.connect(gain).connect(audio.destination)
  osc.start()
  osc.stop(audio.currentTime + duration)
}

function update() {
  const over = game.result !== 'playing'
  const label = game.paused ? 'Resume' : 'Pause'
  pause.innerHTML = icon(game.paused ? 'play' : 'pause') + label
  pause.disabled = over
  pause.setAttribute('aria-pressed', String(game.paused))
  sound.innerHTML = icon(muted ? 'muted' : 'sound')
  sound.setAttribute('aria-label', muted ? 'Enable sound' : 'Mute sound')
  restart.innerHTML = icon('restart') + (over ? 'Retry' : '')
  restart.setAttribute('aria-label', over ? 'Retry shift' : 'Restart shift')
  document.getElementById('state')!.textContent = over ? (game.result === 'won' ? 'Shift complete' : 'Line blocked')
    : (game.paused ? 'Paused · ' : '') + 'Siding · 6 units'
  const message = document.getElementById('message')!
  if (message.textContent !== game.notice) message.textContent = game.notice
  for (const p of points) {
    const el = button(p)
    const owner = game.owner(p)
    el.innerHTML = icon(owner ? 'locked' : 'switch', 'instruments') + p +
      '<small>' + game.points[p] + (owner ? ' · ' + owner.id : '') + '</small>'
    el.setAttribute('aria-label', 'Switch ' + p + ', ' + game.points[p] + (owner ? ', locked by ' + owner.id : ', change track'))
    el.setAttribute('aria-disabled', String(!!owner || over))
  }
  game.trains.forEach((t, i) => {
    const el = signals[i]
    const action = game.result === 'failed' ? 'Hold' : t.stage === 'done' ? 'Arrived' : t.moving ? 'Clear' : t.requested ? 'Cancel' : 'Hold'
    const route = t.route ?? game.points[t.entry]
    el.innerHTML = `<span class="lamps" aria-hidden="true"></span><span><b>${i ? '← 47' : '12 →'} · ${action}</b>
      <small>${t.length.toFixed(1)} units · ${route}</small>
      ${game.result === 'failed' ? 'Stopped' : t.stage === 'done' ? 'Off line' : t.moving ? (t.stage === 'entering' ? 'Entering' : 'Leaving') :
        t.requested ? 'Requested' : t.stage === 'waiting' ? 'Clear to leave' : 'Clear to enter'}</span>`
    el.classList.toggle('clear', t.moving && !over)
    el.setAttribute('aria-disabled', String(over || t.moving || t.stage === 'done'))
  })
  view?.draw(game)
}

document.addEventListener('click', () => {
  if (!muted && window.AudioContext) audio ??= new AudioContext()
}, true)
for (const p of points) {
  const el = button(p)
  el.onclick = () => {
    const before = game.points[p]
    game.throwPoint(p)
    if (before !== game.points[p]) tone(190, 0.09)
    update()
  }
  el.onfocus = el.onblur = () => view?.draw(game)
}
signals.forEach((el, i) => {
  el.onclick = () => {
    game.signal(game.trains[i])
    update()
  }
})
sound.onclick = () => { muted = !muted; update() }
restart.onclick = () => {
  game = new Dispatch()
  last = performance.now()
  update()
  button('A').focus()
}
function setPaused(value: boolean) {
  if (game.result !== 'playing') return
  last = performance.now()
  game.paused = value
  update()
}
pause.onclick = () => setPaused(!game.paused)
window.addEventListener('keydown', e => {
  if (e.code === 'Space') {
    e.preventDefault()
    if (!e.repeat) setPaused(!game.paused)
  }
})
window.addEventListener('blur', () => setPaused(true))
document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true) })
new ResizeObserver(() => {
  view?.resize()
  view?.draw(game)
}).observe(canvas)
if (!view) document.getElementById('scene')!.prepend('Enable WebGL 2 for the track view.')
view?.resize()
update()

const clock = document.querySelector('time')!
function frame(now: number) {
  const elapsed = Math.max(0, now - last) / 1000
  last = now
  if (!game.paused && game.result === 'playing') {
    const moving = game.trains.some(t => t.moving)
    const previous = game.notice
    const a = game.owner('A'), b = game.owner('B')
    game.advance(elapsed)
    if ((a && !game.owner('A')) || (b && !game.owner('B'))) tone(880, 0.45)
    if (previous !== game.notice || a !== game.owner('A') || b !== game.owner('B')) update()
    else if (moving) view?.draw(game)
    const time = new Date(29700000 + game.ticks / 120 * 1000).toISOString().slice(11, 19)
    if (clock.textContent !== time) clock.textContent = time
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
