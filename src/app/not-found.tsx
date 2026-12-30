import { withBasePath } from "@/lib/basePath";

export const metadata = { title: "找不到页面 · AI 技能树 2027" };

export default function NotFound() {
  return (
    <main style={{ minHeight: "100%", padding: 24, display: "grid", placeContent: "center", textAlign: "center", gap: 18 }}>
      <p style={{ fontFamily: "var(--mono)", color: "var(--accent)", letterSpacing: 3 }}>404</p>
      <h1 style={{ fontSize: 28 }}>找不到这个页面</h1>
      <p style={{ color: "var(--mid)" }}>请返回技能树，按 F 搜索要找的内容。</p>
      <a className="btn" style={{ justifySelf: "center", textDecoration: "none" }} href={withBasePath("/")}>返回技能树</a>
    </main>
  );
}
