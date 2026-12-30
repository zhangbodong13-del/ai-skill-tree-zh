import rawData from "@/data/skillTreeData.json";
import { withBasePath } from "./basePath";
import type {
  AppState,
  Discipline,
  LensMode,
  MaterialItem,
  Skill,
  SkillTreeData,
  StatsSummary,
} from "./types";

const KEY_LEARNED = "aiskilltree2027_learned_v2";
const KEY_MATERIALS = "aiskilltree2027_learned_materials_v1";
const KEY_SAVED_TOOLS = "aiskilltree2027_saved_tools_v1";

const LUMINOUS_ACCENTS: Record<string, string> = {
  foundations: "#60a5fa",
  vibecoding: "#2dd4bf",
  agents: "#a78bfa",
  filmmaking: "#fb7185",
  imagegen: "#fbbf24",
  motion: "#f472b6",
  spatial: "#38bdf8",
  gamedev: "#34d399",
  audio: "#c084fc",
  creators: "#fb923c",
  ads: "#14b8a6",
  ml: "#818cf8",
  localai: "#22d3ee",
  robotics: "#f59e0b",
  quant: "#4ade80",
  professions: "#f43f5e",
  evals: "#94a3b8",
};

function readSet(storageKey: string): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return new Set(parsed);
    }
  } catch {
    // ignore storage errors
  }
  return new Set();
}

function writeSet(storageKey: string, value: Set<string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(Array.from(value)));
  } catch {
    // ignore storage errors
  }
}

type Listener = (state: AppState) => void;

export class SkillTreeStore {
  public readonly data: SkillTreeData;
  public readonly allSkills: Skill[] = [];
  public readonly skillById: Record<string, Skill> = {};
  public readonly discById: Record<string, Discipline> = {};
  public readonly state: AppState;

  private readonly listeners = new Set<Listener>();
  private readonly inflightMaterials = new Map<string, Promise<void>>();
  private hydrated = false;

  constructor() {
    const cloned = JSON.parse(JSON.stringify(rawData)) as SkillTreeData;
    cloned.orbitalTools = (cloned.orbitalTools || []).filter((t) => !t.sponsor);
    this.data = cloned;

    this.data.disciplines.forEach((disc, discIdx) => {
      disc.index = discIdx;
      if (LUMINOUS_ACCENTS[disc.id]) {
        disc.accent = LUMINOUS_ACCENTS[disc.id];
      }
      this.discById[disc.id] = disc;
      disc.skills.forEach((skill, skillIdx) => {
        skill.disciplineId = disc.id;
        skill.disciplineName = disc.name;
        skill.index = skillIdx;
        this.allSkills.push(skill);
        this.skillById[skill.id] = skill;
      });
      disc.materialsLabel = disc.skills
        .reduce((acc, s) => acc + (s.resourceCount ?? s.resources?.length ?? 0), 0)
        .toLocaleString("zh-CN");
    });

    this.state = {
      lens: "skills",
      level: 1,
      selectedDiscId: null,
      selectedSkillId: null,
      focusedSkillIdx: 0,
      hoveredDiscId: null,
      hoveredSkillId: null,
      hoveredOrbitId: null,
      resourceFilter: "All",
      resourceQuery: "",
      resourceLimit: 40,
      toolCategory: "All",
      toolQuery: "",
      learned: new Set(),
      learnedMaterials: new Set(),
      savedTools: new Set(),
      cam: {
        rot: 0,
        targetRot: 0,
        rotVel: 0,
        level2Blend: 0,
        l2Vel: 0,
        level3Blend: 0,
        l3Vel: 0,
        focusSmooth: 0,
        focusVel: 0,
        starRot: 0,
        targetStarRot: 0,
        starVel: 0,
        toolsRot: 0,
        targetToolsRot: 0,
        toolsVel: 0,
        toolsPanelBlend: 0,
        toolsPanelVel: 0,
        orbitAngle: 0,
        orbitSpeed: 1,
      },
    };
  }

