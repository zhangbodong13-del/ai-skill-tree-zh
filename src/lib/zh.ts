import type { MaterialItem } from "./types";

const CATEGORIES: Record<string, string> = {
  "All": "全部",
  "My Stack": "我的收藏",
  "Coding & Dev": "编程与开发",
  "Models & APIs": "模型与接口",
  "Video & Cinema": "视频与影视制作",
  "Image & Design": "图像与设计",
  "Audio & Voice": "音频与语音",
  "Agents & Automation": "智能体与自动化",
  "Infra & GPUs": "算力与基础设施",
  "Local & Open": "本地部署与开源",
  "Growth & Content": "增长与内容创作",
};
const TYPES: Record<string, string> = {
  All: "全部", Top: "精选", Article: "文章", Course: "课程", Docs: "文档",
  Paper: "论文", Repo: "代码库", Tool: "工具", Video: "视频", X: "X 帖子",
};
const BADGES: Record<string, string> = {
  "Free tier": "有免费版", Credits: "积分计费", "Pay-as-you-go": "按量付费",
  "Open Source": "开源", Paid: "付费", Free: "免费", "Free trial": "免费试用",
  Featured: "精选",
};
const SOURCES: Record<string, string> = {
  Web: "网页", "GitHub Gist": "GitHub 代码片段", "Claude Academy": "Claude 学院",
  "Google Developers": "Google 开发者", "Apple Developer": "Apple 开发者",
  "Apple ML": "Apple 机器学习", "Android Dev": "Android 开发者",
  "TikTok Ads": "TikTok 广告", "Meta Ads": "Meta 广告", "MCP Spec": "MCP 规范",
  "Prompting Guide": "提示词指南", "MIT OCW": "麻省理工开放课程", Stanford: "斯坦福大学",
  "AI Film 2027": "AI 影视 2027", "AI Game Dev": "AI 游戏开发",
};
export const typeLabel = (v?: string | null) => TYPES[v || "Docs"] || v || "文档";
export const levelLabel = (v?: number) => ["", "入门", "进阶", "高级", "专家"][v || 0] || "";
export const categoryLabel = (v?: string | null) => (v && CATEGORIES[v]) || v || "";
export const badgeLabel = (v?: string | null) => (v && BADGES[v]) || v || "";
export function sourceLabel(v?: string | null) {
  if (!v) return "网页";
  return SOURCES[v] || v.replace(/ Docs$/, " 文档").replace(/ Help$/, " 帮助中心");
}
export const materialTitle = (item: MaterialItem) => item.titleZh || item.title;

// Keep the original wording searchable, including common mixed Chinese/Latin terms.
export function normalizeQuery(value: string) {
  return value.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, "");
}

export function matches(query: string, ...parts: (string | undefined | null)[]) {
  return !query || parts.some((value) => value && normalizeQuery(value).includes(query));
}
