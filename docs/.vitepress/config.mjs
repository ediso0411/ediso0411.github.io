import { defineConfig } from 'vitepress'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

// 自动读取 scripts/gen-posts.mjs 生成的文章列表，新增文章后菜单会自动出现
const postsJson = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'posts.json')
const posts = fs.existsSync(postsJson) ? JSON.parse(fs.readFileSync(postsJson, 'utf8')) : []

export default defineConfig({
  lang: 'zh-CN',
  title: 'Edison 的博客',
  description: '记录学习、项目与成长',
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]
  ],
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '文章', link: '/posts/' },
      { text: '随笔', link: '/issues' },
      { text: '写文章', link: '/write' },
      { text: '关于', link: '/about' }
    ],
    sidebar: {
      '/posts/': [
        {
          text: '文章',
          items: [
            { text: '文章列表', link: '/posts/' },
            ...posts.map((p) => ({ text: p.text, link: p.link }))
          ]
        }
      ]
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/ediso0411' }
    ],
    outline: {
      level: [2, 3],
      label: '本页目录'
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '外观',
    sidebarMenuLabel: '菜单',
    lastUpdated: {
      text: '最后更新'
    },
    footer: {
      message: '记录学习与成长',
      copyright: 'Copyright © 2026 Edison'
    }
  }
})
