"use client";

import type { SkillTreeStore } from "@/lib/store";

const TOOL_CATEGORIES = [
  "All",
  "Coding & Dev",
  "Models & APIs",
  "Video & Cinema",
  "Image & Design",
  "Audio & Voice",
  "Agents & Automation",
  "Infra & GPUs",
  "Local & Open",
  "Growth & Content",
];

const SHORT_LABELS: Record<string, string> = {
  "Coding & Dev": "编程",
  "Models & APIs": "模型",
  "Video & Cinema": "视频",
  "Image & Design": "图像",
  "Audio & Voice": "音频",
  "Agents & Automation": "智能体",
  "Infra & GPUs": "算力",
  "Local & Open": "本地",
  "Growth & Content": "增长",
};

interface ToolsCatBarProps {
  store: SkillTreeStore;
}

export function ToolsCatBar({ store }: ToolsCatBarProps) {
  const { state, data } = store;
  const isOpen = state.lens === "tools";
  const savedCount = state.savedTools.size;
  const categories =
    savedCount > 0 ? ["All", "My Stack", ...TOOL_CATEGORIES.slice(1)] : TOOL_CATEGORIES;
  const activeCat = categories.includes(state.toolCategory) ? state.toolCategory : "All";
  const totalTools = data.orbitalTools.length;
  const isShifted = isOpen && activeCat !== "All";

  return (
    <div
      className={`tools-cat-bar${isOpen ? " open" : ""}${isShifted ? " shifted" : ""}`}
      id="toolsCatBar"
      aria-label="工具分类"
    >
      {isOpen
        ? categories.map((cat) => {
            let label = SHORT_LABELS[cat] || cat;
            if (cat === "All") label = `全部 ${totalTools}`;
            else if (cat === "My Stack") label = `收藏 ${savedCount}`;
            return (
              <button
                key={cat}
                aria-pressed={activeCat === cat}
                type="button"
                className={`cat-tab${activeCat === cat ? " active" : ""}`}
                onClick={() => store.setToolCategory(cat)}
              >
                {label}
              </button>
            );
          })
        : null}
    </div>
  );
}
