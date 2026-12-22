export const libraryPaths = {
  en: '/templates/creator-library',
  zh: '/zh/templates/creator-library',
}
export const libraryCover = (lang) => '/assets/creator-library-' + lang + '.png'
export const libraryDemo = 'https://library.iamwilllee.com'
export const libraryCheckoutUrl = 'https://www.creem.io/product/prod_7KGBkzFNRlKbhmthASx2J1'
export function libraryPage(c, lang, origin, theme) {
  const zh = lang === 'zh',
    other = zh ? 'en' : 'zh',
    home = zh ? '/zh' : '/'
  const preview = zh ? libraryDemo + '/zh' : libraryDemo
  const features = zh
    ? [
        ['浏览与预览', '读者可以按关键词和分类查找资源，在详情页查看公开样例。'],
        ['阅读与下载', '免费资源可以直接获取。会员资源在每次阅读或下载 Markdown 时检查账号权益。'],
        ['站主管理', '站主分别填写公开预览与交付正文，保存草稿后发布，也可以随时撤下。'],
        [
          '支持 Google 与 Cloudflare',
          '生成的项目已接好 Google OAuth、D1、R2 和 Wrangler 部署配置，使用你自己的 Cloudflare 账户。',
        ],
      ]
    : [
        [
          'Browse and preview',
          'Readers can search by keyword, filter by category and open a public sample.',
        ],
        [
          'Read and download',
          'Free resources are available to everyone. Member access is checked each time a reader opens the full text or downloads Markdown.',
        ],
        [
          'Publish resources',
          'Write the public preview and full resource separately, save a draft, then publish or withdraw it.',
        ],
        [
          'Google and Cloudflare ready',
          'The generated project includes Google OAuth wiring, D1, R2 and Wrangler deployment configuration for your own Cloudflare account.',
        ],
      ]
  return `<!doctype html><html lang="${c.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${c.libraryTitle} · Aster</title><meta name="description" content="${c.libraryIntro}"><link rel="canonical" href="${origin}${libraryPaths[lang]}"><link rel="alternate" hreflang="en" href="${origin}${libraryPaths.en}"><link rel="alternate" hreflang="zh-CN" href="${origin}${libraryPaths.zh}"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/styles.css"><script src="/app.js" defer></script></head><body><a class="skip" href="#main">${zh ? '跳转到内容' : 'Skip to content'}</a>
<header class="shell header"><a class="brand" href="${home}"><img src="/assets/aster-icon.svg" width="32" height="32" alt="">Aster<span class="dot">.</span></a><div class="header-actions"><a href="${home}#templates">${c.templateNav}</a><a class="language" href="${libraryPaths[other]}">${c.otherLabel}</a><button class="theme icon-button" aria-label="${c.theme}" aria-pressed="false">${theme}</button></div></header>
<main id="main" class="shell section"><div class="section-head"><h1>${c.libraryTitle}</h1><p>${c.libraryIntro}</p><div class="template-actions">
<a class="button primary" href="${libraryCheckoutUrl}">${zh ? '购买源码' : 'Buy source'} · US$4.90 ↗</a>
<a class="button outline" href="#try-demo">${zh ? '在线试用' : 'Try live preview'}</a></div>
<p>${zh ? '一次性购买，税费以 Creem 结账页为准。付款后可在买家门户下载完整项目 creator-library-0.1.0.zip。需自行配置托管与登录，站内订阅仅支持沙盒。' : 'One-time purchase. Tax may apply at Creem checkout. Download creator-library-0.1.0.zip from the customer portal. Bring your own hosting and sign-in credentials. In-app subscriptions are sandbox only.'}</p></div><img class="library-preview" src="${libraryCover(lang)}" width="1280" height="840" alt="${zh ? '资源库首页列出了免费的发布简报和会员专享的访谈指南。' : 'The library homepage lists a free launch brief and a member interview guide.'}">
<section class="library-demo" id="try-demo" aria-labelledby="try-demo-title">
  <div class="library-demo-head">
    <h2 id="try-demo-title">${zh ? '在线预览' : 'Live preview'}</h2>
    <a class="button outline" href="${preview}" target="_blank" rel="noopener" aria-label="${zh ? '在新标签页打开' : 'Open in new tab'}"><span>${zh ? '<span class="library-demo-extra">在新标签页</span>打开' : 'Open<span class="library-demo-extra"> in new tab</span>'}</span> <span aria-hidden="true">↗</span></a>
  </div>
  <iframe src="${preview}" title="${zh ? '创作者资源库在线预览' : 'Creator Library live preview'}" loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-top-navigation-by-user-activation" referrerpolicy="strict-origin"></iframe></section>
<div class="section"><div class="foundation-grid">${features.map(([title, copy]) => `<article><h2>${title}</h2><p>${copy}</p></article>`).join('')}</div><p class="scope">${zh ? '这是 Will Lee 的真实模板预览。模板会把个人站点信息带入生成项目，Google 凭据由站主在 Cloudflare 部署环境中配置。' : 'This is a real template preview by Will Lee. Generated projects include the creator profile, while Google credentials stay in the owner’s Cloudflare deployment environment.'}</p></div></main></body></html>`
}
