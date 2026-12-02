import assert from 'node:assert/strict'
import { test } from 'node:test'
import { htmlToText, parseEmail } from '../src/mime.js'

const toBytes = text => new TextEncoder().encode(text)

test('解析最简单的 text/plain quoted-printable 中文', () => {
  const raw = [
    'From: me@example.com',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: quoted-printable',
    '',
    '=E4=BD=A0=E5=A5=BD=EF=BC=8C=E8=BF=99=E6=98=AF=E5=9B=9E=E7=AD=94',
  ].join('\r\n')

  const mail = parseEmail(toBytes(raw))
  assert.equal(mail.plainText, '你好，这是回答')
})

test('解析 multipart/alternative（text/plain base64 优先）', () => {
  const plain = '你好看这是回答'
  const base64 = btoa(String.fromCharCode(...toBytes(plain)))

  const raw = [
    'From: me@example.com',
    'Content-Type: multipart/alternative; boundary="00abc000"',
    '',
    '--00abc000',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    base64,
    '',
    '--00abc000',
    'Content-Type: text/html; charset="UTF-8"',
    '',
    '<div>你好看这是回答</div>',
    '',
    '--00abc000--',
    '',
  ].join('\r\n')

  const mail = parseEmail(toBytes(raw))
  assert.equal(mail.plainText, '你好看这是回答')
})

test('只有 HTML 时退化为纯文本', () => {
  const raw = [
    'Content-Type: text/html; charset=UTF-8',
    '',
    '<p>第一行</p><p>第二行</p>',
  ].join('\r\n')

  const mail = parseEmail(toBytes(raw))
  assert.equal(mail.text, '')
  assert.match(mail.plainText, /第一行/)
  assert.match(mail.plainText, /第二行/)
})

test('multipart/mixed 里嵌套 multipart/alternative', () => {
  const inner = [
    '--in1',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: quoted-printable',
    '',
    '=E7=AD=94=E6=A1=88',
    '--in1--',
  ].join('\r\n')

  const raw = [
    'Content-Type: multipart/mixed; boundary="out1"',
    '',
    '--out1',
    'Content-Type: multipart/alternative; boundary="in1"',
    '',
    inner,
    '',
    '--out1',
    'Content-Type: application/octet-stream',
    'Content-Transfer-Encoding: base64',
    '',
    'AAAA',
    '--out1--',
  ].join('\r\n')

  assert.equal(parseEmail(toBytes(raw)).plainText, '答案')
})

test('头部折行与 charset 大小写', () => {
  const raw = [
    'Content-Type: text/plain;',
    ' charset=GBK',
    'Content-Transfer-Encoding: 7bit',
    '',
    'plain ascii',
  ].join('\r\n')

  assert.equal(parseEmail(toBytes(raw)).plainText, 'plain ascii')
})

test('quoted-printable 软换行被移除', () => {
  const raw = [
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: quoted-printable',
    '',
    'abc=\r\ndef',
  ].join('\r\n')

  assert.equal(parseEmail(toBytes(raw)).plainText, 'abcdef')
})

test('htmlToText 去掉标签与实体', () => {
  assert.equal(htmlToText('<p>a &amp; b</p><br><span>c</span>'), 'a & b\n\nc')
})
