/**
 * askbox-worker
 *
 * 职责一（fetch）：接收站点表单 → 发一封带卡片的通知邮件给站长。
 * 职责二（email）：站长回复那封邮件 → 解析出回答 → 提交 markdown 到仓库 → 触发 Pages 构建。
 *
 * 免费额度说明：
 *  - 发信只发到「已验证的目的地地址」（站长自己的邮箱），免费且不占额度；
 *  - 入站邮件由 Email Routing 处理，不限额；
 *  - 不给访客回信（任意收件人需要 Workers 付费版）。
 */
import { buildEmailHtml, buildEmailText } from './card.js'
import { commitAnswerFile } from './github.js'
import { buildPostMarkdown, stripQuoted, toBase64, titleFromQuestion } from './markdown.js'
import { htmlToText, parseEmail } from './mime.js'

const CONTENT_MAX = 1000
const NAME_MAX = 24
const CONTACT_MAX = 80
const MAX_URLS = 3
const ID_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'

// ---------- 小工具 ----------

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...headers,
    },
  })
}

/**
 * 给已有响应补上 CORS 头。
 * 注意：new Response() 的 headers 是只读的（guard: response），只能重建一个。
 */
function withCors(response, cors) {
  if (!cors || !Object.keys(cors).length)
    return response

  const headers = new Headers(response.headers)
  for (const [key, value] of Object.entries(cors))
    headers.set(key, value)

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(item => item.trim().replace(/\/$/, ''))
    .filter(Boolean)
}

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin')
  if (!origin)
    return {}

  if (!allowedOrigins(env).includes(origin))
    return { 'Vary': 'Origin' }

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600',
    'Vary': 'Origin',
  }
}

function newId(length = 8) {
  const bytes = crypto.getRandomValues(new Uint8Array(length))
  return Array.from(bytes, byte => ID_ALPHABET[byte % ID_ALPHABET.length]).join('')
}

async function hashIp(ip = '') {
  const data = new TextEncoder().encode(`askbox|${ip}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('').slice(0, 16)
}

/** 清理文本：去控制字符、压缩空行、去首尾空白、截断 */
function normalizeText(input, maxLength) {
  if (typeof input !== 'string')
    return ''

  return input
    .replace(/\r\n?/g, '\n')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\n{4,}/g, '\n\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
    .slice(0, maxLength)
}

function countUrls(text) {
  const matches = text.match(/https?:\/\/|www\./gi)
  return matches ? matches.length : 0
}

async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET)
    return { ok: true, skipped: true }
  if (!token || typeof token !== 'string')
    return { ok: false }

  try {
    const form = new FormData()
    form.append('secret', env.TURNSTILE_SECRET)
    form.append('response', token)
    if (ip)
      form.append('remoteip', ip)
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })
    const data = await res.json()
    return { ok: Boolean(data.success) }
  }
  catch {
    // Turnstile 故障时放行，靠蜜罐和限流兜底
    return { ok: true, degraded: true }
  }
}

async function sendOwnerMail(env, payload) {
  const { headers, ...rest } = payload
  const base = { from: env.FROM_EMAIL, to: env.OWNER_EMAIL, ...rest }

  if (!headers)
    return await env.EMAIL.send(base)

  try {
    return await env.EMAIL.send({ ...base, headers })
  }
  catch (error) {
    // 某些账号版本不支持自定义头，去掉头再发一次
    console.warn('自定义头失败，降级重发', error)
    return await env.EMAIL.send(base)
  }
}

async function notifyFailure(env, reason, extra = {}) {
  try {
    await sendOwnerMail(env, {
      subject: '⚠️ 提问箱：这次回复没能自动发布',
      text: [
        '自动发布失败了，回答没有写进仓库。',
        '',
        `原因：${reason}`,
        extra.id ? `提问编号：#${extra.id}` : '',
        extra.excerpt ? `\n你写的内容：\n${extra.excerpt.slice(0, 600)}` : '',
        '',
        '处理完可以再回复一次原邮件，或者手动补到仓库里。',
      ].filter(Boolean).join('\n'),
    })
  }
  catch (error) {
    console.error('失败通知也没发出去', error)
  }
}

