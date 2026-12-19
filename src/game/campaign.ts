import { Dispatch } from './dispatch.ts'

export const towns = ['North Fork', 'Pine Bend', 'Red Bluff', 'Lake Port']
const timetable = [['solo'], ['meet'], ['meet', 'return']] as const
export const links = timetable.length

type Store = Pick<Storage, 'getItem' | 'setItem'>
const key = (count: number) => 'runaway-rails:campaign:' + count

// Separate milestones keep a stale tab or replay from replacing a later win.
// Each record certifies the whole route through that stop.
export class Campaign {
  completed = 0
  leg = 0
  wave = 0
  warning = ''
  private storage?: Store
  private current?: Dispatch

  constructor(open: () => Store) {
    try {
      this.storage = open()
      for (let count = 1; count <= links; count++) {
        const raw = this.storage.getItem(key(count))
        if (raw === null) continue
        try {
          const save = JSON.parse(raw)
          if (save?.version === 1 && save.completed === count) {
            this.completed = count
            continue
          }
        } catch { /* Leave unreadable records in place. */ }
        this.warning = 'Unknown save kept. Some progress may be temporary.'
      }
    } catch {
      this.warning = 'Storage unavailable. Progress is temporary.'
    }
  }

  get route() { return towns[this.leg] + ' → ' + towns[this.leg + 1] }
  get waves() { return timetable[this.leg].length }
  get final() { return this.leg === links - 1 }

  start(leg = this.completed === links ? 0 : this.completed) {
    if (!Number.isInteger(leg) || leg < 0 || leg > this.completed || leg >= links)
      throw new RangeError('Locked route')
    this.leg = leg
    this.wave = 0
    return this.dispatch()
  }

  private dispatch() {
    this.current = new Dispatch('passing', timetable[this.leg][this.wave])
    return this.current
  }

  finish(game: Dispatch) {
    if (game !== this.current || game.result !== 'won') return game
    this.current = undefined
    if (this.wave + 1 < this.waves) {
      this.wave++
      const next = this.dispatch()
      next.ticks = game.ticks
      return next
    }
    const count = this.leg + 1
    if (count > this.completed) {
      this.completed = count
      try {
        if (this.storage?.getItem(key(count)) === null)
          this.storage.setItem(key(count), JSON.stringify({ version: 1, completed: count }))
      } catch {
        this.warning = 'Save failed. Progress is temporary.'
      }
    }
    game.notice = this.final ? 'Railroad complete! All four towns connected.' :
      towns[count] + ' connected! Next stop · ' + towns[count + 1] + '.'
    return game
  }
}
