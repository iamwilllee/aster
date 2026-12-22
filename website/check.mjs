import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { release, repository } from './content.mjs'
import { parse } from 'jsonc-parser'
import {
  modelChatCheckoutUrl,
  modelChatDemoAssets,
  modelChatEmbedOrigin,
  modelChatPaths,
  modelChatReleaseZip,
} from './model-chat.mjs'
import { libraryPaths, libraryCover, libraryDemo, libraryCheckoutUrl } from './creator-library.mjs'
import { documentationPath } from './docs.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const output = resolve(here, '../dist/website')
const configErrors = []
const config = parse(readFileSync(resolve(here, 'wrangler.jsonc'), 'utf8'), configErrors, {
  allowTrailingComma: true,
})
assert.equal(configErrors.length, 0)
assert.equal(config.name, 'aster-site')
assert.equal(config.workers_dev, false)
assert.deepEqual(config.routes, [{ pattern: 'aster.iamwilllee.com', custom_domain: true }])
assert.equal(config.assets.directory, '../dist/website')
assert.equal(config.assets.not_found_handling, '404-page')
assert.equal(config.main, undefined)
for (const key of [
  'd1_databases',
  'r2_buckets',
  'kv_namespaces',
  'vars',
  'send_email',
  'ai',
  'services',
  'env',
])
  assert.equal(config[key], undefined, `Official static website must not declare ${key}`)
const expected = [
  '404.html',
  '_headers',
  'install-skill.sh',
  'app.js',
  'assets/aster-icon.svg',
  'assets/aster-symbol.svg',
  'assets/aster-logo.svg',
  'assets/aster-logo-dark.svg',
  'favicon.svg',
  'index.html',
  'robots.txt',
  'sitemap.xml',
  'styles.css',
  'model-chat.css',
  ...Object.values(modelChatDemoAssets).map((path) => path.slice(1)),
  ...Object.values(modelChatPaths).map((path) => path.slice(1) + '/index.html'),
  ...Object.entries(libraryPaths).flatMap(([lang, path]) => [
    libraryCover(lang).slice(1),
    path.slice(1) + '/index.html',
  ]),
  'zh/index.html',
]
const catalog = JSON.parse(readFileSync(resolve(here, '../docs/catalog.json'), 'utf8'))
for (const lang of ['en', 'zh'])
  for (const slug of ['', ...catalog.topics.map((t) => t.slug)])
    expected.push(documentationPath(lang, slug).slice(1) + '/index.html')
