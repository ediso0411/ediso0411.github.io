// 自动扫描 docs/posts 下的文章，生成文章列表页和侧边栏数据
// 写文章只需要在 docs/posts 新建一个 .md 文件即可：
//   - 文件名不用带日期（带日期也行，会优先用文件名里的日期）
//   - 不用写 frontmatter（写了 title/date 会优先使用）
//   - 标题取 frontmatter.title → 正文第一个 # 标题 → 文件名
//   - 日期取 frontmatter.date → 文件名日期前缀 → 该文件首次提交的日期（git）→ 文件修改时间
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const postsDir = path.join(root, 'docs', 'posts')
const outJson = path.join(root, 'docs', '.vitepress', 'posts.json')
const outIndex = path.join(postsDir, 'index.md')

// 取文件在 git 中首次提交的日期，取不到返回空字符串
function gitAddDate(absPath) {
  try {
    const rel = path.relative(root, absPath).replace(/\\/g, '/')
    const out = execSync(`git log --diff-filter=A --format=%as -- "${rel}"`, {
      cwd: root,
      stdio: ['ignore', 'pipe', 'ignore']
    })
      .toString()
      .trim()
      .split(/\r?\n/)
      .filter(Boolean)
    return out.length ? out[out.length - 1] : ''
  } catch {
    return ''
  }
}

const files = fs.readdirSync(postsDir).filter((f) => f.endsWith('.md') && f !== 'index.md')

const posts = files.map((file) => {
  const abs = path.join(postsDir, file)
  const raw = fs.readFileSync(abs, 'utf8').replace(/^\uFEFF/, '')
  const fm = raw.match(/^---\s*([\s\S]*?)---/)
  const meta = {}
  if (fm) {
    for (const line of fm[1].split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_]+)\s*:\s*(.+?)\s*$/)
      if (m) meta[m[1]] = m[2].replace(/^['"]|['"]$/g, '')
    }
  }
  const name = file.replace(/\.md$/, '')
  const dateMatch = name.match(/^(\d{4}-\d{2}-\d{2})/)
  const heading = raw.match(/^#\s+(.+)$/m)
  const date =
    meta.date ||
    (dateMatch ? dateMatch[1] : '') ||
    gitAddDate(abs) ||
    fs.statSync(abs).mtime.toISOString().slice(0, 10)
  const title = meta.title || (heading ? heading[1].trim() : name.replace(/^\d{4}-\d{2}-\d{2}-?/, '') || name)
  return { file: name, date, title }
})

posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)))

fs.writeFileSync(
  outJson,
  JSON.stringify(
    posts.map((p) => ({ text: p.title, link: `/posts/${p.file}`, date: p.date })),
    null,
    2
  ) + '\n',
  'utf8'
)

const rows = posts.map((p) => `| ${p.date} | [${p.title}](/posts/${p.file}) |`).join('\n')
const indexMd = `# 文章列表

> 本页由脚本自动生成：只需在 \`docs/posts/\` 下新建 \`.md\` 文章，菜单和本列表会自动更新。

| 日期 | 文章 |
| --- | --- |
${rows}
`
fs.writeFileSync(outIndex, indexMd, 'utf8')
console.log(`[gen-posts] 共 ${posts.length} 篇文章，已生成 posts.json 与文章列表`)
