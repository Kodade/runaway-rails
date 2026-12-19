import { Campaign, links } from './game/campaign.ts'
import { Dispatch, yards } from './game/dispatch.ts'
import type { Shift } from './game/dispatch.ts'
import { capacity } from './game/siding.ts'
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
const shifts: Shift[] = ['passing', 'freight', 'emergency']
const points = ['A', 'B'] as const
const icon = (name: string, file = 'controls') =>
  `<svg aria-hidden="true"><use href="/icons/${file}.svg#${name}"/></svg>`
const campaign = new Campaign(() => window.localStorage)
let touring = false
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
  for (const shift of shifts) button(shift).setAttribute('aria-pressed', String(!touring && game.shift === shift))
  const tour = button('campaign')
  tour.setAttribute('aria-pressed', String(touring))
  tour.textContent = campaign.completed === links ? 'Railroad complete' :
    campaign.completed ? 'Resume railroad' : 'Railroad campaign'
  const route = document.getElementById('route')!
  route.hidden = !touring
  const progress = campaign.route + ' · ' + campaign.completed + '/' + links + ' linked' +
    (campaign.waves > 1 ? ' · Pair ' + (campaign.wave + 1) + '/' + campaign.waves : '') +
    (campaign.warning ? ' · ' + campaign.warning : '')
  if (touring && route.textContent !== progress) route.textContent = progress
  document.getElementById('shift')!.textContent = touring ? 'Railroad · Link ' + (campaign.leg + 1) : 'Runaway Rails · Shift 0' + (shifts.indexOf(game.shift) + 1)
  document.getElementById('washout')!.hidden = !game.emergency
  document.getElementById('bulletin')!.hidden = !game.emergency
  signals[0].hidden = game.emergency
  if (game.emergency) {
    const warning = game.warning
    const instruction = warning
      ? warning.point + (warning.aligned ? ' · Siding lined' : ' · Set to siding!')
      : over ? 'End of run' : 'Exit lined'
    const label = document.getElementById('warning')!
    if (label.textContent !== instruction) label.textContent = instruction
    updateETA()
  }
  document.getElementById('yards')!.hidden = !game.freight
  signals[1].hidden = game.trains.length === 1
  const manifest = document.getElementById('manifest')!
  manifest.hidden = !game.freight
  const train = game.trains[0]
  if (train.cargo) {
    const destination = train.unloaded ? 'empty' : train.cargo === 'main' ? '● Port' : '▲ Mill'
    manifest.innerHTML = '<b>' + (train.cars - 1) + ' × ' + destination + '</b><br>' +
      'Brake ' + train.brakeDistance.toFixed(1) + ' units<br>' +
      (train.length <= capacity ? 'Fits siding' : 'Too long for siding')
  }
  document.getElementById('help')!.textContent = touring
    ? 'Only trains up to 6 units fit the siding. Clear each train to enter and again to leave.'
    : game.emergency
    ? 'Signals cannot stop 12. Set A and B to siding to bypass the washout. Pause to plan.'
    : game.freight
    ? 'Match car marks to a yard at A. Set B to the same track to leave. Each return adds a car.'
    : 'Tap a switch to change track. Clear each train once to enter and again to leave.'
  const label = game.paused ? 'Resume' : 'Pause'
  pause.innerHTML = icon(game.paused ? 'play' : 'pause') + label
  pause.disabled = over
  pause.setAttribute('aria-pressed', String(game.paused))
  sound.innerHTML = icon(muted ? 'muted' : 'sound')
  sound.setAttribute('aria-label', muted ? 'Enable sound' : 'Mute sound')
  const next = touring && game.result === 'won'
  const action = next ? (campaign.final ? 'Replay' : 'Next') : over ? 'Retry' : ''
  restart.innerHTML = icon(next ? 'play' : 'restart') + action
  restart.setAttribute('aria-label', next ? (campaign.final ? 'Replay railroad' : 'Next link') : over ? 'Retry shift' : 'Restart shift')
  document.getElementById('state')!.textContent = over ? (game.result === 'won' ? 'Shift complete' : 'Shift failed')
    : (game.paused ? 'Paused · ' : '') + (game.emergency ? 'Fog · Main closed' : game.freight ? game.delivered + ' / ' + game.total + ' orders delivered' : 'Siding · 6 units')
  const message = document.getElementById('message')!
  if (message.textContent !== game.notice) message.textContent = game.notice
  for (const p of points) {
    const el = button(p)
    const owner = game.owner(p)
    el.innerHTML = icon(owner ? 'locked' : 'switch', 'instruments') + p +
      '<small>' + (game.freight ? yards[game.points[p]] : game.points[p]) + (owner ? ' · ' + owner.id : '') + '</small>'
    el.setAttribute('aria-label', 'Switch ' + p + ', ' + game.points[p] + (game.freight ? ', ' + yards[game.points[p]] : '') + (owner ? ', locked by ' + owner.id : ', change track'))
    el.setAttribute('aria-disabled', String(!!owner || over))
  }
  if (!game.emergency) game.trains.forEach((t, i) => {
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
    if (game.trains[i]) game.signal(game.trains[i])
    update()
  }
})
sound.onclick = () => { muted = !muted; update() }
restart.onclick = () => {
  if (!touring) start(game.shift)
  else if (game.result !== 'won') start('campaign', campaign.leg)
  else start('campaign', campaign.final ? 0 : campaign.leg + 1)
}
for (const shift of shifts) {
  button(shift).onclick = () => { if (touring || game.shift !== shift) start(shift) }
}
button('campaign').onclick = () => { if (!touring) start('campaign') }
function start(shift: Shift | 'campaign', leg?: number) {
  touring = shift === 'campaign'
  game = shift === 'campaign' ? campaign.start(leg) : new Dispatch(shift)
  clock.textContent = '08:15:00'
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
function updateETA() {
  const eta = document.getElementById('eta')!
  const warning = game.warning
  const text = warning ? 'To ' + warning.point + ' · ' + warning.seconds + ' s' : ''
  if (eta.textContent !== text) eta.textContent = text
}
function finishLink() {
  if (game.result === 'playing') return
  game = campaign.finish(game)
  if (game.result === 'playing') button('A').focus()
  else restart.focus()
}
function frame(now: number) {
  const elapsed = Math.max(0, now - last) / 1000
  last = now
  if (!game.paused && game.result === 'playing') {
    const moving = game.trains.some(t => t.moving)
    const previous = game.notice
    const a = game.owner('A'), b = game.owner('B')
    game.advance(elapsed)
    if (touring) finishLink()
    if (game.emergency) updateETA()
    if ((a && !game.owner('A')) || (b && !game.owner('B'))) tone(880, 0.45)
    if (previous !== game.notice || a !== game.owner('A') || b !== game.owner('B')) update()
    else if (moving) view?.draw(game)
    const time = new Date(29700000 + game.ticks / 120 * 1000).toISOString().slice(11, 19)
    if (clock.textContent !== time) clock.textContent = time
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const offline = document.getElementById('offline')!
  navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
    .then(() => navigator.serviceWorker.ready)
    .then(() => { offline.textContent = 'Offline ready' })
    .catch(() => { offline.textContent = 'Offline cache unavailable' })
}
