/**
 * 极简 MIME 解析（零依赖）。
 *
 * 只做提问箱回复邮件需要的事：解析头部、递归拆 multipart、
 * 解 base64 / quoted-printable、按 charset 解码，最后取出 text/plain（退而求其次用 HTML 转文本）。
 * 目标场景是常见邮件客户端（Gmail、Outlook、Apple Mail）的回复。
 */

const textDecoderCache = new Map()

function toBinaryString(input) {
  if (typeof input === 'string')
    return input

  const bytes = new Uint8Array(input)
  let out = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize)
    out += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize))
  return out
}

function decodeCharset(binary, charset) {
  const label = (charset || 'utf-8').toLowerCase().replace(/["']/g, '')
  let decoder = textDecoderCache.get(label)
  if (!decoder) {
    try {
      decoder = new TextDecoder(label)
    }
    catch {
      decoder = new TextDecoder('utf-8')
    }
    textDecoderCache.set(label, decoder)
  }

  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1)
    bytes[i] = binary.charCodeAt(i) & 0xFF

  try {
    return decoder.decode(bytes)
  }
  catch {
    return binary
  }
}

function decodeQuotedPrintable(binary) {
  return binary
    .replace(/=\r?\n/g, '')
    .replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(Number.parseInt(hex, 16)))
}

function decodeBase64(binary) {
  const clean = binary.replace(/[^A-Za-z0-9+/=]/g, '')
  try {
    return atob(clean)
  }
  catch {
    return binary
  }
}

function parseHeaders(rawHeaders) {
  const headers = new Map()
  // 折行：以空白开头的行接到上一行
  const unfolded = rawHeaders.replace(/\r?\n[ \t]+/g, ' ')

  for (const line of unfolded.split(/\r?\n/)) {
    if (!line)
      continue
    const colon = line.indexOf(':')
    if (colon < 1)
      continue
    const name = line.slice(0, colon).trim().toLowerCase()
    const value = line.slice(colon + 1).trim()
    if (headers.has(name))
      headers.set(name, `${headers.get(name)}, ${value}`)
    else
      headers.set(name, value)
  }

  return headers
}

function parseContentType(value = '') {
  const [type, ...rest] = value.split(';')
  const params = {}

  for (const part of rest) {
    const eq = part.indexOf('=')
    if (eq < 1)
      continue
    const key = part.slice(0, eq).trim().toLowerCase()
    let val = part.slice(eq + 1).trim()
    if (val.startsWith('"') && val.endsWith('"'))
      val = val.slice(1, -1)
    params[key] = val
  }

  return { type: type.trim().toLowerCase() || 'text/plain', params }
}

function splitHeaderBody(raw) {
  const match = /\r?\n\r?\n/.exec(raw)
  if (!match)
    return { headerBlock: raw, body: '' }
  return {
    headerBlock: raw.slice(0, match.index),
    body: raw.slice(match.index + match[0].length),
  }
}

function htmlToText(html = '') {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|tr|li|h\d)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, '\'')
    .replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function decodeBody(body, headers) {
  const encoding = (headers.get('content-transfer-encoding') || '').toLowerCase()
  if (encoding.includes('base64'))
    return decodeBase64(body)
  if (encoding.includes('quoted-printable'))
    return decodeQuotedPrintable(body)
  return body
}

/**
 * 递归解析一个 MIME 实体。
 * 返回 { text, html } 或 null。
 */
function parseEntity(headers, body, depth = 0) {
  if (depth > 6)
    return null

  const contentType = parseContentType(headers.get('content-type') || 'text/plain')
  const decoded = decodeBody(body, headers)

  if (contentType.type.startsWith('multipart/')) {
    const boundary = contentType.params.boundary
    if (!boundary)
      return null

    const parts = []
    const segments = decoded.split(`--${boundary}`)

    for (const segment of segments.slice(1)) {
      if (segment.startsWith('--'))
        break
      // 紧贴 boundary 的 CRLF 属于分隔符，不属于正文
      const part = segment.replace(/^\r?\n/, '').replace(/\r?\n$/, '')
      const { headerBlock, body: partBody } = splitHeaderBody(part)
      const parsed = parseEntity(parseHeaders(headerBlock), partBody, depth + 1)
      if (parsed)
        parts.push(parsed)
    }

    const plain = parts.find(p => p.text)
    const html = parts.find(p => p.html)
    return {
      text: plain?.text || '',
      html: html?.html || '',
    }
  }

  const charset = contentType.params.charset || 'utf-8'
  const isPlain = contentType.type === 'text/plain' || contentType.type === 'text/calendar'
  const isHtml = contentType.type === 'text/html'

  if (isPlain)
    return { text: decodeCharset(decoded, charset), html: '' }
  if (isHtml)
    return { text: '', html: decodeCharset(decoded, charset) }

  return null
}

/**
 * 解析整封邮件。
 * @param {ArrayBuffer|Uint8Array|string} input 原始邮件
 * @returns {{ text: string, html: string }}
 */
export function parseEmail(input) {
  const raw = toBinaryString(input)
  const { headerBlock, body } = splitHeaderBody(raw)
  const parsed = parseEntity(parseHeaders(headerBlock), body)

  if (!parsed)
    return { text: '', html: '' }

  return {
    text: parsed.text || '',
    html: parsed.html || '',
    get plainText() {
      return parsed.text || htmlToText(parsed.html)
    },
  }
}

export { htmlToText }
