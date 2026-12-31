<script setup>
import { ref, onMounted } from 'vue'
import { marked } from 'marked'

const REPO = 'ediso0411/ediso0411.github.io'

const issues = ref([])
const loading = ref(true)
const error = ref('')
const expanded = ref(null)

marked.setOptions({ gfm: true, breaks: true })

function render(body) {
  return marked.parse(body || '')
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch(
      `https://api.github.com/repos/${REPO}/issues?state=all&per_page=100&sort=created&direction=desc`,
      { headers: { Accept: 'application/vnd.github+json' } }
    )
    if (!res.ok) throw new Error(`GitHub API 返回 ${res.status}`)
    const data = await res.json()
    issues.value = data
      .filter((i) => !i.pull_request)
      .map((i) => ({
        number: i.number,
        title: i.title,
        body: i.body || '',
        state: i.state,
        created: (i.created_at || '').slice(0, 10),
        comments: i.comments,
        labels: (i.labels || []).map((l) =>
          typeof l === 'string' ? { name: l, color: '10a35a' } : { name: l.name, color: l.color }
        ),
        url: i.html_url
      }))
  } catch (e) {
    error.value = e.message || String(e)
  } finally {
    loading.value = false
  }
}

function toggle(n) {
  expanded.value = expanded.value === n ? null : n
}

onMounted(load)
</script>

<template>
  <div class="ib">
    <div class="ib-head">
      <div>
        <h2 class="ib-h">随笔（GitHub Issues）</h2>
        <p class="ib-tip">
          这里实时读取仓库 Issues 里的文章，在 GitHub 上发一条 Issue 后刷新本页就能看到，无需等待部署。
        </p>
      </div>
      <button class="ib-refresh" type="button" :disabled="loading" @click="load">
        {{ loading ? '加载中…' : '刷新' }}
      </button>
    </div>

    <p v-if="error" class="ib-error">加载失败：{{ error }}</p>
    <p v-else-if="loading" class="ib-empty">正在加载 Issue 文章…</p>
    <p v-else-if="!issues.length" class="ib-empty">
      还没有 Issue 文章。去 GitHub 发一条试试：仓库 → Issues → New issue，写完刷新本页即可看到。
    </p>

    <ul v-else class="ib-list">
      <li v-for="it in issues" :key="it.number" class="ib-item" :class="{ open: expanded === it.number }">
        <div class="ib-row" @click="toggle(it.number)">
          <span class="ib-num">#{{ it.number }}</span>
          <span class="ib-title">{{ it.title }}</span>
          <span v-for="l in it.labels" :key="l.name" class="ib-label" :style="{ borderColor: '#' + l.color }">{{ l.name }}</span>
          <span class="ib-date">{{ it.created }}</span>
          <span class="ib-arrow">{{ expanded === it.number ? '收起' : '展开' }}</span>
        </div>
        <div v-if="expanded === it.number" class="ib-body">
          <div class="ib-content" v-html="render(it.body)"></div>
          <div class="ib-foot">
            <a :href="it.url" target="_blank" rel="noopener">在 GitHub 上查看 / 评论（{{ it.comments }}）→</a>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.ib { padding: 8px 0 40px; }
.ib-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 16px; }
.ib-h { margin: 0 0 6px; font-size: 22px; font-weight: 700; }
.ib-tip { margin: 0; font-size: 14px; color: var(--vp-c-text-2); line-height: 1.7; }
.ib-refresh {
  flex: none;
  padding: 7px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
  cursor: pointer;
}
.ib-refresh:hover { border-color: #10a35a; color: #10a35a; }
.ib-refresh:disabled { opacity: .6; cursor: not-allowed; }
.ib-empty { font-size: 14px; color: var(--vp-c-text-3); padding: 24px 0; }
.ib-error { font-size: 14px; color: #d03050; }
.ib-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.ib-item {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  overflow: hidden;
  transition: border-color .2s;
}
.ib-item.open, .ib-item:hover { border-color: #10a35a; }
.ib-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  cursor: pointer;
  user-select: none;
}
.ib-num { flex: none; font-size: 13px; color: var(--vp-c-text-3); font-family: ui-monospace, monospace; }
.ib-title { flex: 1; font-size: 15px; font-weight: 600; color: var(--vp-c-text-1); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ib-label { flex: none; font-size: 12px; padding: 1px 8px; border-radius: 999px; border: 1px solid #10a35a; color: #10a35a; }
.ib-date { flex: none; font-size: 12px; color: var(--vp-c-text-3); }
.ib-arrow { flex: none; font-size: 12px; color: #10a35a; }
.ib-body { border-top: 1px solid var(--vp-c-divider); padding: 16px 18px 12px; background: var(--vp-c-bg); }
.ib-content { font-size: 15px; line-height: 1.8; color: var(--vp-c-text-1); word-break: break-word; }
.ib-content :deep(h1), .ib-content :deep(h2), .ib-content :deep(h3) { margin: 16px 0 8px; font-weight: 700; line-height: 1.4; }
.ib-content :deep(h1) { font-size: 22px; }
.ib-content :deep(h2) { font-size: 19px; }
.ib-content :deep(h3) { font-size: 16px; }
.ib-content :deep(p) { margin: 8px 0; }
.ib-content :deep(ul), .ib-content :deep(ol) { padding-left: 22px; margin: 8px 0; }
.ib-content :deep(li) { margin: 4px 0; }
.ib-content :deep(code) {
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--vp-c-bg-soft);
  font-size: .9em;
}
.ib-content :deep(pre) {
  padding: 12px 14px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  overflow-x: auto;
  margin: 10px 0;
}
.ib-content :deep(pre code) { padding: 0; background: transparent; }
.ib-content :deep(blockquote) {
  margin: 10px 0;
  padding: 4px 12px;
  border-left: 3px solid #10a35a;
  color: var(--vp-c-text-2);
}
.ib-content :deep(img) { max-width: 100%; border-radius: 8px; }
.ib-content :deep(table) { border-collapse: collapse; margin: 10px 0; }
.ib-content :deep(th), .ib-content :deep(td) { border: 1px solid var(--vp-c-divider); padding: 6px 10px; }
.ib-foot { margin-top: 10px; font-size: 13px; }
.ib-foot a { color: #10a35a; }
</style>