const fileForPath = (path) => {
  if (path === '/') return 'index.html'
  const raw = decodeURIComponent(path).replace(/^\//, '').replace(/\/$/, '')
  return expected.includes(raw) ? raw : raw + '/index.html'
}
function list(dir, prefix = '') {
  return readdirSync(dir).flatMap((name) => {
    const file = resolve(dir, name)
    return statSync(file).isDirectory() ? list(file, prefix + name + '/') : [prefix + name]
  })
}
assert.deepEqual(
  list(output).sort(),
  expected.sort(),
  'Only explicit public site assets can be uploaded',
)
const external = new Set()
for (const [file, lang, path] of [
  ['index.html', 'en', '/'],
  ['zh/index.html', 'zh-CN', '/zh'],
]) {
  const html = readFileSync(resolve(output, file), 'utf8')
  assert.ok(html.includes(`<html lang="${lang}">`))
  assert.ok(html.includes(`rel="canonical" href="https://aster.iamwilllee.com${path}"`))
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1)
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1])
  assert.equal(new Set(ids).size, ids.length, 'HTML ids must be unique')
  for (const [, href] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    if (href.startsWith('#')) assert.ok(ids.includes(href.slice(1)), `Missing target ${href}`)
    else if (href.startsWith('https:')) {
      const u = new URL(href)
      assert.ok(
        ['aster.iamwilllee.com', 'github.com'].includes(u.hostname),
        'No external trackers/assets',
      )
      if (u.hostname === 'github.com') {
        assert.ok(href.startsWith(repository))
        external.add(href)
      }
    } else if (href === '/' || href === '/zh') continue
    else assert.ok(expected.includes(fileForPath(href)), `Missing public resource ${href}`)
  }
  const templatePath = modelChatPaths[html.includes('<html lang="zh-CN">') ? 'zh' : 'en']
  const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'))
  assert.ok(header.includes('href="#templates"'))
  const section = html.split('id="templates"')[1].split('</section>')[0]
  for (const href of [templatePath, libraryPaths[lang === 'en' ? 'en' : 'zh']])
    assert.ok(section.includes(`class="template-card" href="${href}"`))
  assert.ok(html.includes(`${repository}/releases/tag/${release}`))
  assert.doesNotMatch(html, /href="\/(login|signup|app|pricing)\b/)
}
for (const file of expected.filter((f) => f.includes('/index.html'))) {
  const html = readFileSync(resolve(output, file), 'utf8')
  const path = '/' + file.replace(/\/index\.html$/, '')
  const expectedLang = path === '/zh' || path.startsWith('/zh/') ? 'zh-CN' : 'en'
  assert.ok(html.includes(`<html lang="${expectedLang}">`), `Wrong language: ${file}`)
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1, `One title: ${file}`)
  const ownIds = [...html.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1])
  assert.equal(new Set(ownIds).size, ownIds.length, `Unique ids: ${file}`)
  for (const [, href] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    if (!href.startsWith('/') && !href.startsWith('#')) continue
    const [target, fragment] = href.split('#')
    const targetFile = target ? fileForPath(target) : file
    assert.ok(expected.includes(targetFile), `Broken doc resource: ${file} → ${href}`)
    if (fragment) {
      const targetHTML = readFileSync(resolve(output, targetFile), 'utf8')
      const id = decodeURIComponent(fragment)
      assert.ok(targetHTML.includes(`id="${id}"`), `Broken doc fragment: ${file} → ${href}`)
    }
  }
}
for (const path of Object.values(modelChatPaths)) {
  const product = readFileSync(resolve(output, fileForPath(path)), 'utf8')
  assert.match(product, /US\$4\.90/)
  assert.doesNotMatch(product, /Dodo Payments|dodopayments\.com/i)
  assert.match(product, /<dt>Creem<\/dt>/)
  assert.match(product, /<video controls playsinline/)
  assert.ok(product.includes(`src="${modelChatDemoAssets.video}"`))
  assert.ok(product.includes(`poster="${modelChatDemoAssets.poster}"`))
  const frame = path.startsWith('/zh/') ? '/zh/demo' : '/demo'
  assert.ok(product.includes(`<iframe src="${modelChatEmbedOrigin}${frame}"`))
  assert.ok(product.includes(`<code>${modelChatReleaseZip}</code>`))
  assert.ok(product.includes(`href="${modelChatCheckoutUrl}"`))
  assert.doesNotMatch(product, /href="https?:\/\/[^"]*creem\.io\/test\//)
  for (const id of ['terms', 'privacy', 'refunds', 'contact']) {
    assert.ok(product.includes(`id="${id}"`))
    assert.ok(product.includes(`href="#${id}"`))
  }
  assert.match(product, /href="mailto:[^"]+"/)
}
for (const [lang, path] of Object.entries(libraryPaths)) {
  const page = readFileSync(resolve(output, fileForPath(path)), 'utf8')
  assert.match(libraryCheckoutUrl, /^https:\/\/www\.creem\.io\/product\/prod_[a-zA-Z0-9]+$/)
  assert.notEqual(libraryCheckoutUrl, modelChatCheckoutUrl)
  assert.ok(page.includes(`href="${libraryCheckoutUrl}"`))
  assert.ok(page.includes('US$4.90'))
  assert.ok(page.includes('creator-library-0.1.0.zip'))
  const preview = lang === 'zh' ? libraryDemo + '/zh' : libraryDemo
  assert.ok(page.includes(`<iframe src="${preview}"`))
  assert.ok(page.includes('href="#try-demo"'))
}
const headers = readFileSync(resolve(output, '_headers'), 'utf8')
assert.ok(headers.includes("frame-ancestors 'none'"))
assert.ok(headers.includes("media-src 'self'"))
assert.ok(headers.includes(`frame-src ${modelChatEmbedOrigin} ${libraryDemo};`))
console.log(
  `Static site checks passed: ${expected.length} explicit files, two locales, valid links and no cloud bindings.`,
)
console.log(`Published-release documentation links: ${external.size}`)
