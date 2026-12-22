import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const seller = { name: 'Aster', email: 'support@iamwilllee.com' }
const price = 'US$4.90'
export const modelChatReleaseZip = 'model-chat-0.1.5.zip'
export const modelChatCheckoutUrl = 'https://www.creem.io/product/prod_fwPw93kP7WJICmPo75uIN'
const content = {
  en: {
    title: 'Model Chat',
    description: 'A source-code template for a private, self-hosted multi-model chat workspace.',
    hero: 'Keep the conversation. Switch the model.',
    intro:
      'Deploy a private chat workspace to your own Cloudflare account. Switch between configured providers within the same conversation, with a private history for each account.',
    purchase: 'One-time purchase',
    delivery: 'Downloadable source code and deployment guide',
    checkout: 'Buy with Creem',
    checkoutHeading: 'Payment and delivery',
    checkoutDetails:
      'Creem processes the one-time payment. After payment, open your order in the Creem customer portal to download the ZIP.',
    view: 'View what’s included',
    included: 'What the download includes',
    deliverables: [
      [
        'Chat application',
        'React and TypeScript source, a bilingual workspace, email sign-in, streaming replies with a stop button, and private conversations you can search, rename, export or delete.',
      ],
      [
        'Model configuration',
        'Cloudflare Workers AI, OpenAI-compatible Chat Completions, Anthropic Messages and Gemini GenerateContent. For local development, you can run Ollama.',
      ],
      [
        'Deployment guide',
        'Steps for local setup, D1 migrations, verified email, server-side secrets and deploying the Worker.',
      ],
    ],
    requirements: 'What you provide',
    setup:
      'A Cloudflare account with Workers and D1 for cloud deployment, a mail provider for verified sign-in, and access to your chosen models. Workers AI uses your Cloudflare account through a binding. External hosted providers may require API keys. You pay any model, mail and hosting charges directly to those providers.',
    terms: 'Terms of sale',
    termsBody:
      'Aster supplies the Model Chat application source and deployment guide as a downloadable ZIP. The source is licensed under the MIT License included in the archive. Creem processes the one-time order and provides the ZIP in its customer portal. Your deployment and API accounts are managed by you.',
    privacy: 'Privacy',
    privacyBody:
      'The product page has no advertising or analytics scripts. The site host processes requests to serve the page. When you email support, Aster uses the address and information you send to respond and handle your request. Creem processes checkout, order and payment information under its privacy policy. For the live demo, Google shares your name, email, profile image, and account identifier with Aster. The demo uses these details and sign-in tokens to create your account and manage access. A session cookie keeps you signed in. Aster stores your account and conversations in Cloudflare. When you send a message, the prompt and relevant conversation history are sent to your selected Cloudflare Workers AI model to generate a response. You can delete individual conversations in the demo and request account and associated data deletion at support@iamwilllee.com.',
    refunds: 'Refunds and cancellation',
    refundsBody:
      'If a purchase is duplicated, your download is unavailable, or the supplied files differ materially from the description, email support with your order number and a short description. Aster will review the issue and help resolve it or process an eligible refund through Creem. Do not email payment card details. This is a one-time purchase with no recurring payment to cancel. Applicable consumer rights still apply.',
    contact: 'Support',
    contactBody:
      'Contact Aster about downloading, following the deployment guide, or requesting help with an order.',
    skip: 'Skip to content',
  },
  zh: {
    title: 'Model Chat',
    description: '可自行部署的多模型聊天站源码模板。',
    hero: '同一个会话，随时切换模型。',
    intro:
      '在自己的 Cloudflare 账号部署私人聊天工作台。在同一个会话中切换已配置的模型，每个账号拥有独立的聊天历史。',
    purchase: '一次性购买',
    delivery: '下载完整源码和部署说明',
    checkout: '通过 Creem 购买',
    checkoutHeading: '付款与交付',
    checkoutDetails: '通过 Creem 一次性付款后，可在 Creem 客户门户的订单中下载 ZIP。',
    view: '查看交付内容',
    included: '下载包里有什么',
    deliverables: [
      [
        '聊天站源码',
        'React 和 TypeScript 源码、中英文工作台、邮箱登录、可停止的流式回复，以及可搜索、重命名、导出和删除的私人聊天记录。',
      ],
      [
        '模型配置',
        '支持 Cloudflare Workers AI、OpenAI 兼容 Chat Completions、Anthropic Messages 和 Gemini GenerateContent。本地开发可用 Ollama。',
      ],
      ['部署说明', '包含本地启动、D1 迁移、邮件验证、服务端密钥以及部署 Worker 的步骤。'],
    ],
    requirements: '部署前需要准备什么',
    setup:
      '上线需要自己的 Cloudflare Workers 和 D1 账户、用于验证登录的邮件服务，以及你选用的模型。Workers AI 通过你自己的 Cloudflare 绑定调用，其他托管模型可能需要 API Key。模型、邮件和托管的使用费用由你直接向对应服务商支付。',
    terms: '购买条款',
    termsBody:
      'Aster 提供可下载的 Model Chat 源码与部署说明 ZIP。源码使用压缩包内附的 MIT 许可。Creem 处理一次性订单，并在客户门户提供 ZIP 下载。部署环境和模型账号由买家自行管理。',
    privacy: '隐私政策',
    privacyBody:
      '商品页未使用广告或分析脚本。网站托管方处理正常访问请求。通过邮件联系客服时，Aster 使用你主动提供的邮箱和信息来回复和处理请求。Creem 按其隐私政策处理结账、订单和付款信息。如果你使用在线 Demo，Google 会向 Aster 提供你的姓名、邮箱、头像和账号标识。Demo 使用这些信息和登录令牌创建账号、管理访问权限，并用会话 Cookie 保持登录。账号和会话存储在 Cloudflare。发送消息时，提示词和相关对话上下文会发送给你选用的 Cloudflare Workers AI 模型以生成回复。你可以在 Demo 中删除单个会话，也可以发邮件至 support@iamwilllee.com 申请删除账号及关联数据。',
    refunds: '退款与取消',
    refundsBody:
      '如遇重复扣款、无法下载或实际文件与描述存在实质差异，请联系支持邮箱，附订单号和问题说明。Aster 会核查并协助解决，符合条件的退款通过 Creem 处理。请勿通过邮件发送银行卡信息。本商品为一次性购买，没有续订。适用的消费者权利不受影响。',
    contact: '联系支持',
    contactBody: '下载、按说明部署、订单和退款问题均可联系 Aster。',
    skip: '跳转到内容',
  },
}

