# askbox-worker

提问箱的完整链路，全部跑在 Cloudflare 边缘，**没有服务器、没有数据库要维护**。

```
访客在 /ask/ 提交
        │  POST https://ask.mikotossd.net/api/ask
        ▼
   Worker (fetch)
        │  存一条待回答记录到 KV
        │  send_email → 你的 Gmail（带一张可截图发推的卡片）
        ▼
   你在邮箱里直接回复
        │  Reply-To: reply+<id>@mikotossd.net
        ▼
   Email Routing → Worker (email)
        │  剥掉引用、取出编号、从 KV 找回原问题
        │  GitHub Contents API 提交 pages/posts/ask-<id>.md
        ▼
   push 到 main → deploy.yml → Pages 重建
        ▼
   /posts/ask-<id>/ 出现问答页，/ask/ 列表里多一张卡
```

## 免费额度

| 环节 | 说明 |
| --- | --- |
| 入站邮件 | Email Routing，无限量 |
| 发信 | 只发到「已验证的目的地地址」（你自己），**免费且不占额度** |
| KV | 免费额度足够（每条提问约 1KB） |
| Workers | 免费版每天 10 万次请求 |

> 免费版**不能**给访客回信（任意收件人需要 Workers 付费版）。访客留的联系方式仅供你手动回复。

## 部署（3 步）

已经建好的部分（不用重复）：KV namespace `ASKBOX_KV`（id 已写进 `wrangler.toml`）、
Email Routing 已开启并支持子地址、目的地 `xiongzikun0106@gmail.com` 已验证。

```powershell
cd askbox-worker

# 1. 登录（会打开浏览器，选你的账号）
npx --yes wrangler@4 login

# 2. 部署（自动绑定 KV、send_email、自定义域 ask.mikotossd.net）
npx --yes wrangler@4 deploy

# 3. 验证
curl https://ask.mikotossd.net/api/health
```

返回 `{"ok":true,...}` 就说明 Worker 和 DNS 都通了。

### 加 GitHub token（回复自动发布必需）

Worker 需要能往仓库写文件。建一个 **fine-grained PAT**：

- 只选仓库 `mikotossd/my-first-personal-webside`
- Repository permissions → **Contents: Read and write**

然后二选一：

```powershell
npx --yes wrangler@4 secret put GITHUB_TOKEN
```

或者面板：`Workers & Pages → askbox → Settings → Variables and Secrets → Add → Secret`，名字 `GITHUB_TOKEN`。

> 如果 `main` 有分支保护，记得允许这个 token 绕过，否则提交会被拒。

### 收信规则

`reply@mikotossd.net` → Worker `askbox`。这条部署完由主流程用 API 建，或者面板：
`Email Service → Email Routing → Routing rules → 自定义地址 reply@mikotossd.net → 发送到 Worker askbox`。

## 配置项

在 `wrangler.toml` 的 `[vars]` 里（改完重新 deploy）：

| 变量 | 说明 |
| --- | --- |
| `OWNER_EMAIL` | 通知发到哪、以及只接受这个地址的回信 |
| `FROM_EMAIL` | 发件人，必须是 `@mikotossd.net`（路由域） |
| `REPLY_DOMAIN` | 生成 `reply+<id>@` 用的域名 |
| `SITE_URL` | 用于邮件里的链接、OG 描述 |
| `GITHUB_REPO` / `GITHUB_BRANCH` | 提交到哪个仓库、哪个分支 |
| `ALLOWED_ORIGINS` | 允许提交的站点来源，逗号分隔 |

Secrets（`wrangler secret put`）：

| 名字 | 用途 |
| --- | --- |
| `GITHUB_TOKEN` | 提交问答页 |
| `TURNSTILE_SECRET` | 可选，开人机验证 |
| `TURNSTILE_SITE_KEY` | 可选，前端自动显示验证组件 |

## 细节与边界

- **只有你能发布**：Worker 只接受 `from` 等于 `OWNER_EMAIL` 的回信，别人即使知道 `reply+<id>@` 也发不进来。
- **引用自动剥离**：`On ... wrote:`、`在 ... 写道：`、`-----Original Message-----`、`>` 引用行都会被切掉，只留你新写的正文。
- **幂等**：同一封邮件回两次会覆盖同一个 `ask-<id>.md`，不会产生重复页面。
- **失败会告诉你**：解析失败 / KV 里找不到 / GitHub 返回非 2xx，都会再发一封「没能自动发布」的邮件，附原因。
- **限流**：同一 IP 30 秒一次、每小时 6 次、每天 20 次，KV 计数。
- **蜜罐 + 可选 Turnstile**：挡机器人，不打扰真人。

## 排错

| 现象 | 可能原因 |
| --- | --- |
| 提交返回 502 `mail_failed` | 发信绑定失败：确认 `OWNER_EMAIL` 是已验证的目的地地址；免费版只能发这个地址 |
| 收到邮件但回信没发布 | 看 `Workers → askbox → Logs`：`GitHub 401/403` 多半是 token 或分支保护 |
| 回信后收到「没能自动发布」 | 邮件里写了原因；常见是引用剥离后正文为空（只写了签名） |
| 访问 `ask.mikotossd.net` 报 1016/522 | 自定义域没绑上：`wrangler deploy` 输出里应有 `ask.mikotossd.net`，或看 Workers → askbox → Settings → Domains & Routes |
| `send_email` 绑定被拒 | 账号未开通 Email Sending；免费版只能发给已验证目的地，确认目的地状态 |

## 本地测试

```powershell
node --test          # 17 项单测：引用剥离、markdown 生成、邮件卡片、MIME 解析
npx wrangler@4 dev    # 本地起 Worker（需要 .dev.vars 放 GITHUB_TOKEN 等）
```
