/**
 * 纯函数工具：剥离邮件引用、生成问答页 markdown。
 * 不依赖 Worker 运行时，方便用 node 直接跑测试。
 */

/** 把邮件正文里的引用部分切掉，只留下站长自己写的内容 */
export function stripQuoted(text = '') {
  let body = String(text).replace(/\r\n?/g, '\n')

  const cutPatterns = [
    /^On .+wrote:\s*$/im,
    /^在.+写道[:：]\s*$/im,
    /^在.+，.+写道[:：]\s*$/im,
    /^-{2,}\s*Original Message\s*-{2,}\s*$/im,
    /^发件人[:：].*$/im,
    /^From:\s.+$/im,
    /^_{10,}\s*$/m,
  ]

  for (const pattern of cutPatterns) {
    const match = pattern.exec(body)
    if (match)
      body = body.slice(0, match.index)
  }

  body = body
    .split('\n')
    .filter(line => !line.trimStart().startsWith('>'))
    .join('\n')

  return body.replace(/\n{3,}/g, '\n\n').trim()
}

/** 标题取提问前 18 个字符，去掉换行 */
export function titleFromQuestion(text = '') {
  const flat = String(text).replace(/\s+/g, ' ').trim()
  const chars = Array.from(flat)
  return chars.length > 18 ? `${chars.slice(0, 18).join('')}…` : flat
}

/** YAML 双引号标量（JSON 字符串在 YAML 里是合法的双引号标量） */
export function yamlString(value = '') {
  return JSON.stringify(String(value))
}

/** 把多行文本写成 YAML 块标量内容（缩进两格） */
export function yamlBlock(text = '') {
  return String(text)
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(line => (line.length ? `  ${line}` : ''))
    .join('\n')
}

/**
 * 生成问答页 markdown。
 * 放在 pages/posts/ 下，layout 用 qa，分类归到「提问箱」。
 */
export function buildPostMarkdown({ id, asker, askedAt, answeredAt, question, answer }) {
  // 页面头部已经有「提问箱」，卡片上也标了「提问」，标题里不再重复加前缀
  const title = titleFromQuestion(question)
  const description = Array.from(String(question).replace(/\s+/g, ' ').trim()).slice(0, 80).join('')

  return `---
title: ${yamlString(title)}
description: ${yamlString(description)}
date: ${yamlString(askedAt)}
updated: ${yamlString(answeredAt)}
time_warning: false
categories:
  - 提问箱
tags:
  - 提问箱
layout: qa
asker: ${yamlString(asker || '匿名')}
question: |
${yamlBlock(question)}
---

<AskQuestionCard />

${String(answer).trim()}
`
}

/** UTF-8 安全的 base64，用于 GitHub Contents API */
export function toBase64(text) {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (const byte of bytes)
    binary += String.fromCharCode(byte)
  return btoa(binary)
}
