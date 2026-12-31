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
        ├── index.md               # 文章列表（新文章记得在这里加一行链接）
        └── 2026-12-31-hello-world.md
```

## 写一篇新文章

1. 在 `docs/posts/` 下新建文件，命名建议 `YYYY-MM-DD-英文短标题.md`
2. 开头写 frontmatter，正文用 Markdown：

```md
---
title: 文章标题
date: 2026-01-01
---

# 文章标题

正文……
```

3. 在 `docs/.vitepress/config.mjs` 的 `sidebar` 里把新文章加进菜单，并在 `docs/posts/index.md` 的列表里加一行链接
4. 本地预览（可选）：

```bash
npm install          # 首次
npm run docs:dev     # 打开 http://localhost:5173 实时预览
```

5. 提交并推送，GitHub Actions 会自动发布：

```bash
git add .
git commit -m "post: 新增文章 xxx"
git push
```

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