  public hydrateFromStorage(): void {
    if (this.hydrated || typeof window === "undefined") return;
    this.hydrated = true;
    this.state.learned = readSet(KEY_LEARNED);
    this.state.learnedMaterials = readSet(KEY_MATERIALS);
    this.state.savedTools = readSet(KEY_SAVED_TOOLS);
    this.emit();
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public emit(): void {
    this.listeners.forEach((fn) => fn(this.state));
  }

  public getStats(): StatsSummary {
    const learnedSkills = this.allSkills.filter((s) => this.state.learned.has(s.id));
    let totalResources = 0;
    this.allSkills.forEach((s) => {
      totalResources += s.resourceCount ?? s.resources?.length ?? 0;
    });
    const totalTuitionPool = (this.data.tuitionBenchmarks || []).reduce(
      (sum, item) => sum + (item.amount || 0),
      0
    );
    return {
      totalSkills: this.allSkills.length,
      totalDisciplines: this.data.disciplines.length,
      totalResources,
      learnedCount: learnedSkills.length,
      learnedMaterialsCount: this.state.learnedMaterials.size,
      totalTuitionPool,
    };
  }

  public isDisciplineLoaded(discId: string): boolean {
    const disc = this.discById[discId];
    return !!disc && disc.skills.every((s) => Array.isArray(s.resources));
  }

  public loadMaterials(disc: Discipline): Promise<void> {
    if (disc.skills.every((s) => Array.isArray(s.resources))) {
      return Promise.resolve();
    }
    const existing = this.inflightMaterials.get(disc.id);
    if (existing) return existing;

    const url = withBasePath(`/data/materials/${encodeURIComponent(disc.id)}.json`);
    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Record<string, MaterialItem[]>>;
      })
      .then((materialsBySkill) => {
        for (const [skillId, items] of Object.entries(materialsBySkill)) {
          if (this.skillById[skillId]) {
            this.skillById[skillId].resources = items;
          }
        }
        this.inflightMaterials.delete(disc.id);
        this.emit();
      })
      .catch((err) => {
        this.inflightMaterials.delete(disc.id);
        throw err;
      });

