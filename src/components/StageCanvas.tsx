"use client";

import { useEffect, useRef } from "react";
import { SkillTreeEngine } from "@/lib/engine";
import { badgeLabel, categoryLabel } from "@/lib/zh";
import type { SkillTreeStore } from "@/lib/store";
import type { TooltipData } from "@/lib/types";

interface StageCanvasProps {
  store: SkillTreeStore;
  onTooltipChange: (tooltip: TooltipData) => void;
}

export function StageCanvas({ store, onTooltipChange }: StageCanvasProps) {
  const wheelRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLCanvasElement | null>(null);
  const callbacksRef = useRef({ onTooltipChange });
  callbacksRef.current = { onTooltipChange };

  useEffect(() => {
    const stage = stageRef.current;
    const wheel = wheelRef.current;
    const overlay = overlayRef.current;
    if (!stage || !wheel || !overlay) return;

    const engine = new SkillTreeEngine(store, stage, wheel, overlay);
    const { state, discById, skillById, data } = store;

    const hideTip = () => {
      callbacksRef.current.onTooltipChange({
        visible: false,
        x: 0,
        y: 0,
        kicker: "",
        title: "",
        subtitle: "",
      });
    };

    const showTip = (x: number, y: number, kicker: string, title: string, subtitle: string) => {
      callbacksRef.current.onTooltipChange({
        visible: true,
        x,
        y,
        kicker,
        title,
        subtitle,
      });
    };

    const onMouseMove = (e: MouseEvent) => {
      const hit = engine.hitTest(e.clientX, e.clientY);
      state.hoveredDiscId = null;
      state.hoveredSkillId = null;
      state.hoveredOrbitId = null;

      if (!hit) {
        stage.classList.remove("pointer");
        hideTip();
        return;
      }

      stage.classList.add("pointer");
      if (hit.type === "discipline") {
        state.hoveredDiscId = hit.id;
        const disc = discById[hit.id];
        if (disc) {
          const learnedCount = disc.skills.filter((s) => state.learned.has(s.id)).length;
          showTip(
            e.clientX,
            e.clientY,
            "学科",
            disc.name,
            `已学 ${learnedCount}/${disc.skills.length} 项技能 · 点击查看`
          );
        }
      } else if (hit.type === "skill") {
        state.hoveredSkillId = hit.id;
        state.hoveredDiscId = hit.discId;
        if (
          state.level === 2 &&
          typeof hit.skillIdx === "number" &&
          state.focusedSkillIdx !== hit.skillIdx
        ) {
          store.focusSkillInLevel2(hit.skillIdx);
        }
        const sk = skillById[hit.id];
        if (sk) {
          const count = sk.resourceCount ?? sk.resources?.length ?? 0;
          showTip(
            e.clientX,
            e.clientY,
            sk.disciplineName,
            sk.title,
            `${count.toLocaleString("zh-CN")} 条免费资料 · 点击查看`
          );
        }
      } else if (hit.type === "orbit") {
        state.hoveredOrbitId = hit.id;
        const tool = hit.tool;
        showTip(
          e.clientX,
          e.clientY,
          `${categoryLabel(tool.category) || tool.cat}${tool.badge ? ` · ${badgeLabel(tool.badge)}` : ""}`,
          tool.name,
          tool.desc || tool.cat
        );
      } else if (hit.type === "resource") {
        showTip(e.clientX, e.clientY, "免费资料", hit.title, "点击打开原文");
      }
    };

    const onMouseLeave = () => {
      state.hoveredDiscId = null;
      state.hoveredSkillId = null;
      state.hoveredOrbitId = null;
      hideTip();
    };

    let dragState: { id: number; y: number; rot: number } | null = null;
    let didDrag = false;

    const onPointerDown = (e: PointerEvent) => {
      didDrag = false;
      if (!engine.halfMap() || state.level !== 1 || !e.isPrimary) return;
      stage.setPointerCapture(e.pointerId);
      dragState = { id: e.pointerId, y: e.clientY, rot: state.cam.rot };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragState || dragState.id !== e.pointerId) return;
      const dy = e.clientY - dragState.y;
      if (!didDrag && Math.abs(dy) < 6) return;
      didDrag = true;
      state.cam.rotVel = 0;
      state.cam.targetRot = state.cam.rot = dragState.rot - dy / engine.swipeRadius();
    };

    const onLostPointerCapture = (e: PointerEvent) => {
      if (dragState && dragState.id === e.pointerId) {
        if (didDrag) {
          const slice = (Math.PI * 2) / data.disciplines.length;
          state.cam.targetRot = Math.round(state.cam.rot / slice) * slice;
        }
        dragState = null;
      }
    };

    const onClick = (e: MouseEvent) => {
      if (didDrag) return;
      const hit = engine.hitTest(e.clientX, e.clientY);
      onMouseLeave();
      if (!hit) {
        if (state.lens === "skills" && state.level > 1) {
          store.goBack();
        }
        return;
      }
      if (hit.type === "discipline") {
        store.openDiscipline(hit.id);
      } else if (hit.type === "skill") {
        if (state.level === 1) store.openDiscipline(hit.discId);
        else store.openSkill(hit.id);
      } else if (hit.type === "orbit") {
        if (hit.tool.url) window.open(hit.tool.url, "_blank", "noopener,noreferrer");
      } else if (hit.type === "resource" && hit.url) {
        window.open(hit.url, "_blank", "noopener,noreferrer");
      }
    };

    let wheelAccum = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (state.lens === "tools") {
        state.cam.targetToolsRot += delta * 0.0014;
        return;
      }
      if (state.level === 1) {
        state.cam.targetRot += delta * 0.0012;
        return;
      }
      if (state.level === 2) {
        wheelAccum += delta;
        if (Math.abs(wheelAccum) >= 48) {
          const step = wheelAccum > 0 ? 1 : -1;
          wheelAccum = 0;
          store.focusSkillInLevel2(state.focusedSkillIdx + step);
        }
        return;
      }
      if (state.level === 3) {
        state.cam.targetStarRot += delta * 0.0018;
      }
    };

    stage.addEventListener("mousemove", onMouseMove);
    stage.addEventListener("mouseleave", onMouseLeave);
    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("lostpointercapture", onLostPointerCapture);
    stage.addEventListener("click", onClick);
    stage.addEventListener("wheel", onWheel, { passive: false });

    let rafId = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      engine.stepAnimation(dt);
      engine.render(now);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener("mousemove", onMouseMove);
      stage.removeEventListener("mouseleave", onMouseLeave);
      stage.removeEventListener("pointerdown", onPointerDown);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("lostpointercapture", onLostPointerCapture);
      stage.removeEventListener("click", onClick);
      stage.removeEventListener("wheel", onWheel);
      engine.destroy();
    };
  }, [store]);

  return (
    <>
      <canvas
        ref={wheelRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          left: "50%",
          top: "calc(50% + 4px)",
          pointerEvents: "none",
          translate: "-50% -50%",
        }}
      />
      <canvas
        ref={stageRef}
        id="stage"
        aria-label={store.state.lens === "tools" ? "AI 工具图谱" : "AI 技能树"}
      >
        按 F 搜索学科、技能、工具和学习资料。
      </canvas>
      <canvas
        ref={overlayRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      />
    </>
  );
}
