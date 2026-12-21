# gouzill.com

这是一个基于 VitePress 的静态博客。文章位于 `docs/`，提交到 GitHub 后由 Vercel 自动构建部署。

## 本地开发

```bash
npm ci
npm run dev
```

生产构建和本地预览：

```bash
npm run build
npm run preview
```

文章按原来的日期路径保存，例如 `docs/2023/08/04/sideeffect.md` 会生成 `/2023/08/04/sideeffect/`。归档、标签、搜索和 Atom RSS 会在构建时生成；内容索引脚本位于 `scripts/generate-content.mjs`。

## 可选功能

播放器和 Live2D 的配置位于 `docs/.vitepress/theme/site-config.ts`。评论组件支持 DisqusJS；配置 `shortname` 和 `apikey` 后再构建即可启用。