export const modelChatPaths = { en: '/templates/model-chat', zh: '/zh/templates/model-chat' }
export const modelChatEmbedOrigin = 'https://model-chat-demo.iamwilllee.com'
export const modelChatDemoAssets = {
  video: '/assets/model-chat-demo.mp4',
  poster: '/assets/model-chat-demo.jpg',
}

const demo = {
  en: {
    try: 'Try Model Chat',
    embedTitle: 'Model Chat interactive demo',
    embedDescription:
      'Use Google to sign in, then send a message and switch models in the same conversation.',
    open: 'Open in its own tab',
    title: 'See Model Chat running',
    description:
      'This recording shows the app running locally with two Ollama models. Watch Qwen 2.5 stream a reply, switch to Qwen 2.5 Coder in the same conversation, then rename it and reopen it after a reload.',
    download: 'Open the demo video',
    stepsTitle: 'From ZIP to your own chat workspace',
    steps: [
      'Unzip the release. The README explains how to install dependencies, set up the local database and run the app.',
      'Configure model endpoints and the email addresses allowed to use them. Verify sign-in locally and send a message with each configured model.',
      'For a hosted workspace, connect your own Cloudflare Worker, D1 database and email provider. The package includes the database migrations and configuration guide.',
    ],
  },
  zh: {
    try: '在线试用 Model Chat',
    embedTitle: 'Model Chat 互动演示',
    embedDescription: '用 Google 登录后，就能在同一会话里发消息、切换模型。',
    open: '在新标签页打开',
    title: '看 Model Chat 实际运行',
    description:
      '这段录屏使用本机的两个 Ollama 模型。先看 Qwen 2.5 流式回复，再在同一会话切换到 Qwen 2.5 Coder，接着重命名会话，刷新后从历史记录打开。',
    download: '打开演示视频',
    stepsTitle: '从 ZIP 到自己的聊天工作台',
    steps: [
      '解压后按 README 安装依赖、初始化本地数据库并启动应用。',
      '配置模型接口及可使用模型的邮箱。完成本地邮箱验证，再用配置好的模型各发一条消息。',
      '如需上线，连接自己的 Cloudflare Worker、D1 数据库和邮件服务。包内带数据库迁移文件及配置说明。',
    ],
  },
}