// ---------- 限流（KV） ----------

async function rateLimited(env, ipHash) {
  const kv = env.ASKBOX_KV
  const now = Date.now()
  const minuteKey = `rl:m:${ipHash}`
  const hourKey = `rl:h:${ipHash}:${Math.floor(now / 3_600_000)}`
  const dayKey = `rl:d:${ipHash}:${Math.floor(now / 86_400_000)}`

  if (await kv.get(minuteKey))
    return { limited: true, retryAfter: 60 }

  const hourCount = Number(await kv.get(hourKey) || 0)
  if (hourCount >= 6)
    return { limited: true, retryAfter: 600 }

  const dayCount = Number(await kv.get(dayKey) || 0)
  if (dayCount >= 20)
    return { limited: true, retryAfter: 3600 }

  // KV 的 expirationTtl 最小 60 秒
  await Promise.all([
    kv.put(minuteKey, '1', { expirationTtl: 60 }),
    kv.put(hourKey, String(hourCount + 1), { expirationTtl: 3600 }),
    kv.put(dayKey, String(dayCount + 1), { expirationTtl: 86400 }),
  ])

  return { limited: false }
}

// ---------- 请求处理 ----------

async function handleAsk(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || '0.0.0.0'
  const ipHash = await hashIp(ip)

  let body
  try {
    body = await request.json()
  }
  catch {
    return json({ ok: false, code: 'invalid_body', message: '请求格式不对。' }, 400)
  }

  if (body && typeof body.website === 'string' && body.website.trim() !== '')
    return json({ ok: true }, 201)

  const content = normalizeText(body?.content, CONTENT_MAX)
  const name = normalizeText(body?.name, NAME_MAX)
  const contact = normalizeText(body?.contact, CONTACT_MAX)

  if (Array.from(content).length < 2)
    return json({ ok: false, code: 'content_too_short', message: '问题内容太短了，至少写 2 个字。' }, 400)
  if (countUrls(content) > MAX_URLS)
    return json({ ok: false, code: 'too_many_links', message: '链接太多了，精简一下再发。' }, 400)

  const turnstile = await verifyTurnstile(env, body?.turnstileToken, ip)
  if (!turnstile.ok)
    return json({ ok: false, code: 'turnstile_failed', message: '人机验证没通过，刷新页面再试一次。' }, 400)

  const limited = await rateLimited(env, ipHash)
  if (limited.limited) {
    const seconds = limited.retryAfter
    return json({
      ok: false,
      code: 'rate_limited',
      message: seconds >= 60 ? `提交太频繁了，请 ${Math.ceil(seconds / 60)} 分钟后再试。` : `提交太快了，请 ${seconds} 秒后再试。`,
      retryAfter: seconds,
    }, 429, { 'Retry-After': String(seconds) })
  }

  const id = newId()
  const createdAt = new Date().toISOString()

  await env.ASKBOX_KV.put(`q:${id}`, JSON.stringify({
    id,
    content,
    name,
    contact,
    createdAt,
    ipHash,
    status: 'new',
  }))

  const siteUrl = env.SITE_URL || 'https://mikotossd.net'
  const payload = { id, content, name, contact, createdAt, siteUrl }

  try {
    await sendOwnerMail(env, {
      subject: `📬 新提问 · ${name || '匿名'}：${titleFromQuestion(content)}`,
      html: buildEmailHtml(payload),
      text: buildEmailText(payload),
      replyTo: `reply+${id}@${env.REPLY_DOMAIN}`,
      headers: { 'Message-ID': `<ask-${id}@${env.REPLY_DOMAIN}>` },
    })
  }
  catch (error) {
    console.error('发信失败', error)
    return json({
      ok: false,
      code: 'mail_failed',
      message: '提问已经记下，但通知邮件没发出去，请直接用页面右下角方式联系我。',
      ...(env.DEBUG === '1' ? { detail: `${error?.name || 'Error'}: ${error?.message || String(error)}` } : {}),
    }, 502)
  }

  return json({ ok: true }, 201)
}

