# Edison 的博客（VitePress + GitHub Pages）

基于 [VitePress](https://vitepress.dev/zh/) 的个人博客，推送到 GitHub 后由 GitHub Actions 自动构建并发布到 GitHub Pages。

## 目录结构

```
blog
├── .github/workflows/deploy.yml   # 自动部署工作流（push 到 main 自动构建发布）
├── package.json
├── README.md
└── docs
    ├── .vitepress
    │   ├── config.mjs             # 站点配置（标题、导航、侧边栏、文章目录）
    │   └── theme/                 # 主题与绿色样式
    ├── public/                    # 静态资源（favicon.svg、images/）
    ├── index.md                   # 首页
    ├── about.md                   # 关于我
    └── posts/
        ├── index.md               # 文章列表（脚本自动生成，不用手动改）
        └── 2026-12-31-hello-world.md
```

## 写一篇新文章（超简单）

1. 在 `docs/posts/` 下新建一个 `.md` 文件，文件名随意，例如 `我的学习笔记.md`
2. 正文用 Markdown 写，**开头写一个 `# 标题` 就行**，不需要写日期和 frontmatter：

```md
# 我的学习笔记

正文……
```

3. 提交并推送，GitHub Actions 会自动发布（菜单、文章列表、日期全自动生成）：

```bash
git add .
git commit -m "post: 新增文章 我的学习笔记"
git push
```

> 自动规则：标题取 `# 标题`（或 frontmatter 的 `title`，都没有就用文件名）；日期取 frontmatter 的 `date` → 文件名里的 `YYYY-MM-DD` 前缀 → 该文件首次提交的日期。
> 想手动指定也可以在开头加 frontmatter：`---` 换行 `title: 标题` 换行 `date: 2026-01-01` 换行 `---`。
> 本地预览（可选）：`npm run docs:dev`，打开 http://localhost:5174 。

## 首次部署（只需做一次）

1. 在 GitHub 新建公开仓库 **`ediso0411.github.io`**（不要勾选 README / .gitignore / license）
2. 本地仓库已关联远程并推送 `main` 分支
3. 打开仓库 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**
4. 推送后到仓库 **Actions** 标签查看 `Deploy VitePress site to Pages` 运行成功
5. 访问：https://ediso0411.github.io

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run docs:dev` | 本地开发预览（热更新） |
| `npm run docs:build` | 构建静态站点到 `docs/.vitepress/dist` |
| `npm run docs:preview` | 本地预览构建结果 |

## 图片怎么放

图片放到 `docs/public/images/` 下，Markdown 里这样引用：

```md
![图片说明](/images/example.png)
```
