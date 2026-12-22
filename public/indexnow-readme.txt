# IndexNow 激活说明

1. 生成 32 位十六进制随机密钥（例如使用 openssl rand -hex 16）。
2. 在 `public/` 目录创建 `<你的密钥>.txt`，文件内容仅包含该密钥字符串（无多余换行）。
3. 部署上线后，确认 `https://timulu.blog/<你的密钥>.txt` 可正常访问。
4. 本地或 CI 执行 `INDEXNOW_KEY=<你的密钥> npm run indexnow` 提交全站 Sitemap URL。
5. 注意：接口返回 HTTP 200/202 仅代表提交成功，不等同于搜索引擎保证收录。
