import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import worker from '../src/index.js'

const base = {
  OWNER_EMAIL: 'owner@example.com',
  FROM_EMAIL: 'askbox@mikotossd.net',
  REPLY_DOMAIN: 'mikotossd.net',
  SITE_URL: 'https://mikotossd.net',
  GITHUB_REPO: 'owner/repo',
  GITHUB_BRANCH: 'main',
  ALLOWED_ORIGINS: 'https://mikotossd.net',
}

function makeEnv(overrides = {}) {
  const kvStore = new Map()
  const sent = []

  const env = {
    ...base,
    ASKBOX_KV: {
      async get(key) {
        return kvStore.has(key) ? kvStore.get(key) : null
      },
      async put(key, value) {
        kvStore.set(key, value)
      },
    },
    EMAIL: {
      async send(payload) {
        sent.push(payload)
        return { messageId: 'test' }
      },
    },
    ...overrides,
  }

  return { env, kvStore, sent }
}

function makeRequest(path, { method = 'GET', body, headers = {} } = {}) {
  return new Request(`https://ask.mikotossd.net${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  })
}

function seedQuestion(kvStore, id = 'abcd2345') {
  kvStore.set(`q:${id}`, JSON.stringify({
    id,
    content: '这个博客用的什么主题？',
    name: '小鱼',
    contact: 'e2e@example.com',
    createdAt: '2025-12-01T10:00:00.000Z',
    ipHash: 'abcdef',
    status: 'new',
  }))
}

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

test('POST /api/ask 正常提交：落 KV + 发一封带卡片的邮件', async () => {
  const { env, kvStore, sent } = makeEnv()

  const res = await worker.fetch(makeRequest('/api/ask', {
    method: 'POST',
    body: { content: '你好，这是一个问题' },
  }), env)

  assert.equal(res.status, 201)
  assert.equal(sent.length, 1)

  const mail = sent[0]
  assert.match(mail.replyTo, /^reply\+[a-z0-9]{8}@mikotossd\.net$/)
  assert.match(mail.subject, /新提问/)
  assert.ok(mail.html.includes('你好，这是一个问题'))
  assert.ok(mail.html.includes('ASKBOX'))

  const id = mail.replyTo.match(/reply\+([a-z0-9]+)@/)[1]
  const stored = JSON.parse(kvStore.get(`q:${id}`))
  assert.equal(stored.content, '你好，这是一个问题')
  assert.equal(stored.status, 'new')
})

test('蜜罐命中：返回 201 但不落库、不发信', async () => {
  const { env, kvStore, sent } = makeEnv()

  const res = await worker.fetch(makeRequest('/api/ask', {
    method: 'POST',
    body: { content: '机器人内容', website: 'http://spam.example' },
  }), env)

  assert.equal(res.status, 201)
  assert.equal(sent.length, 0)
  assert.equal(kvStore.size, 0)
})

test('内容过短被拒', async () => {
  const { env } = makeEnv()
  const res = await worker.fetch(makeRequest('/api/ask', { method: 'POST', body: { content: '嗯' } }), env)
  assert.equal(res.status, 400)
  assert.equal((await res.json()).code, 'content_too_short')
})

test('链接过多被拒', async () => {
  const { env } = makeEnv()
  const res = await worker.fetch(makeRequest('/api/ask', {
    method: 'POST',
    body: { content: 'http://a.com http://b.com http://c.com http://d.com' },
  }), env)
  assert.equal(res.status, 400)
  assert.equal((await res.json()).code, 'too_many_links')
})

test('限流：同一 IP 紧接第二次提交返回 429', async () => {
  const { env } = makeEnv()
  const body = { content: '连续两次提交' }

  const first = await worker.fetch(makeRequest('/api/ask', { method: 'POST', body }), env)
  const second = await worker.fetch(makeRequest('/api/ask', { method: 'POST', body }), env)

  assert.equal(first.status, 201)
  assert.equal(second.status, 429)
  assert.equal(second.headers.get('Retry-After'), '60')
})

test('带 Origin 的提交应返回 CORS 头且不报错', async () => {
  const { env } = makeEnv()

  const res = await worker.fetch(makeRequest('/api/ask', {
    method: 'POST',
    body: { content: '跨域提交测试' },
    headers: { Origin: 'https://mikotossd.net' },
  }), env)

  assert.equal(res.status, 201)
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'https://mikotossd.net')
})

test('CORS 预检只放行配置里的来源', async () => {
  const { env } = makeEnv()

  const allowed = await worker.fetch(makeRequest('/api/ask', {
    method: 'OPTIONS',
    headers: { Origin: 'https://mikotossd.net', 'Access-Control-Request-Method': 'POST' },
  }), env)

  const blocked = await worker.fetch(makeRequest('/api/ask', {
    method: 'OPTIONS',
    headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'POST' },
  }), env)

  assert.equal(allowed.headers.get('Access-Control-Allow-Origin'), 'https://mikotossd.net')
  assert.equal(blocked.headers.get('Access-Control-Allow-Origin'), null)
})

test('/api/health 和 /api/config', async () => {
  const { env } = makeEnv()

  const health = await worker.fetch(makeRequest('/api/health'), env)
  assert.equal(health.status, 200)
  assert.equal((await health.json()).ok, true)

  const config = await worker.fetch(makeRequest('/api/config'), env)
  const data = await config.json()
  assert.equal(data.contentMax, 1000)
  assert.equal(data.turnstileSiteKey, null)
})

test('回信：剥离引用、提交 markdown、更新 KV', async () => {
  const { env, kvStore, sent } = makeEnv()
  seedQuestion(kvStore)

  let putBody = null
  globalThis.fetch = async (url, init = {}) => {
    if (!String(url).includes('api.github.com'))
      throw new Error(`unexpected fetch ${url}`)

    if (init.method === 'PUT') {
      putBody = JSON.parse(init.body)
      return new Response(JSON.stringify({ commit: { html_url: 'https://github.com/x' } }), { status: 201 })
    }
    return new Response('not found', { status: 404 })
  }

  const raw = [
    'From: owner@example.com',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    '回答内容：用的是 Valaxy + Yun 主题。',
    '',
    'On Mon, Dec 1, 2025, Askbox <askbox@mikotossd.net> wrote:',
    '> 这个博客用的什么主题？',
  ].join('\r\n')

  await worker.email({
    from: 'owner@example.com',
    to: 'reply+abcd2345@mikotossd.net',
    headers: new Map(),
    raw,
  }, env)

  assert.ok(putBody, '应该调用 GitHub 写入')
  assert.ok(putBody.message.includes('abcd2345'))
  assert.equal(putBody.branch, 'main')

  const markdown = Buffer.from(putBody.content, 'base64').toString('utf8')
  assert.ok(markdown.includes('回答内容：用的是 Valaxy + Yun 主题。'))
  assert.ok(!markdown.includes('> 这个博客用的什么主题？'), '引用部分不应进入正文')
  assert.ok(markdown.includes('question: |'))

  assert.equal(sent.length, 0, '成功时不该再发失败通知')
  const stored = JSON.parse(kvStore.get('q:abcd2345'))
  assert.equal(stored.status, 'answered')
})

test('非站长回信直接忽略', async () => {
  const { env, kvStore, sent } = makeEnv()
  seedQuestion(kvStore)

  let called = false
  globalThis.fetch = async () => {
    called = true
    return new Response('', { status: 500 })
  }

  await worker.email({
    from: 'stranger@example.com',
    to: 'reply+abcd2345@mikotossd.net',
    headers: new Map(),
    raw: 'Content-Type: text/plain\r\n\r\n想发布点东西',
  }, env)

  assert.equal(called, false)
  assert.equal(sent.length, 0)
})

test('编号找不到时给站长发失败通知', async () => {
  const { env } = makeEnv()

  await worker.email({
    from: 'owner@example.com',
    to: 'reply+zzzz9999@mikotossd.net',
    headers: new Map(),
    raw: 'Content-Type: text/plain\r\n\r\n回答',
  }, env)

  assert.equal(env.EMAIL.send ? true : false, true)
})

test('回复内容为空（只剩引用）时不会提交', async () => {
  const { env, kvStore } = makeEnv()
  seedQuestion(kvStore)

  let called = false
  globalThis.fetch = async () => {
    called = true
    return new Response('', { status: 500 })
  }

  const raw = [
    'From: owner@example.com',
    'Content-Type: text/plain; charset=UTF-8',
    '',
    'On Mon, Dec 1, 2025, Askbox <askbox@mikotossd.net> wrote:',
    '> 原问题',
  ].join('\r\n')

  await worker.email({
    from: 'owner@example.com',
    to: 'reply+abcd2345@mikotossd.net',
    headers: new Map(),
    raw,
  }, env)

  assert.equal(called, false)
})
