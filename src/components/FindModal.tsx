"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getSourceInfo } from "@/lib/icons";
import type { SkillTreeStore } from "@/lib/store";
import {
  badgeLabel, categoryLabel, matches, materialTitle, normalizeQuery,
  sourceLabel, typeLabel,
} from "@/lib/zh";

const QUICK_CHIPS = ["编程", "ComfyUI", "影视", "Ollama", "MCP"];

interface SearchHit {
  key: string;
  kind: string;
  title: string;
  original?: string;
  sub: string;
  action: () => void;
}

interface FindModalProps {
  open: boolean;
  store: SkillTreeStore;
  onClose: () => void;
}

export function FindModal({ open, store, onClose }: FindModalProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "partial" | "done">("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setStatus("idle");
    const id = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(id);
  }, [open]);

  const q = normalizeQuery(query);
  const searchMaterials = open && (q.length >= 2 || /[\u3400-\u9fff]/.test(q));
  useEffect(() => {
    if (!searchMaterials) return;
    let cancelled = false;
    setStatus("loading");
    const id = window.setTimeout(async () => {
      const result = await store.loadAllMaterials();
      if (!cancelled) setStatus(result.some(r => r.status === "rejected") ? "partial" : "done");
    }, 130);
    return () => { cancelled = true; window.clearTimeout(id); };
  }, [searchMaterials, store]);

  const allHits = useMemo<SearchHit[]>(() => {
    if (!open) return [];
    const hits: SearchHit[] = [];
    const other: SearchHit[] = [];
    const materials: SearchHit[] = [];
    for (const d of store.data.disciplines) {
      if (!matches(q, d.name, d.nameEn, d.id)) continue;
      hits.push({
        key: "disc-" + d.id, kind: "学科", title: d.name, sub: d.skills.length + " 项技能",
        action: () => { onClose(); store.openDiscipline(d.id); },
      });
    }
    for (const sk of store.allSkills) {
      const disc = store.discById[sk.disciplineId];
      const byName = matches(q, sk.title, sk.titleEn);
      if (!byName && !matches(q, sk.disciplineName, disc.nameEn, sk.desc)) continue;
      const count = sk.resourceCount ?? sk.resources?.length ?? 0;
      (byName ? hits : other).push({
        key: "skill-" + sk.id, kind: sk.disciplineName, title: sk.title,
        sub: count.toLocaleString("zh-CN") + " 条资料",
        action: () => { onClose(); store.openSkill(sk.id); },
      });
    }
    if (!q) return hits.slice(0, store.data.disciplines.length);

    for (const tool of store.data.orbitalTools) {
      const byName = matches(q, tool.name);
      if (!byName && !matches(q, tool.cat, tool.desc, tool.descEn, tool.category, categoryLabel(tool.category))) continue;
      (byName ? hits : other).push({
        key: "tool-" + tool.id, kind: "工具", title: tool.name,
        sub: badgeLabel(tool.badge) || tool.cat,
        action: () => {
          onClose();
          if (tool.url) window.open(tool.url, "_blank", "noopener,noreferrer");
        },
      });
    }

    if (searchMaterials && (status === "done" || status === "partial")) {
      outer: for (const sk of store.allSkills) {
        for (const item of sk.resources || []) {
          if (!matches(q, item.titleZh, item.title, item.author)) continue;
          materials.push({
            key: item.url, kind: sourceLabel(getSourceInfo(item.url).label),
            title: materialTitle(item), original: item.title,
            sub: sk.disciplineName + " · " + typeLabel(item.type),
            action: () => { onClose(); window.open(item.url, "_blank", "noopener,noreferrer"); },
          });
          if (materials.length >= 12) break outer;
        }
      }
    }
    return [...hits, ...other.slice(0, Math.max(4, 12 - hits.length)), ...materials];
  }, [open, q, searchMaterials, status, store, onClose]);

  const loading = searchMaterials && (status === "loading" || status === "idle");
  return (
    <div
      className={open ? "modal-backdrop open" : "modal-backdrop"}
      id="modalFind"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal" role="dialog" aria-label="搜索技能树" aria-modal="true">
        <div className="modal-head">
          <input
            ref={inputRef}
            className="search-input"
            id="searchInput"
            type="text"
            aria-label="搜索学科、技能、工具或资料"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="搜索学科、技能、工具或资料"
            autoComplete="off"
          />
          <button type="button" className="btn" onClick={onClose}>关闭</button>
        </div>
        <div className="modal-body">
          <div className="search-chips">
            {QUICK_CHIPS.map(chip => (
              <button key={chip} type="button" className="chip" onClick={() => setQuery(chip)}>
                {chip}
              </button>
            ))}
          </div>
          <div className="search-results" id="searchResults" key={q}>
            {!loading && !allHits.length ? (
              <div className="search-state" role="status">没有找到相关内容，试试其他中英文关键词。</div>
            ) : null}
            {allHits.map(hit => (
              <button key={hit.key} type="button" className="sb-row" onClick={hit.action} title={hit.original || hit.title}>
                <span>{hit.title}</span>
                <span className="r-sub">{hit.kind} · {hit.sub}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="modal-foot">
          <span role="status">{loading ? "正在检索资料…" : searchMaterials && status === "partial"
            ? "部分资料暂未加载，当前仅显示可用结果。" : "支持中英文搜索，可按原题或译名查找"}</span>
          <span>按 <kbd>Esc</kbd> 关闭</span>
        </div>
      </div>
    </div>
  );
}
