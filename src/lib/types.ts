export interface MaterialItem {
  titleZh?: string;
  title: string;
  type?: string;
  url: string;
  author?: string;
  level?: number;
  top?: boolean;
  score?: number;
  note?: string;
}

export interface Skill {
  titleEn?: string;
  id: string;
  title: string;
  desc: string;
  resourceCount?: number;
  resources?: MaterialItem[];
  paidCourse?: string;
  paidPrice?: number;
  paidUrl?: string;
  disciplineId: string;
  disciplineName: string;
  index: number;
}

export interface DeepLink {
  label: string;
  url: string;
}

export interface Discipline {
  nameEn?: string;
  id: string;
  code?: string;
  name: string;
  perimeter?: string;
  accent: string;
  summary: string;
  connections: string[];
  deepLink?: DeepLink;
  skills: Skill[];
  index: number;
  materialsLabel?: string;
}

export interface TuitionBenchmark {
  discipline: string;
  label: string;
  amount: number;
}

export interface OrbitalTool {
  descEn?: string;
  id: string;
  tier?: number;
  featured?: boolean;
  featuredLabel?: string | null;
  orbit?: boolean;
  side?: number;
  category: string;
  logo?: string;
  domain?: string | null;
  color?: string;
  name: string;
  cat: string;
  desc?: string;
  badge?: string | null;
  url?: string | null;
  disciplines: string[];
  sponsor?: boolean;
}

export interface SkillTreeData {
  meta: {
    title: string;
    domain: string;
  };
  series: Array<{
    name: string;
    url: string;
    current?: boolean;
    external?: boolean;
  }>;
  tuitionBenchmarks: TuitionBenchmark[];
  disciplines: Discipline[];
  orbitalTools: OrbitalTool[];
}

export interface BrandSvgIcon {
  bg: string;
  fg: string;
  svg: string;
}

export interface SourceInfo {
  domain: string;
  iconDomain?: string;
  label: string;
  favicon: string;
  color: string;
  svgIcon: BrandSvgIcon | null;
}

export type LensMode = "skills" | "tools";
export type ViewLevel = 1 | 2 | 3;

export interface CameraState {
  rot: number;
  targetRot: number;
  rotVel: number;
  level2Blend: number;
  l2Vel: number;
  level3Blend: number;
  l3Vel: number;
  focusSmooth: number;
  focusVel: number;
  starRot: number;
  targetStarRot: number;
  starVel: number;
  toolsRot: number;
  targetToolsRot: number;
  toolsVel: number;
  toolsPanelBlend: number;
  toolsPanelVel: number;
  orbitAngle: number;
  orbitSpeed: number;
}

export interface AppState {
  lens: LensMode;
  level: ViewLevel;
  selectedDiscId: string | null;
  selectedSkillId: string | null;
  focusedSkillIdx: number;
  hoveredDiscId: string | null;
  hoveredSkillId: string | null;
  hoveredOrbitId: string | null;
  resourceFilter: string;
  resourceQuery: string;
  resourceLimit: number;
  toolCategory: string;
  toolQuery: string;
  learned: Set<string>;
  learnedMaterials: Set<string>;
  savedTools: Set<string>;
  cam: CameraState;
}

export interface StatsSummary {
  totalSkills: number;
  totalDisciplines: number;
  totalResources: number;
  learnedCount: number;
  learnedMaterialsCount: number;
  totalTuitionPool: number;
}

export type HitTarget =
  | {
      shape: "rect";
      type: "resource";
      url: string;
      title: string;
      x1: number;
      x2: number;
      y1: number;
      y2: number;
    }
  | {
      shape?: "circle";
      type: "discipline";
      id: string;
      x: number;
      y: number;
      r: number;
    }
  | {
      shape: "rect";
      type: "discipline";
      id: string;
      x1: number;
      x2: number;
      y1: number;
      y2: number;
    }
  | {
      shape?: "circle";
      type: "skill";
      id: string;
      discId: string;
      skillIdx?: number;
      x: number;
      y: number;
      r: number;
    }
  | {
      shape: "rect";
      type: "skill";
      id: string;
      discId: string;
      skillIdx: number;
      x1: number;
      x2: number;
      y1: number;
      y2: number;
    }
  | {
      shape?: "circle";
      type: "orbit";
      id: string;
      tool: OrbitalTool;
      x: number;
      y: number;
      r: number;
    }
  | {
      shape?: "circle";
      type: "resource";
      url: string;
      title: string;
      x: number;
      y: number;
      r: number;
    };

export interface TooltipData {
  visible: boolean;
  x: number;
  y: number;
  kicker: string;
  title: string;
  subtitle: string;
}
