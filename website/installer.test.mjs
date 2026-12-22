import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'

const script = readFileSync(resolve(import.meta.dirname, 'install-skill.sh'), 'utf8')
const ref = script.match(/^  ref=([a-f0-9]{40})$/m)[1]
function fixture(t) {
  const dir = mkdtempSync(resolve(tmpdir(), 'aster-install-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const skills = resolve(dir, 'my skills')
  const link = resolve(skills, 'aster-new')
  mkdirSync(skills)
  function release(id) {
    const root = resolve(dir, 'aster', id)
    const source = resolve(root, 'skills/aster-new')
    mkdirSync(source, { recursive: true })
    mkdirSync(resolve(root, 'scripts'))
    copyFileSync(
      resolve(import.meta.dirname, '../scripts/install-skill.mjs'),
      resolve(root, 'scripts/install-skill.mjs'),
    )
    writeFileSync(resolve(source, 'SKILL.md'), id)
    writeFileSync(resolve(root, '.skill-ready'), '')
    return realpathSync(source)
  }
  function run(args = [], status = 0) {
    const result = spawnSync('sh', ['-s', '--', ...args], {
      input: script,
      encoding: 'utf8',
      env: { ...process.env, XDG_DATA_HOME: dir, ASTER_SKILLS_DIR: skills },
    })
    assert.equal(result.status, status, result.stderr)
    return result.stdout
  }
  return { link, release, run }
}

test('status is read-only and installation is idempotent', (t) => {
  const { link, release, run } = fixture(t)
  assert.match(run(['--status']), /absent/)
  assert.equal(existsSync(link), false)
  run(['--update'], 1)
  const source = release(ref)
  run()
  run()
  assert.equal(readlinkSync(link), source)
  assert.ok(run(['--status']).includes('Installed: ' + ref))
})

test('only an explicit update switches managed versions and preserves the old source', (t) => {
  const { link, release, run } = fixture(t)
  const old = release('0'.repeat(40))
  symlinkSync(old, link)
  run([], 1)
  assert.equal(readlinkSync(link), old)
  const next = release(ref)
  run(['--update'])
  assert.equal(readlinkSync(link), next)
  assert.ok(existsSync(old))
})

test('update preserves unrelated and broken links and real directories', (t) => {
  const { link, release, run } = fixture(t)
  release(ref)
  symlinkSync('elsewhere', link)
  run(['--update'], 1)
  mkdirSync(resolve(link, '../elsewhere'))
  run(['--update'], 1)
  assert.equal(readlinkSync(link), 'elsewhere')
  rmSync(link)
  mkdirSync(link)
  run(['--update'], 1)
  assert.match(run(['--status']), /unmanaged/)
})

test('an incomplete target leaves the active version untouched', (t) => {
  const { link, release, run } = fixture(t)
  const old = release('1'.repeat(40))
  symlinkSync(old, link)
  const next = release(ref)
  rmSync(resolve(next, 'SKILL.md'))
  run(['--update'], 1)
  assert.equal(readlinkSync(link), old)
})