    this.inflightMaterials.set(disc.id, promise);
    return promise;
  }

  public loadAllMaterials(): Promise<PromiseSettledResult<void>[]> {
    return Promise.allSettled(this.data.disciplines.map((d) => this.loadMaterials(d)));
  }

  public setLens(lens: LensMode): void {
    this.state.lens = lens === "tools" ? "tools" : "skills";
    this.state.level = 1;
    this.state.selectedDiscId = null;
    this.state.selectedSkillId = null;
    this.syncCameraTarget();
    this.emit();
  }

  public openDiscipline(discId: string): void {
    const disc = this.discById[discId];
    if (!disc) return;
    this.state.lens = "skills";
    this.state.toolCategory = "All";
    this.state.level = 2;
    this.state.selectedDiscId = discId;
    this.state.selectedSkillId = null;
    this.state.focusedSkillIdx = 0;
    this.state.cam.focusSmooth = 0;
    this.state.cam.focusVel = 0;
    this.syncCameraTarget();
    this.emit();
    this.loadMaterials(disc).catch(() => {});
  }

  public openSkill(skillId: string): void {
    const skill = this.skillById[skillId];
    if (!skill) return;
    this.state.lens = "skills";
    this.state.toolCategory = "All";
    this.state.level = 3;
    this.state.selectedDiscId = skill.disciplineId;
    this.state.selectedSkillId = skillId;
    this.state.resourceFilter = "All";
    this.state.resourceQuery = "";
    this.state.resourceLimit = 40;
    this.syncCameraTarget();
    this.emit();
    const disc = this.discById[skill.disciplineId];
    if (disc) this.loadMaterials(disc).catch(() => {});
  }

  public goBack(): void {
    if (this.state.level === 3) {
      this.state.level = 2;
      this.state.selectedSkillId = null;
    } else if (this.state.level === 2) {
      this.state.level = 1;
      this.state.selectedDiscId = null;
    }
    this.syncCameraTarget();
    this.emit();
  }

  public goHome(): void {
    this.state.lens = "skills";
    this.state.level = 1;
    this.state.selectedDiscId = null;
    this.state.selectedSkillId = null;
    this.syncCameraTarget();
    this.emit();
  }

  public toggleLearned(skillId: string): void {
    if (this.state.learned.has(skillId)) {
      this.state.learned.delete(skillId);
    } else {
      this.state.learned.add(skillId);
    }
    writeSet(KEY_LEARNED, this.state.learned);
    this.emit();
  }

  public setLearnedMany(skillIds: string[], markLearned: boolean): void {
    skillIds.forEach((id) => {
      if (markLearned) this.state.learned.add(id);
      else this.state.learned.delete(id);
    });
    writeSet(KEY_LEARNED, this.state.learned);
    this.emit();
  }

  public resetLearned(): void {
    this.state.learned = new Set();
    writeSet(KEY_LEARNED, this.state.learned);
    this.emit();
  }

  public toggleMaterial(url: string): void {
    if (!url) return;
    if (this.state.learnedMaterials.has(url)) {
      this.state.learnedMaterials.delete(url);
    } else {
      this.state.learnedMaterials.add(url);
    }
    writeSet(KEY_MATERIALS, this.state.learnedMaterials);
    this.emit();
  }

  public getSkillMaterialProgress(skillId: string): { done: number; total: number } {
    const skill = this.skillById[skillId];
    if (!skill || !skill.resources) return { done: 0, total: 0 };
    let done = 0;
    for (let i = 0; i < skill.resources.length; i++) {
      if (this.state.learnedMaterials.has(skill.resources[i].url)) done++;
    }
    return { done, total: skill.resources.length };
  }

  public toggleSavedTool(toolId: string): void {
    if (!toolId) return;
    if (this.state.savedTools.has(toolId)) {
      this.state.savedTools.delete(toolId);
    } else {
      this.state.savedTools.add(toolId);
    }
    writeSet(KEY_SAVED_TOOLS, this.state.savedTools);
    this.emit();
  }

  public setToolCategory(category: string): void {
    this.state.toolCategory = category;
    this.state.toolQuery = "";
    this.emit();
  }

  public setToolQuery(query: string): void {
    this.state.toolQuery = query;
    this.emit();
  }

  public setResourceFilter(filter: string): void {
    this.state.resourceFilter = filter;
    this.state.resourceLimit = 40;
    this.emit();
  }

  public setResourceQuery(query: string): void {
    this.state.resourceQuery = query;
    this.state.resourceLimit = 40;
    this.emit();
  }

  public loadMoreResources(): void {
    this.state.resourceLimit += 40;
    this.emit();
  }

  public syncCameraTarget(): void {
    const count = this.data.disciplines.length;
    if (this.state.level === 1) {
      const turns = Math.round(this.state.cam.rot / (Math.PI * 2));
      this.state.cam.targetRot = turns * Math.PI * 2;
    } else if (this.state.level === 2 && this.state.selectedDiscId) {
      const disc = this.discById[this.state.selectedDiscId];
      const discIdx = disc.index;
      const slice = (Math.PI * 2) / count;
      const span = slice * (count > 14 ? 0.74 : 0.68);
      const skillCount = Math.max(1, disc.skills.length);
      const offset = -span / 2 + (this.state.focusedSkillIdx + 0.5) * (span / skillCount);
      const angle = -Math.PI / 2 + (discIdx + 0.5) * slice + offset;
      let delta = Math.PI - angle - this.state.cam.rot;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      this.state.cam.targetRot = this.state.cam.rot + delta;
    }
  }

  public focusSkillInLevel2(idx: number): void {
    if (this.state.level !== 2 || !this.state.selectedDiscId) return;
    const disc = this.discById[this.state.selectedDiscId];
    if (!disc || !disc.skills.length) return;
    const wrapped = ((idx % disc.skills.length) + disc.skills.length) % disc.skills.length;
    this.state.focusedSkillIdx = wrapped;
    this.syncCameraTarget();
  }
}

let singletonStore: SkillTreeStore | null = null;

export function getSkillTreeStore(): SkillTreeStore {
  if (!singletonStore) {
    singletonStore = new SkillTreeStore();
  }
  return singletonStore;
}
