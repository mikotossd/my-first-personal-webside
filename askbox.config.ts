/**
 * 提问箱前端配置
 *
 * apiBase：Cloudflare Worker 的地址（自定义域，不需要服务器）。
 * 换域名只需要改这一行，重新构建即可。
 *
 * 本地联调可以用环境变量临时覆盖，不必改文件：
 *   VITE_ASKBOX_API=http://127.0.0.1:8787 pnpm dev
 */
const fromEnv = typeof import.meta !== 'undefined' && import.meta.env
  ? (import.meta.env.VITE_ASKBOX_API as string | undefined)
  : undefined

export const askboxConfig = {
  apiBase: (fromEnv && fromEnv.trim()) || 'https://ask.mikotossd.net',
}
