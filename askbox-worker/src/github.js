/**
 * 用 GitHub Contents API 提交问答页，push 到 main 后由 Pages 工作流重建站点。
 * 只依赖 fine-grained PAT（单仓库、Contents: Read and write）。
 */
export async function commitAnswerFile(env, { path, content, message }) {
  const api = `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}`
  const headers = {
    'Authorization': `Bearer ${env.GITHUB_TOKEN}`,
    'Accept': 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'askbox-worker',
  }

  let sha
  const existing = await fetch(`${api}?ref=${encodeURIComponent(env.GITHUB_BRANCH)}`, { headers })

  if (existing.ok) {
    sha = (await existing.json()).sha
  }
  else if (existing.status !== 404) {
    throw new Error(`GitHub 读取失败 ${existing.status}`)
  }

  const res = await fetch(api, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message,
      content,
      branch: env.GITHUB_BRANCH,
      ...(sha ? { sha } : {}),
    }),
  })

  if (!res.ok)
    throw new Error(`GitHub 写入失败 ${res.status}: ${(await res.text()).slice(0, 200)}`)

  const data = await res.json()
  return data.commit?.html_url || null
}
