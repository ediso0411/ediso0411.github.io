<script setup>
import { ref, onMounted } from 'vue'

const REPO = 'ediso0411/ediso0411.github.io'
const BRANCH = 'main'
const TOKEN_KEY = 'gh_blog_token'

const token = ref('')
const title = ref('')
const filename = ref('')
const content = ref('')
const busy = ref(false)
const error = ref('')
const result = ref(null)

onMounted(() => {
  token.value = localStorage.getItem(TOKEN_KEY) || ''
})

function toBase64(str) {
  const bytes = new TextEncoder().encode(str)
  let bin = ''
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
  return btoa(bin)
}

function buildPath() {
  const raw = (filename.value.trim() || title.value.trim()).replace(/[\\/:*?"<>|#%]/g, '').replace(/\s+/g, '-')
  const name = raw || `post-${Date.now()}`
  return { name: name.replace(/\.md$/i, ''), path: `docs/posts/${name.replace(/\.md$/i, '')}.md` }
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token.value.trim()}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.headers || {})
    }
  })
  const text = await res.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = text }
  return { ok: res.ok, status: res.status, data }
}

async function publish() {
  error.value = ''
  result.value = null
  if (!token.value.trim()) { error.value = '请先填写 GitHub Token（只需填一次，会保存在本机浏览器）'; return }
  if (!title.value.trim()) { error.value = '请填写文章标题'; return }
  if (!content.value.trim()) { error.value = '请填写文章正文'; return }

  busy.value = true
  try {
    localStorage.setItem(TOKEN_KEY, token.value.trim())
    const { name, path } = buildPath()
    const body = content.value.trim()
    const md = body.startsWith('# ') ? `${body}\n` : `# ${title.value.trim()}\n\n${body}\n`
    const url = `https://api.github.com/repos/${REPO}/contents/${encodeURIComponent(path).replace(/%2F/g, '/')}`

    // 已存在同名文件则带上 sha 覆盖更新
    let sha
    const exist = await api(`${url}?ref=${BRANCH}`)
    if (exist.ok && exist.data && exist.data.sha) sha = exist.data.sha
    else if (!exist.ok && exist.status !== 404) {
      throw new Error(exist.status === 401 ? 'Token 无效或已过期（401）' : `读取仓库失败（${exist.status}）：${exist.data && exist.data.message ? exist.data.message : ''}`)
    }

    const put = await api(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `post: ${sha ? '更新' : '发布'}文章《${title.value.trim()}》`,
        content: toBase64(md),
        branch: BRANCH,
        ...(sha ? { sha } : {})
      })
    })
    if (!put.ok) {
      throw new Error(
        put.status === 401 ? 'Token 无效或已过期（401）'
          : put.status === 403 ? 'Token 没有写入权限（403），请确认勾选了 Contents: Read and write'
            : put.status === 409 ? '文件冲突（409），请重试'
              : `发布失败（${put.status}）：${put.data && put.data.message ? put.data.message : ''}`
      )
    }
    result.value = {
      updated: !!sha,
      name,
      link: `https://ediso0411.github.io/posts/${encodeURIComponent(name)}`
    }
    if (!sha) { title.value = ''; filename.value = ''; content.value = '' }
  } catch (e) {
    error.value = e.message || String(e)
  } finally {
    busy.value = false
  }
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
  token.value = ''
  result.value = null
  error.value = ''
}
</script>

<template>
  <div class="wp">
    <div class="wp-card">
      <h2 class="wp-h">写文章</h2>
      <p class="wp-tip">
        写完点「发布」，内容会直接提交到 GitHub 仓库的 <code>docs/posts/</code>，约 1 分钟后博客自动更新。
        菜单和文章列表会自动生成，不用手动改配置。
      </p>

      <label class="wp-label">GitHub Token（只需填一次，保存在本机浏览器）</label>
      <div class="wp-row">
        <input v-model="token" class="wp-input" type="password" placeholder="github_pat_xxx 或 ghp_xxx" autocomplete="off" />
        <button class="wp-btn ghost" type="button" @click="clearToken">清除</button>
      </div>
      <p class="wp-hint">
        没有 Token？去 GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens 新建一个，
        只授权 <code>ediso0411.github.io</code> 仓库，权限勾选 <b>Contents: Read and write</b> 即可。
      </p>

      <label class="wp-label">文章标题</label>
      <input v-model="title" class="wp-input" placeholder="例如：我的学习笔记" />

      <label class="wp-label">文件名（可选，留空自动用标题）</label>
      <input v-model="filename" class="wp-input" placeholder="例如：my-first-post（不用写 .md）" />

      <label class="wp-label">正文（Markdown，不用写标题，标题会自动加）</label>
      <textarea v-model="content" class="wp-textarea" rows="14" placeholder="正文写在这里，支持 Markdown：&#10;## 二级标题&#10;- 列表&#10;**加粗**&#10;`代码`"></textarea>

      <div class="wp-actions">
        <button class="wp-btn" type="button" :disabled="busy" @click="publish">
          {{ busy ? '发布中…' : '发布文章' }}
        </button>
        <span class="wp-hint" style="margin: 0">同名文件会覆盖更新</span>
      </div>

      <p v-if="error" class="wp-error">{{ error }}</p>
      <div v-if="result" class="wp-ok">
        <p>
          {{ result.updated ? '已更新' : '已发布' }}！GitHub Actions 正在重新构建，约 1 分钟后可访问：
        </p>
        <p><a :href="result.link" target="_blank" rel="noopener">{{ result.link }}</a></p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wp { padding: 8px 0 32px; }
.wp-card {
  max-width: 760px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  padding: 24px 24px 20px;
}
.wp-h { margin: 0 0 8px; font-size: 22px; font-weight: 700; }
.wp-tip { margin: 0 0 18px; color: var(--vp-c-text-2); font-size: 14px; line-height: 1.7; }
.wp-label { display: block; margin: 14px 0 6px; font-size: 14px; font-weight: 600; }
.wp-row { display: flex; gap: 8px; }
.wp-input, .wp-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 14px;
  outline: none;
  transition: border-color .2s;
}
.wp-input:focus, .wp-textarea:focus { border-color: #10a35a; }
.wp-textarea { resize: vertical; line-height: 1.7; font-family: inherit; }
.wp-hint { margin: 6px 0 0; font-size: 12px; color: var(--vp-c-text-3); line-height: 1.7; }
.wp-actions { display: flex; align-items: center; gap: 12px; margin-top: 16px; }
.wp-btn {
  padding: 9px 22px;
  border: none;
  border-radius: 8px;
  background: #10a35a;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.wp-btn:hover { background: #0c8a4b; }
.wp-btn:disabled { opacity: .6; cursor: not-allowed; }
.wp-btn.ghost { background: transparent; border: 1px solid var(--vp-c-divider); color: var(--vp-c-text-2); padding: 9px 14px; }
.wp-error { margin-top: 12px; color: #d03050; font-size: 14px; }
.wp-ok { margin-top: 14px; padding: 12px 14px; border-radius: 8px; background: rgba(16, 163, 90, .1); color: var(--vp-c-text-1); font-size: 14px; }
.wp-ok p { margin: 4px 0; }
.wp-ok a { color: #10a35a; word-break: break-all; }
</style>
