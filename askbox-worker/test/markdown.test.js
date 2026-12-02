import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildEmailHtml, buildEmailText } from '../src/card.js'
import { buildPostMarkdown, stripQuoted, titleFromQuestion, toBase64, yamlBlock } from '../src/markdown.js'

test('stripQuoted 剥掉 Gmail 风格引用', () => {
  const input = [
    '这个问题很好，我这样回答。',
    '',
    'On Mon, Dec 1, 2025 at 7:00 PM Askbox <askbox@mikotossd.net> wrote:',
    '> 原来的提问',
    '> 第二行',
  ].join('\n')

  assert.equal(stripQuoted(input), '这个问题很好，我这样回答。')
})

test('stripQuoted 剥掉中文客户端引用', () => {
  const input = [
    '回答内容',
    '',
    '在 2025年12月1日 19:00，Askbox 写道：',
    '> 提问原文',
  ].join('\n')

  assert.equal(stripQuoted(input), '回答内容')
})

test('stripQuoted 纯引用时返回空串', () => {
  const input = [
    'On Mon, Dec 1, 2025 at 7:00 PM Askbox <askbox@mikotossd.net> wrote:',
    '> 全是被引用的原文',
  ].join('\n')

  assert.equal(stripQuoted(input), '')
})

test('titleFromQuestion 截断到 18 个字符并压平换行', () => {
  assert.equal(titleFromQuestion('短问题'), '短问题')
  assert.equal(titleFromQuestion('一二三四五六七八九十一二三四五六七八九十'), '一二三四五六七八九十一二三四五六七八…')
  assert.equal(titleFromQuestion('有\n换行 的问题'), '有 换行 的问题')
})

test('yamlBlock 保持缩进且空行不留空格', () => {
  assert.equal(yamlBlock('第一行\n\n第三行'), '  第一行\n\n  第三行')
})

test('buildPostMarkdown 生成可用的 frontmatter', () => {
  const md = buildPostMarkdown({
    id: 'abc23456',
    asker: '小鱼',
    askedAt: '2025-12-01T10:00:00.000Z',
    answeredAt: '2025-12-01T12:00:00.000Z',
    question: '这个博客用的什么主题？\n「云」主题吗',
    answer: '用的 Valaxy + Yun 主题。\n\n第二段。',
  })

  assert.match(md, /^---\ntitle: "这个博客用的什么主题？ 「云」主题吗"\n/)
  assert.match(md, /\ndescription: ".+"/)
  assert.match(md, /categories:\n {2}- 提问箱/)
  assert.match(md, /layout: qa/)
  assert.match(md, /asker: "小鱼"/)
  assert.match(md, /question: \|\n {2}这个博客用的什么主题？\n {2}「云」主题吗/)
  assert.ok(md.trimEnd().endsWith('第二段。'))
})

test('buildPostMarkdown 对引号和控制字符安全', () => {
  const md = buildPostMarkdown({
    id: 'x1',
    asker: '',
    askedAt: '2025-12-01T10:00:00.000Z',
    answeredAt: '2025-12-01T12:00:00.000Z',
    question: '他说："你好"\n--- 分隔线',
    answer: '回答',
  })

  assert.match(md, /asker: "匿名"/)
  assert.equal(md.includes('title: "他说：\\"你好\\" --- 分隔线"'), true)
})

test('toBase64 处理中文', () => {
  const decoded = atob(toBase64('中文 abc'))
  const bytes = Uint8Array.from(decoded, c => c.charCodeAt(0))
  assert.equal(new TextDecoder().decode(bytes), '中文 abc')
})

test('邮件 HTML 会转义用户内容且包含卡片结构', () => {
  const html = buildEmailHtml({
    id: 'abc23456',
    content: '<script>alert(1)</script> 提问',
    name: '小鱼',
    contact: 'e2e@example.com',
    createdAt: '2025-12-01T10:00:00.000Z',
    siteUrl: 'https://mikotossd.net',
  })

  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'))
  assert.ok(!html.includes('<script>alert(1)'))
  assert.ok(html.includes('ASKBOX'))
  assert.ok(html.includes('#abc23456'))
  assert.ok(html.includes('回复这封邮件'))
})

test('邮件纯文本带编号与联系方式', () => {
  const text = buildEmailText({
    id: 'abc23456',
    content: '提问',
    name: '',
    contact: 'e2e@example.com',
    createdAt: '2025-12-01T10:00:00.000Z',
    siteUrl: 'https://mikotossd.net',
  })

  assert.ok(text.includes('匿名'))
  assert.ok(text.includes('联系方式：e2e@example.com'))
  assert.ok(text.includes('#abc23456'))
})
