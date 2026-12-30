"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getSkillTreeStore } from "@/lib/store";
import type { TooltipData } from "@/lib/types";
import { FindModal } from "./FindModal";
import { Hud } from "./Hud";
import { Sidebar } from "./Sidebar";
import { StageCanvas } from "./StageCanvas";
import { ToolsCatBar } from "./ToolsCatBar";
import { Tooltip } from "./Tooltip";

const EMPTY_TOOLTIP: TooltipData = {
  visible: false,
  x: 0,
  y: 0,
  kicker: "",
  title: "",
  subtitle: "",
};

export function SkillTreeApp() {
  const store = useMemo(() => getSkillTreeStore(), []);
  const [, setTick] = useState(0);
  const [findOpen, setFindOpen] = useState(false);
  const [tooltip, setTooltip] = useState<TooltipData>(EMPTY_TOOLTIP);

  useEffect(() => {
    const unsub = store.subscribe(() => setTick((t) => t + 1));
    store.hydrateFromStorage();
    return unsub;
  }, [store]);

  const openFind = useCallback(() => setFindOpen(true), []);
  const closeFind = useCallback(() => setFindOpen(false), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        if (e.key === "Escape") {
          setFindOpen(false);
        }
        return;
      }
      if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        setFindOpen(true);
      } else if (e.key === "Escape") {
        setFindOpen((cur) => {
          if (cur) return false;
          store.goBack();
          return false;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [store]);

  return (
    <>
      <StageCanvas store={store} onTooltipChange={setTooltip} />
      <Hud store={store} onOpenFind={openFind} />
      <Sidebar store={store} />
      <ToolsCatBar store={store} />
      <Tooltip tooltip={tooltip} />
      <FindModal open={findOpen} store={store} onClose={closeFind} />
    </>
  );
}