function handleHealth(env) {
  return json({ ok: true, service: 'askbox-worker', time: new Date().toISOString() }, 200, {
    'Access-Control-Allow-Origin': '*',
  })
}

/** 前端启动时拉取：字数上限 + 可选的 Turnstile site key */
function handleConfig(env) {
  return json({
    ok: true,
    contentMax: CONTENT_MAX,
    nameMax: NAME_MAX,
    contactMax: CONTACT_MAX,
    turnstileSiteKey: env.TURNSTILE_SITE_KEY || null,
  }, 200, { 'Cache-Control': 'public, max-age=300' })
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const cors = corsHeaders(request, env)

    if (request.method === 'OPTIONS')
      return new Response(null, { status: 204, headers: cors })

    try {
      if (url.pathname === '/api/ask' && request.method === 'POST')
        return withCors(await handleAsk(request, env), cors)

      if (url.pathname === '/api/health' && request.method === 'GET')
        return handleHealth(env)

      if (url.pathname === '/api/config' && request.method === 'GET')
        return withCors(handleConfig(env), cors)

      if (url.pathname === '/' && request.method === 'GET')
        return new Response('askbox ok\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })

      return json({ ok: false, code: 'not_found', message: '没有这个接口。' }, 404, cors)
    }
    catch (error) {
      console.error('unhandled', error)
      const detail = env.DEBUG === '1'
        ? `${error?.name || 'Error'}: ${error?.message || String(error)}`
        : undefined
      return json({
        ok: false,
        code: 'error',
        message: '服务器开小差了。',
        ...(detail ? { detail } : {}),
      }, 500, cors)
    }
  },

  async email(message, env) {
    const owner = String(env.OWNER_EMAIL || '').toLowerCase()
    const sender = String(message.from || '').toLowerCase()

    if (sender !== owner) {
      console.log('忽略非站长回信', sender, '->', message.to)
      return
    }

    const raw = await new Response(message.raw).arrayBuffer()
    const mail = parseEmail(raw)

    let id = (message.to.match(/reply\+([a-z0-9]{4,16})@/i) || [])[1]
    if (!id) {
      const references = [
        message.headers.get('references'),
        message.headers.get('in-reply-to'),
        mail.references,
      ].filter(Boolean).join(' ')
      id = (references.match(/ask-([a-z0-9]{4,16})@/i) || [])[1]
    }

    if (!id)
      return notifyFailure(env, '邮件里找不到提问编号（Reply-To 或 References 都没有 ask-<id>）')

    const stored = await env.ASKBOX_KV.get(`q:${id}`, 'json')
    if (!stored)
      return notifyFailure(env, 'KV 里找不到这条提问，可能已经被清理', { id })

    const answerText = stripQuoted(mail.text || htmlToText(mail.html || ''))
    if (Array.from(answerText).length < 2)
      return notifyFailure(env, '回复内容为空（可能整封都是引用）', { id, excerpt: answerText })

    const answeredAt = new Date().toISOString()
    const markdown = buildPostMarkdown({
      id,
      asker: stored.name || '匿名',
      askedAt: stored.createdAt,
      answeredAt,
      question: stored.content,
      answer: answerText,
    })

    try {
      const commitUrl = await commitAnswerFile(env, {
        path: `pages/posts/ask-${id}.md`,
        content: toBase64(markdown),
        message: `feat(askbox): 回答提问 #${id}`,
      })
      console.log('已提交', commitUrl)

      await env.ASKBOX_KV.put(`q:${id}`, JSON.stringify({
        ...stored,
        status: 'answered',
        answeredAt,
        answer: answerText.slice(0, 4000),
      }))
    }
    catch (error) {
      console.error('提交失败', error)
      await notifyFailure(env, error instanceof Error ? error.message : String(error), { id, excerpt: answerText })
    }
  },
}
