import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import test from 'node:test'

test('production worker installs every game asset and serves only this build offline', async () => {
  const handlers = {}
  const origin = 'https://rails.example'
  const retired = 'runaway-rails:static:old'
  const deleted = []
  let current
  const assets = new Map()
  const cache = {
    addAll(requests) {
      for (const request of requests) {
        const path = new URL(request.url).pathname
        const bytes = readFileSync('dist' + path)
        assert.equal(request.integrity, 'sha256-' + createHash('sha256').update(bytes).digest('base64'))
        assets.set(path, bytes)
      }
    },
    match: path => assets.get(path),
  }
  runInNewContext(readFileSync('dist/sw.js', 'utf8'), {
    URL,
    Request: class extends Request {
      constructor(path, init) { super(new URL(path, origin), init) }
    },
    self: {
      location: { origin }, clients: { claim() {} },
      addEventListener(name, handler) { handlers[name] = handler },
    },
    caches: {
      async open(key) { current = key; return cache },
      async keys() { return [current, retired, 'other-app'] },
      delete(key) { deleted.push(key) },
    },
    fetch() { throw Error('offline') },
  })
  const lifecycle = name => new Promise(resolve => handlers[name]({ waitUntil: resolve }))
  await lifecycle('install')
  assert.deepEqual(deleted, [])
  await lifecycle('activate')
  assert.deepEqual(deleted, [retired])
  function visit(path, method = 'GET') {
    let response
    const request = new Request(new URL(path, origin), { method })
    handlers.fetch({ request, respondWith(value) { response = value } })
    return response
  }
  for (const dir of ['icons', 'assets']) {
    for (const file of readdirSync('dist/' + dir)) {
      const path = '/' + dir + '/' + file
      assert.deepEqual(await visit(path), readFileSync('dist' + path))
    }
  }
  assert.deepEqual(await visit('/?resume'), readFileSync('dist/index.html'))
  assert.equal(visit('/elsewhere'), undefined)
  assert.equal(visit('https://other.example/'), undefined)
  assert.equal(visit('/', 'POST'), undefined)
})
