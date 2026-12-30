"use client";

import { useEffect, useState } from "react";
import { getSourceInfo } from "@/lib/icons";
import type { SkillTreeStore } from "@/lib/store";
import type { Discipline, Skill, SourceInfo } from "@/lib/types";
import { SourceIcon } from "./SourceIcon";

import {
  badgeLabel, categoryLabel, levelLabel, matches, materialTitle, normalizeQuery,
  sourceLabel, typeLabel,
} from "@/lib/zh";

function formatMoney(amount: number): string {
  return `$${Math.round(amount).toLocaleString("zh-CN")}`;
}

function CheckMark() {
  return (
    <svg viewBox="0 0 12 12">
      <polyline
        points="2.2,6.2 4.9,8.9 9.8,3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface SidebarProps {
  store: SkillTreeStore;
}

export function Sidebar({ store }: SidebarProps) {
  const { state, discById, skillById, data } = store;
  const [useOriginal, setUseOriginal] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const isToolsSidebar = state.lens === "tools" && state.toolCategory !== "All";
  const isSkillsSidebar = state.lens === "skills" && state.level > 1;
  const isOpen = isToolsSidebar || isSkillsSidebar;

  const activeDisc: Discipline | null = state.selectedDiscId
    ? discById[state.selectedDiscId] || null
    : null;
  const activeSkill: Skill | null = state.selectedSkillId
    ? skillById[state.selectedSkillId] || null
    : null;

  useEffect(() => {
    setUseOriginal(false);
    document.getElementById("sbScroll")?.scrollTo(0,0);
  }, [activeDisc?.id, activeSkill?.id, state.toolCategory, state.lens]);

  useEffect(() => {
    setLoadError(null);
    if (state.lens === "skills" && activeDisc && !store.isDisciplineLoaded(activeDisc.id)) {
      store.loadMaterials(activeDisc).catch(() => {
        setLoadError(activeDisc.id);
      });
    }
  }, [state.lens, activeDisc, store]);

  const retryLoad = () => {
    if (!activeDisc) return;
    setLoadError(null);
    store.loadMaterials(activeDisc).catch(() => {
      setLoadError(activeDisc.id);
    });
  };

  // --- Tools Category Sidebar ---
  if (isToolsSidebar) {
    const category = state.toolCategory;
    const allVetted = data.orbitalTools.filter((t) => !t.sponsor);
    const ordered = allVetted
      .filter((t) =>
        category === "My Stack" ? state.savedTools.has(t.id) : t.category === category
      )
      .sort(
        (a, b) =>
          (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (a.tier || 3) - (b.tier || 3)
      );
    const query = normalizeQuery(state.toolQuery);
    const filtered = query
      ? ordered.filter((t) =>
          matches(query, t.name, t.cat, t.desc, t.descEn, t.category, categoryLabel(t.category), badgeLabel(t.badge))
        )
      : ordered;

    return (
      <aside className={`sidebar${isOpen ? " open" : ""}`} id="sidebar">
        <div className="sb-scroll" id="sbScroll">
          <button
            type="button"
            className="sb-back"
            onClick={() => store.setToolCategory("All")}
          >
            查看全部 {allVetted.length} 款工具
          </button>
          <div className="sb-title">
            <span>{categoryLabel(category)}</span>
          </div>
          <div className="sb-meta">
            <strong>{ordered.length}</strong>{" "}
            款工具，按推荐顺序排列
          </div>
          <input
            className="sb-search"
            id="sbToolSearch"
            type="search"
            value={state.toolQuery}
            onChange={(e) => store.setToolQuery(e.target.value)}
            placeholder={`在「${categoryLabel(category)}」中搜索`}
            autoComplete="off"
          />
          <div id="sbToolList">
            {filtered.length > 0 ? (
              filtered.map((tool) => {
                const info = getSourceInfo(tool.domain || tool.url);
                const saved = state.savedTools.has(tool.id);
                return (
                  <div
                    key={tool.id}
                    className={`tool-card${tool.featured ? " featured" : ""}`}
                  >
                    <div className="tool-card-top">
                      <div className="res-ico">
                        <SourceIcon info={info} />
                      </div>
                      <div className="tool-card-meta">
                        <div className="tool-card-name-row">
                          <div className="tool-card-name">{tool.name}</div>
                          {tool.featured ? (
                            <span className="tool-feat-badge">
                              {badgeLabel(tool.featuredLabel) || "精选"}
                            </span>
                          ) : null}
                        </div>
                        <div className="tool-card-cat">{tool.cat || categoryLabel(tool.category)}</div>
                      </div>
                    </div>
                    <div className="tool-card-desc">{tool.desc || tool.cat}</div>
                    <div className="tool-card-foot">
                      <span className="res-badge">{badgeLabel(tool.badge) || "免费"}</span>
                      <div className="tool-card-actions">
                        <button
                          type="button"
                          className={`tool-save-btn${saved ? " saved" : ""}`}
                          aria-pressed={saved}
                          title={saved ? "取消收藏" : "加入收藏"}
                          onClick={() => store.toggleSavedTool(tool.id)}
                        >
                          {saved ? "已收藏" : "收藏"}
                        </button>
                        {tool.url ? (
                          <a
                            className="tool-open-btn"
                            href={tool.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            打开
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="sb-desc" style={{ padding: "12px 2px" }}>
                {category === "My Stack"
                  ? '还没有收藏工具。点击工具卡片上的“收藏”即可添加。'
                  : "没有找到符合条件的工具。"}
              </div>
            )}
          </div>
        </div>
        <div className="sb-footer" id="sbFooter">
          <button
            type="button"
            className="btn"
            onClick={() => store.setToolCategory("All")}
          >
            返回工具图谱
          </button>
        </div>
      </aside>
    );
  }

  // --- Closed Sidebar ---
  if (!isSkillsSidebar || !activeDisc) {
    return (
      <aside className="sidebar" id="sidebar">
        <div className="sb-scroll" id="sbScroll" />
        <div className="sb-footer" id="sbFooter" />
      </aside>
    );
  }

  // --- Level 2: Discipline Sidebar ---
  if (state.level === 2) {
    const skillCount = activeDisc.skills.length;
    const learnedCount = activeDisc.skills.filter((s) => state.learned.has(s.id)).length;
    const remaining = skillCount - learnedCount;
    const totalRes = activeDisc.skills.reduce(
      (sum, s) => sum + (s.resourceCount ?? s.resources?.length ?? 0),
      0
    );
    const discTools = data.orbitalTools
      .filter((t) => !t.sponsor && t.disciplines.includes(activeDisc.id))
      .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

    return (
      <aside className="sidebar open" id="sidebar">
        <div className="sb-scroll" id="sbScroll">
          <button type="button" className="sb-back" onClick={() => store.goHome()}>
            返回技能树
          </button>
          <div className="sb-title">
            <span
              className="sb-disc-dot"
              style={{ background: activeDisc.accent, width: 11, height: 11 }}
            />
            <span>{activeDisc.name}</span>
          </div>
          <div className="sb-meta">
            <strong>
              已学 {learnedCount} / {skillCount} 项技能
            </strong>{" "}
            · <strong>{totalRes.toLocaleString("zh-CN")}</strong> 条免费资料
          </div>
          <div className="sb-progress" aria-hidden="true">
            <div
              className="sb-progress-bar"
              style={{
                width: `${skillCount > 0 ? Math.round((learnedCount / skillCount) * 100) : 0}%`,
                background: activeDisc.accent,
              }}
            />
          </div>
          <div className="sb-desc">{activeDisc.summary}</div>

          <div className="sb-sec">技能</div>
          {activeDisc.skills.map((skill, idx) => {
            const done = state.learned.has(skill.id);
            const sources: SourceInfo[] = [];
            const seenDomains = new Set<string>();
            const list = skill.resources || [];
            for (let i = 0; i < list.length && sources.length < 3; i++) {
              const info = getSourceInfo(list[i].url);
              if (!seenDomains.has(info.domain)) {
                seenDomains.add(info.domain);
                sources.push(info);
              }
            }
            const resCount = skill.resourceCount ?? list.length;
            const unit = "条资料";
            const sourceNames = sources
              .slice(0, 2)
              .map((s) => sourceLabel(s.label))
              .join("、");
            const progress = store.getSkillMaterialProgress(skill.id);
            const doneText = progress.done > 0 ? ` · 已学 ${progress.done} 条` : "";

            return (
              <div
                key={skill.id}
                className="sb-row-wrap"
                onMouseEnter={() => store.focusSkillInLevel2(idx)}
              >
                <div className="sb-row-top">
                  <button
                    type="button"
                    className={`sb-row-check${done ? " done" : ""}`}
                    style={
                      done
                        ? { background: activeDisc.accent, borderColor: activeDisc.accent }
                        : undefined
                    }
                    title={done ? "取消已学标记" : "将这项技能标为已学"}
                    aria-pressed={done}
                    onClick={() => store.toggleLearned(skill.id)}
                  >
                    {done ? <CheckMark /> : null}
                  </button>
                  <button
                    type="button"
                    className="sb-row-open"
                    onClick={() => store.openSkill(skill.id)}
                  >
                    <span>{skill.title}</span>
                  </button>
                </div>
                <div className="sb-row-sub">
                  {sources.length > 0 ? (
                    <span className="sb-row-sub-icons">
                      {sources.map((src) => (
                        <SourceIcon key={src.domain} info={src} />
                      ))}
                    </span>
                  ) : null}
                  <span>
                    {resCount ? resCount.toLocaleString("zh-CN") + " " + unit : "暂未收录资料"}
                    {doneText}
                    {sourceNames ? ` · ${sourceNames}` : ""}
                  </span>
                </div>
              </div>
            );
          })}

          {activeDisc.connections && activeDisc.connections.length > 0 ? (
            <>
              <div className="sb-sec">相关学科</div>
              <div className="disc-pills">
                {activeDisc.connections.map((connId) => {
                  const target = discById[connId];
                  if (!target) return null;
                  return (
                    <button
                      key={target.id}
                      type="button"
                      className="disc-pill"
                      onClick={() => store.openDiscipline(target.id)}
                    >
                      <span
                        className="sb-disc-dot"
                        style={{ background: target.accent }}
                      />
                      <span>{target.name}</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}

          {discTools.length > 0 ? (
            <>
              <div className="sb-sec">相关工具</div>
              {discTools.map((tool) => {
                const info = getSourceInfo(tool.domain || tool.url);
                return (
                  <a
                    key={tool.id}
                    className="res-card"
                    href={tool.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <div className="res-ico">
                      <SourceIcon info={info} />
                    </div>
                    <div className="res-body">
                      <div className="res-head">
                        <div className="res-title">{tool.name}</div>
                        {tool.featured ? (
                          <span className="tool-feat-badge">
                            {badgeLabel(tool.featuredLabel) || "精选"}
                          </span>
                        ) : tool.badge ? (
                          <span className="res-badge">{badgeLabel(tool.badge)}</span>
                        ) : null}
                      </div>
                      <div className="res-desc">{tool.desc || tool.cat}</div>
                    </div>
                  </a>
                );
              })}
            </>
          ) : null}
        </div>

        <div className="sb-footer" id="sbFooter">
          {remaining === 0 ? (
            <button
              type="button"
              className="btn"
              onClick={() =>
                store.setLearnedMany(
                  activeDisc.skills.map((s) => s.id),
                  false
                )
              }
            >
              取消全部 {skillCount} 项已学标记
            </button>
          ) : learnedCount === 0 ? (
            <button
              type="button"
              className="btn primary"
              onClick={() =>
                store.setLearnedMany(
                  activeDisc.skills.map((s) => s.id),
                  true
                )
              }
            >
              将全部 {skillCount} 项标为已学
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn primary"
                onClick={() =>
                  store.setLearnedMany(
                    activeDisc.skills.map((s) => s.id),
                    true
                  )
                }
              >
                将其余 {remaining} 项标为已学
              </button>
              <button
                type="button"
                className="btn fit"
                onClick={() =>
                  store.setLearnedMany(
                    activeDisc.skills.map((s) => s.id),
                    false
                  )
                }
              >
                重置
              </button>
            </>
          )}
        </div>
      </aside>
    );
  }

  // --- Level 3: Skill Materials Sidebar ---
  if (!activeSkill) {
    return (
      <aside className="sidebar open" id="sidebar">
        <div className="sb-scroll" id="sbScroll" />
        <div className="sb-footer" id="sbFooter" />
      </aside>
    );
  }

  if (!activeSkill.resources) {
    return (
      <aside className="sidebar open" id="sidebar">
        <div className="sb-scroll" id="sbScroll">
          {loadError === activeDisc.id ? (
            <button type="button" className="btn" onClick={retryLoad}>
              资料加载失败，点击重试
            </button>
          ) : (
            "正在加载资料…"
          )}
        </div>
        <div className="sb-footer" id="sbFooter" />
      </aside>
    );
  }

  const resources = activeSkill.resources;
  const isLearned = state.learned.has(activeSkill.id);
  const typeCounts: Record<string, number> = {};
  let topCount = 0;
  resources.forEach((item) => {
    const t = item.type || "Docs";
    typeCounts[t] = (typeCounts[t] || 0) + 1;
    if (item.top) topCount++;
  });
  const sortedTypes = Object.keys(typeCounts).sort((a, b) => typeCounts[b] - typeCounts[a]);
  const filterPills = [
    "All",
    ...(topCount > 0 && topCount < resources.length ? ["Top"] : []),
    ...sortedTypes,
  ];
  const currentFilter = filterPills.includes(state.resourceFilter)
    ? state.resourceFilter
    : "All";
  const query = normalizeQuery(state.resourceQuery);
  const filteredRes = resources.filter((item) => {
    if (currentFilter === "Top" && !item.top) return false;
    if (
      currentFilter !== "All" &&
      currentFilter !== "Top" &&
      (item.type || "Docs") !== currentFilter
    ) {
      return false;
    }
    if (
      query &&
      !matches(query, item.title, item.titleZh, item.author, item.type, typeLabel(item.type), levelLabel(item.level))
    ) {
      return false;
    }
    return true;
  });

  const visibleRes = filteredRes.slice(0, state.resourceLimit);
  const moreCount = filteredRes.length - visibleRes.length;
  const progress = store.getSkillMaterialProgress(activeSkill.id);
  const unit = "条免费资料";
  const paidInfo = activeSkill.paidUrl ? getSourceInfo(activeSkill.paidUrl) : null;

  return (
    <aside className="sidebar open" id="sidebar">
      <div className="sb-scroll" id="sbScroll">
        <button
          type="button"
          className="sb-back"
          onClick={() => store.openDiscipline(activeDisc.id)}
        >
          返回{activeSkill.disciplineName}
        </button>
        <div className="sb-title">{activeSkill.title}</div>
        <div className="sb-meta">
          <strong>
            {resources.length.toLocaleString("zh-CN")} {unit}
          </strong>
          {progress.done > 0 ? (
            <>
              {" "}
              · 已学 <strong>{progress.done}</strong> 条
            </>
          ) : null}
        </div>
        {progress.done > 0 ? (
          <div className="sb-progress" aria-hidden="true">
            <div
              className="sb-progress-bar"
              style={{
                width: `${Math.min(100, Math.round((progress.done / Math.max(1, progress.total)) * 100))}%`,
                background: activeDisc.accent,
              }}
            />
          </div>
        ) : null}
        <div className="sb-desc">{activeSkill.desc}</div>

        {resources.length > 0 && <div className="res-language">
          <span>{useOriginal ? "正在显示原标题" : "中文标题含机器翻译"}</span>
          <button type="button" aria-pressed={useOriginal} onClick={() => setUseOriginal((v) => !v)}>
            {useOriginal ? "显示中文" : "查看原题"}
          </button>
        </div>}
        {resources.length > 10 ? (
          <input
            className="sb-search"
            id="sbResSearch"
            type="search"
            value={state.resourceQuery}
            onChange={(e) => store.setResourceQuery(e.target.value)}
            placeholder={`搜索 ${resources.length.toLocaleString("zh-CN")} 条资料，支持中英文`}
            autoComplete="off"
          />
        ) : null}

        {filterPills.length > 2 ? (
          <div className="pills">
            {filterPills.map((pill) => (
              <button
                key={pill}
                type="button"
                className={`pill${currentFilter === pill ? " active" : ""}`}
                onClick={() => store.setResourceFilter(pill)}
              >
                {typeLabel(pill)}
              </button>
            ))}
          </div>
        ) : null}

        <div id="sbResList">
          {visibleRes.length === 0 ? (
            <div className="sb-desc" style={{ padding: "12px 2px" }}>
              {resources.length ? "没有找到符合条件的资料。" : "这项技能暂未收录资料。可以返回学科页，查看其他技能和相关工具。"}
            </div>
          ) : (
            <>
              {visibleRes.map((item, idx) => {
                const info = getSourceInfo(item.url);
                const done = state.learnedMaterials.has(item.url);
                const metaParts = [sourceLabel(info.label)];
                if (
                  item.author &&
                  item.author.toLowerCase() !== info.label.toLowerCase()
                ) {
                  metaParts.push(sourceLabel(item.author));
                }
                if (item.level) metaParts.push(levelLabel(item.level));
                if (item.note) metaParts.push(item.note);

                return (
                  <div
                    key={`${item.url}-${idx}`}
                    className={`res-row${done ? " done" : ""}`}
                  >
                    <button
                      type="button"
                      className={`res-check${done ? " done" : ""}`}
                      style={
                        done
                          ? { background: activeDisc.accent, borderColor: activeDisc.accent }
                          : undefined
                      }
                      title={done ? "标为未学" : "标为已学"}
                      aria-pressed={done}
                      onClick={(e) => {
                        e.preventDefault();
                        store.toggleMaterial(item.url);
                      }}
                    >
                      {done ? <CheckMark /> : null}
                    </button>
                    <a
                      className="res-card"
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <div className="res-ico">
                        <SourceIcon info={info} />
                      </div>
                      <div className="res-body">
                        <div className="res-head">
                          <div className="res-title wrap" title={useOriginal ? materialTitle(item) : item.title} lang={useOriginal ? "und" : "zh-CN"}>
                            {useOriginal ? item.title : materialTitle(item)}
                          </div>
                          <span className="res-badge">{typeLabel(item.type)}</span>
                        </div>
                        <div className="res-desc">{metaParts.join(" · ")}</div>
                      </div>
                    </a>
                  </div>
                );
              })}

              {moreCount > 0 ? (
                <button
                  type="button"
                  className="sb-load-more"
                  onClick={() => store.loadMoreResources()}
                >
                  加载更多（还剩 {moreCount.toLocaleString("zh-CN")} 条）
                </button>
              ) : null}
            </>
          )}
        </div>

        {activeSkill.paidCourse && activeSkill.paidPrice && activeSkill.paidUrl && paidInfo ? (
          <div className="paid-box">
            同类付费课程{" "}
            <strong>
              {activeSkill.paidCourse} ({formatMoney(activeSkill.paidPrice)})
            </strong>
            <a href={activeSkill.paidUrl} target="_blank" rel="noopener noreferrer">
              {sourceLabel(paidInfo.label)}
            </a>
          </div>
        ) : null}
      </div>

      <div className="sb-footer" id="sbFooter">
        <button
          type="button"
          className={`btn${isLearned ? "" : " primary"}`}
          style={
            isLearned
              ? undefined
              : {
                  background: activeDisc.accent,
                  borderColor: activeDisc.accent,
                  color: "#070b14",
                }
          }
          onClick={() => store.toggleLearned(activeSkill.id)}
        >
          {isLearned ? "已学完，点击撤销" : "将这项技能标为已学"}
        </button>
      </div>
    </aside>
  );
}
