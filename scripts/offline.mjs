import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

const digest = bytes => createHash('sha256').update(bytes).digest('base64')
const paths = ['index.html', ...['assets', 'icons'].flatMap(dir =>
  readdirSync('dist/' + dir).sort().map(name => dir + '/' + name))]
const manifest = paths.map(path => ({
  url: '/' + path,
  integrity: 'sha256-' + digest(readFileSync('dist/' + path)),
}))
const source = readFileSync('scripts/worker.js', 'utf8')
const files = JSON.stringify(manifest)
writeFileSync('dist/sw.js', 'const files = ' + files + '\nconst version = "' +
  digest(files + source) + '"\n' + source)
