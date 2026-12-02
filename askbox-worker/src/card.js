/**
 * 通知邮件里的「问题卡片」。
 * 颜色和内边距照搬站点（Yun 主题）的卡片：白底、1px 描边、12px 圆角、
 * 等宽字体、主色 #3498db。邮件客户端兼容用 table + 内联样式。
 */

const FONT = `'JetBrains Mono','PingFang SC','Microsoft YaHei','Noto Sans SC',Menlo,monospace`

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  }
  catch {
    return iso
  }
}

export function buildEmailHtml({ id, content, name, contact, createdAt, siteUrl }) {
  const asker = name || '匿名'
  const meta = [asker, formatTime(createdAt)].join(' · ')

  return `<!doctype html>
<html lang="zh-CN"><body style="margin:0;padding:0;background:#f6f7f9;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f7f9;padding:32px 16px;">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:${FONT};">

    <tr><td style="padding:0 0 12px;font-size:12px;letter-spacing:0.12em;color:#6b7280;text-transform:uppercase;">
      ASKBOX · 新提问
    </td></tr>

    <tr><td style="background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:24px;box-shadow:0 8px 24px rgba(0,0,0,0.06);">
      <div style="height:2px;background:#3498db;border-radius:2px;width:36px;margin:0 0 16px;"></div>

      <div style="font-size:12px;color:#6b7280;margin:0 0 14px;">
        ${escapeHtml(meta)}
      </div>

      <div style="font-size:16px;line-height:1.8;color:#1f2328;white-space:pre-wrap;word-break:break-word;">${escapeHtml(content)}</div>

      ${contact
        ? `<div style="margin:18px 0 0;padding:10px 12px;border-radius:8px;background:#f6f7f9;font-size:12px;color:#6b7280;">
             联系方式：<span style="color:#1f2328;">${escapeHtml(contact)}</span>
           </div>`
        : ''}
    </td></tr>

    <tr><td style="padding:16px 2px 0;font-size:12px;line-height:1.9;color:#6b7280;">
      <div style="margin:0 0 6px;">直接<b style="color:#1f2328;">回复这封邮件</b>就是回答，回完会自动发布到
        <a href="${escapeHtml(siteUrl)}/ask/" style="color:#3498db;text-decoration:none;">问答页</a>，并触发一次构建。</div>
      <div style="margin:0 0 6px;">引用框里的原文会被自动剥掉，只保留你新写的内容。</div>
      <div>截图上面这张卡片就能直接发推。</div>
    </td></tr>

    <tr><td style="padding:14px 2px 0;font-size:11px;color:#9ca3af;letter-spacing:0.04em;">
      #${escapeHtml(id)}
    </td></tr>

  </table>
</td></tr>
</table>
</body></html>`
}

export function buildEmailText({ id, content, name, contact, createdAt, siteUrl }) {
  return [
    'ASKBOX · 新提问',
    '',
    content,
    '',
    `— ${name || '匿名'} · ${formatTime(createdAt)}`,
    contact ? `联系方式：${contact}` : '',
    '',
    '直接回复这封邮件就是回答，回完会自动发布到站点并触发构建。',
    '引用部分会被自动剥离，只保留你新写的内容。',
    '',
    `#${id}  ${siteUrl}/ask/`,
  ].filter(Boolean).join('\n')
}