function render(locale, origin) {
  const c = content[locale]
  const walkthrough = demo[locale]
  const lang = locale === 'zh' ? 'zh-CN' : 'en'
  const path = modelChatPaths[locale]
  const other = modelChatPaths[locale === 'en' ? 'zh' : 'en']
  const home = locale === 'en' ? '/' : '/zh'
  const embedded = modelChatEmbedOrigin + (locale === 'zh' ? '/zh/demo' : '/demo')
  const footer = [
    ['terms', c.terms],
    ['privacy', c.privacy],
    ['refunds', c.refunds],
    ['contact', c.contact],
  ]
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${c.title} · Aster</title><meta name="description" content="${c.description}"><link rel="canonical" href="${origin}${path}"><link rel="alternate" hreflang="en" href="${origin}${modelChatPaths.en}"><link rel="alternate" hreflang="zh-CN" href="${origin}${modelChatPaths.zh}"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/model-chat.css"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><script src="/app.js" defer></script></head>
<body><a class="skip" href="#main">${c.skip}</a>
<header class="header shell"><a class="brand" href="${home}"><img src="/assets/aster-icon.svg" alt="" width="32" height="32"><span>Aster<span class="dot">.</span></span></a><a class="language" href="${other}" lang="${locale === 'en' ? 'zh-CN' : 'en'}">${locale === 'en' ? '中文' : 'English'}</a></header>
<main id="main" class="shell model-page"><section class="model-hero">
<div><h1>${c.title}</h1><p class="model-heading">${c.hero}</p><p class="model-lead">${c.intro}</p><div class="model-actions"><a class="button primary" href="#try-demo">${walkthrough.try}</a><a class="button outline" href="#download">${c.view}</a></div></div>
<section class="model-offer" aria-label="${c.purchase}"><p>${c.purchase}</p><strong>${price}</strong><p>${c.delivery}</p><div class="model-checkout"><a class="button primary" href="${modelChatCheckoutUrl}">${c.checkout}</a></div></section></section>
<section class="model-showcase" aria-labelledby="demo"><div><h2 id="demo">${walkthrough.title}</h2><p id="demo-description">${walkthrough.description}</p><a href="${modelChatDemoAssets.video}">${walkthrough.download}</a></div><video controls playsinline preload="none" width="1280" height="800" poster="${modelChatDemoAssets.poster}" aria-labelledby="demo" aria-describedby="demo-description"><source src="${modelChatDemoAssets.video}" type="video/mp4"></video></section>
<section class="model-section model-embed" id="try-demo"><h2>${walkthrough.try}</h2><p>${walkthrough.embedDescription}</p><a href="${embedded}" target="_blank" rel="noopener">${walkthrough.open}</a><iframe src="${embedded}" title="${walkthrough.embedTitle}" loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-top-navigation-by-user-activation" referrerpolicy="strict-origin"></iframe></section>
<section class="model-section" id="download"><h2>${c.included}</h2><p><code>${modelChatReleaseZip}</code></p><div class="model-deliverables">${c.deliverables.map(([heading, text]) => `<article><h3>${heading}</h3><p>${text}</p></article>`).join('')}</div><h3>${c.requirements}</h3><p>${c.setup}</p><div class="model-section"><h3>${walkthrough.stepsTitle}</h3><ol class="model-steps">${walkthrough.steps.map((step) => `<li>${step}</li>`).join('')}</ol></div><div class="model-section" id="payment"><h3>${c.checkoutHeading}</h3><dl class="model-payment-methods"><div><dt>Creem</dt><dd>${c.checkoutDetails}</dd></div></dl></div></section>
<div class="model-policies">${[
    ['terms', c.terms, c.termsBody],
    ['privacy', c.privacy, c.privacyBody],
    ['refunds', c.refunds, c.refundsBody],
    ['contact', c.contact, c.contactBody],
  ]
    .map(
      ([id, heading, paragraph]) =>
        `<section id="${id}"><h2>${heading}</h2><p>${paragraph}</p>${id === 'contact' ? `<a href="mailto:${seller.email}">${seller.email}</a>` : ''}</section>`,
    )
    .join('')}</div></main>
<footer class="shell footer model-footer"><a class="brand" href="${home}">${seller.name}<span class="dot">.</span></a><div>${footer.map(([id, title]) => `<a href="#${id}">${title}</a>`).join('')}</div></footer></body></html>`
}

export function buildModelChat({ output, origin }) {
  for (const [locale, path] of Object.entries(modelChatPaths)) {
    const target = resolve(output, path.slice(1), 'index.html')
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, render(locale, origin))
  }
}
