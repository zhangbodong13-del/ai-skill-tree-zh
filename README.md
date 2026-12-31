# AI 技能树 2027 · 简体中文版

**[在线体验 AI 技能树](https://ai-skill-tree-zh.duskychalet4.chatgpt.site/)** · 无需登录或安装

点击学科展开技能，沿着图谱找学习方向。已有明确目标时，按 `F` 搜索中文或英文关键词，按 `Esc` 返回上一级。

## 从一次搜索开始

1. 搜索 `MCP`，打开「MCP 服务器与工作流自动化」。
2. 在资料列表里选「课程」或「代码库」。想核对英文标题时，点「查看原题」。
3. 读完一份资料后，勾选「标为已学」。回到首页，切换到「工具图谱」还可以浏览和收藏工具。

## 内容和功能

- 17 个学科、76 项技能、87 款工具，共收录 33,480 条学习资料。
- 可按类型筛选课程、论文、视频和代码库。资料标题包含机器翻译，点「查看原题」可以核对原文。外链内容沿用原语言。
- 学习进度和工具收藏保存在当前浏览器的本地存储中。在不同域名、浏览器或设备之间不会自动同步。
- 图谱和资料索引随仓库提供。访问外部课程、部分图标和在线字体需要联网，无需配置大模型密钥。

## 本地开发

建议使用 Node.js 22 或 24 和 npm。在项目根目录运行以下命令。

```bash
npm ci
npm run dev
```

打开 [本地开发站点](http://localhost:3000)。可搜索「机器学习」或「MCP」体验图谱和资料列表。

## 检查与构建

```bash
npm run lint
npm run build
```

`lint` 执行 TypeScript 类型检查。构建产物在 `out/` 目录，需通过静态 HTTP 服务访问。项目启用了静态导出，预览构建结果时请在项目根目录运行 `python -m http.server 8765 --bind 127.0.0.1 --directory out`，然后打开 [本机预览](http://127.0.0.1:8765/)。若部署在子路径下，请在构建前设置 `NEXT_PUBLIC_BASE_PATH`，例如 `/ai-skill-tree-zh`。

## 项目结构

- `src/components/` 包含画布、搜索、侧栏和工具筛选界面。
- `src/lib/engine.ts` 负责图谱绘制和交互，`src/lib/zh.ts` 提供中文标签及搜索处理。
- `src/data/skillTreeData.json` 保存学科、技能和工具数据。
- `public/data/materials/` 按学科保存资料，保留原始链接、原标题和中文显示标题。
- `docs/github-pages.yml.example` 保留上游部署配置示例，推送不会自动发布网站。

## 来源

基于 [huangyingting/aiskills](https://github.com/huangyingting/aiskills/tree/d7030b52d46d1ed2741a5623be209753539fb0b7) 的独立中文改编，参考网站为 [AI Skill Tree](https://aiskilltree.xyz/)。上游版本未附项目级许可证，本仓库用于个人学习与对照，未另行授予上游代码和资料的使用许可。
