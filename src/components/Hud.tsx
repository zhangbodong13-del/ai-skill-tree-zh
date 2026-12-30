"use client";

import type { SkillTreeStore } from "@/lib/store";

interface HudProps {
  store: SkillTreeStore;
  onOpenFind: () => void;
}

function formatMoney(amount: number): string {
  return `$${Math.round(amount).toLocaleString("zh-CN")}`;
}

export function Hud({ store, onOpenFind }: HudProps) {
  const { state, discById, skillById } = store;
  const stats = store.getStats();
  const isTools = state.lens === "tools";
  const showCrumb = !isTools && state.level > 1;
  const faded = isTools || state.level > 1;
  const activeDisc = state.selectedDiscId ? discById[state.selectedDiscId] : null;
  const activeSkill = state.selectedSkillId ? skillById[state.selectedSkillId] : null;

  return (
    <>
      <div className="cross c-tl">+</div>
      <div className="cross c-tr">+</div>
      <div className="cross c-bl">+</div>
      <div className="cross c-br">+</div>

      <div className="hud-top-left">
        <div
          className="tabs"
          id="lensTabs"
          style={{ display: showCrumb ? "none" : "inline-flex" }}
        >
          <button
            type="button"
            className={`tab${state.lens === "skills" ? " active" : ""}`}
            data-lens="skills" aria-pressed={!isTools}
            onClick={() => store.setLens("skills")}
          >
            技能树
          </button>
          <button
            type="button"
            className={`tab${state.lens === "tools" ? " active" : ""}`}
            data-lens="tools" aria-pressed={isTools}
            onClick={() => store.setLens("tools")}
          >
            工具图谱
          </button>
        </div>

        <nav
          className={`crumb${showCrumb ? " visible" : ""}`}
          id="crumb"
          aria-label="当前位置"
        >
          {showCrumb && activeDisc && state.level === 2 ? (
            <>
              <button type="button" onClick={() => store.goHome()}>
                技能树
              </button>
              <span>/</span>
              <span className="cur">{activeDisc.name}</span>
            </>
          ) : null}
          {showCrumb && activeDisc && state.level === 3 ? (
            <>
              <button type="button" onClick={() => store.goHome()}>
                技能树
              </button>
              <span>/</span>
              <button type="button" onClick={() => store.openDiscipline(activeDisc.id)}>
                {activeDisc.name}
              </button>
              <span>/</span>
              <span className="cur">{activeSkill ? activeSkill.title : ""}</span>
            </>
          ) : null}
        </nav>
      </div>

      <div className="hud-top-right">
        <button
          type="button"
          className={`btn${showCrumb ? "" : " hidden"}`}
          id="btnBack"
          onClick={() => store.goBack()}
        >
          返回 <kbd>Esc</kbd>
        </button>
        <button type="button" className="btn btn-find" id="btnFind" onClick={onOpenFind}>
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          搜索 <kbd>F</kbd>
        </button>
      </div>

      <div className={`hud-bl${faded ? " faded" : ""}`} id="hudBl">
        <div className="hero-badge">
          <span className="hero-badge-dot" />
          AI 技能树 · 2027
        </div>
        <h1>从一项技能开始学 AI</h1>
        <p>
          点击学科，探索课程、论文和实战项目。<br />勾选学过的内容，记录学习进度。
        </p>
      </div>

      <div className={`hud-br${faded ? " faded" : ""}`} id="hudBr">
        <div className="stats">
          <div className="stat-item">
            <div className="stat-l">学科</div>
            <div className="stat-v" id="stDiscs">
              {stats.totalDisciplines.toLocaleString("zh-CN")}
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-l">技能</div>
            <div className="stat-v" id="stSkills">
              {stats.totalSkills.toLocaleString("zh-CN")}
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-l">学习资料</div>
            <div className="stat-v" id="stResources">
              {stats.totalResources.toLocaleString("zh-CN")}
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-l">已学技能</div>
            <div className="stat-v stat-accent" id="stLearned">
              {stats.learnedCount.toLocaleString("zh-CN")}
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-l" title="各学科对标付费课程的参考学费合计，与个人学习进度无关">参考学费总额</div>
            <div className="stat-v stat-emerald" id="stSaved">
              {formatMoney(stats.totalTuitionPool)}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
