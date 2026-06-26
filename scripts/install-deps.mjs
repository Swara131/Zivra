import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { writeFileSync } from 'node:fs'

const log = []
function run(cmd) {
  log.push(`> ${cmd}`)
  try {
    const out = execSync(cmd, { cwd: new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    log.push(out)
    return 0
  } catch (err) {
    log.push(String(err.stdout ?? ''))
    log.push(String(err.stderr ?? ''))
    log.push(`EXIT: ${err.status}`)
    return err.status ?? 1
  }
}

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const code = run('npm install')
const checks = ['react-router-dom', 'recharts', 'tailwindcss', 'postcss', 'autoprefixer']
for (const pkg of checks) {
  log.push(`${pkg}: ${existsSync(`${root}/node_modules/${pkg}`) ? 'OK' : 'MISSING'}`)
}
writeFileSync(`${root}/install-result.log`, log.join('\n'))
process.exit(code)
