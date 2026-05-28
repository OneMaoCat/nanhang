// Mock data for the Dashboard module (一期 8 看板).
// Keep lightweight — this is still the skeleton phase, no high-fidelity.

// ───────────────────────── Shared types ─────────────────────────

export type LifecycleKey = 'active' | 'candidate' | 'retired';
export type ValidationKey = 'verified' | 'unverified' | 'rejected' | 'reviewing';
export type AssetKind = 'experience' | 'skill';

export interface TrendPoint {
  date: string; // YYYY-MM-DD
  experienceCount: number;
  skillCount: number;
  traceCount: number;
}

export interface DomainStat {
  domain: string;
  experienceCount: number;
  skillCount: number;
}

export interface UsageRankRow {
  id: string;
  name: string;
  kind: AssetKind;
  domain: string;
  callCount: number;
  prevCallCount: number; // last period, used to compute delta
  lastCalledAt: string;
}

export interface HeatmapAsset {
  id: string;
  name: string;
  kind: AssetKind;
  domain: string;
  /** Array length matches number of time buckets; values are call counts */
  series: number[];
}

export interface TraceSceneStat {
  scene: string;
  count: number;
}

export interface TraceActorStat {
  actor: string;
  actorRole: 'business' | 'algo_dev' | 'admin';
  traceCount: number;
  extractedExperienceCount: number;
}

export type ExtractionStatus = 'queued' | 'running' | 'completed' | 'failed';

export interface ExtractionFailedRow {
  id: string;
  traceId: string;
  traceTitle: string;
  failedAt: string;
  reason: string;
  retries: number;
}

export interface ValueContributionRow {
  id: string;
  name: string;
  kind: AssetKind;
  method: 'reuse_frequency' | 'trace_coverage' | 'outcome_impact';
  score: number;
  share: number; // 0-1
  rank: number;
  rankChange: number; // positive = moved up
}

// ───────────────────────── Utilities ─────────────────────────

const hoursAgo = (h: number) =>
  new Date(Date.now() - h * 3600_000).toISOString();

const daysAgoStr = (d: number) => {
  const date = new Date(Date.now() - d * 86400_000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

// Tiny seeded PRNG (Mulberry32) — gives deterministic but natural-looking data
function makeRng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ───────────────────────── 1. 资产规模总览 ─────────────────────────

export interface ScaleOverview {
  skillCount: number;
  experienceCount: number;
  traceCount: number;
  deltas: {
    skillCount: number;
    experienceCount: number;
    traceCount: number;
  };
  trend: TrendPoint[];
  dataUpdatedAt: string;
}

function buildTrend(days: number): TrendPoint[] {
  const rand = makeRng(0x9e3779b9);
  const expSpikes = new Set([3, 9, 16, 22, 27]);
  const skillSpikes = new Set([5, 12, 20, 25]);
  const traceSpikes = new Set([2, 8, 14, 19, 26]);
  const quietDays = new Set([1, 7, 8, 14, 15, 21, 28]);

  const result: TrendPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const idx = days - 1 - i;
    if (quietDays.has(idx)) {
      result.push({
        date: daysAgoStr(i),
        experienceCount: Math.floor(rand() * 2),
        skillCount: Math.floor(rand() * 2),
        traceCount: 4 + Math.floor(rand() * 5),
      });
      continue;
    }
    const baseExp = 3 + Math.sin(idx / 4) * 1.5;
    const baseSkill = 2 + Math.cos(idx / 5) * 1.2;
    const baseTrace = 18 + Math.sin(idx / 3) * 4;
    let exp = Math.max(0, Math.round(baseExp + (rand() - 0.3) * 5));
    let skill = Math.max(0, Math.round(baseSkill + (rand() - 0.3) * 4));
    let trace = Math.max(1, Math.round(baseTrace + (rand() - 0.4) * 12));
    if (expSpikes.has(idx)) exp += 4 + Math.floor(rand() * 4);
    if (skillSpikes.has(idx)) skill += 3 + Math.floor(rand() * 3);
    if (traceSpikes.has(idx)) trace += 10 + Math.floor(rand() * 8);
    result.push({
      date: daysAgoStr(i),
      experienceCount: exp,
      skillCount: skill,
      traceCount: trace,
    });
  }
  return result;
}

export const SCALE_OVERVIEW: ScaleOverview = {
  skillCount: 62,
  experienceCount: 124,
  traceCount: 1847,
  deltas: {
    skillCount: 4,
    experienceCount: 8,
    traceCount: 142,
  },
  trend: buildTrend(30),
  dataUpdatedAt: hoursAgo(0.05),
};

// ───────────────────────── 2. 状态分布 ─────────────────────────

export interface StatusDistribution {
  skillLifecycle: Record<LifecycleKey, number>;
  skillValidation: Record<ValidationKey, number>;
  experienceLifecycle: Record<LifecycleKey, number>;
  experienceValidation: Record<ValidationKey, number>;
  dataUpdatedAt: string;
}

export const STATUS_DISTRIBUTION: StatusDistribution = {
  skillLifecycle: { active: 46, candidate: 11, retired: 5 },
  skillValidation: { verified: 44, unverified: 12, rejected: 4, reviewing: 2 },
  experienceLifecycle: { active: 96, candidate: 20, retired: 8 },
  experienceValidation: {
    verified: 94,
    unverified: 18,
    rejected: 8,
    reviewing: 4,
  },
  dataUpdatedAt: hoursAgo(0.15),
};

// ───────────────────────── 3. 领域分布 ─────────────────────────

export interface DomainDistribution {
  /**
   * Per-domain counts. A single asset may contribute to multiple domains
   * (one-to-many), so the sum of counts MAY exceed total asset count.
   */
  items: DomainStat[];
  totalExperiences: number;
  totalSkills: number;
  /** Sum of contributions — typically >= total, reflects multi-label */
  totalExperienceContributions: number;
  totalSkillContributions: number;
  dataUpdatedAt: string;
}

export const DOMAIN_DISTRIBUTION: DomainDistribution = {
  items: [
    { domain: '运控', experienceCount: 38, skillCount: 18 },
    { domain: '客服', experienceCount: 26, skillCount: 14 },
    { domain: '机务', experienceCount: 22, skillCount: 12 },
    { domain: '地服', experienceCount: 18, skillCount: 9 },
    { domain: '货运', experienceCount: 12, skillCount: 6 },
    { domain: '安保', experienceCount: 8, skillCount: 3 },
  ],
  totalExperiences: 124,
  totalSkills: 62,
  totalExperienceContributions: 124 + 14, // multi-label adds ~14 contributions
  totalSkillContributions: 62 + 8,
  dataUpdatedAt: hoursAgo(0.3),
};

// ───────────────────────── 4. 复用排行 ─────────────────────────

export const USAGE_RANKING_SKILL: UsageRankRow[] = [
  {
    id: 'S-088',
    name: '航班延误根因归因',
    kind: 'skill',
    domain: '运控',
    callCount: 862,
    prevCallCount: 731,
    lastCalledAt: hoursAgo(0.5),
  },
  {
    id: 'S-042',
    name: '机组排班冲突检测',
    kind: 'skill',
    domain: '运控',
    callCount: 634,
    prevCallCount: 620,
    lastCalledAt: hoursAgo(1.2),
  },
  {
    id: 'S-091',
    name: '不正常航班旅客安置编排',
    kind: 'skill',
    domain: '客服',
    callCount: 512,
    prevCallCount: 388,
    lastCalledAt: hoursAgo(2.3),
  },
  {
    id: 'S-027',
    name: '机务定检计划顺延判定',
    kind: 'skill',
    domain: '机务',
    callCount: 388,
    prevCallCount: 402,
    lastCalledAt: hoursAgo(3.8),
  },
  {
    id: 'S-105',
    name: '侧风落地限制判定',
    kind: 'skill',
    domain: '运控',
    callCount: 276,
    prevCallCount: 214,
    lastCalledAt: hoursAgo(5.6),
  },
  {
    id: 'S-063',
    name: '危险品收运审批',
    kind: 'skill',
    domain: '货运',
    callCount: 214,
    prevCallCount: 233,
    lastCalledAt: hoursAgo(7.2),
  },
  {
    id: 'S-055',
    name: '过站时间压缩评估',
    kind: 'skill',
    domain: '地服',
    callCount: 182,
    prevCallCount: 168,
    lastCalledAt: hoursAgo(9.1),
  },
  {
    id: 'S-077',
    name: '国际中转行李赔付计算',
    kind: 'skill',
    domain: '客服',
    callCount: 141,
    prevCallCount: 128,
    lastCalledAt: hoursAgo(12.4),
  },
];

export const USAGE_RANKING_EXPERIENCE: UsageRankRow[] = [
  {
    id: 'E-2341',
    name: '联程航段例外分支归因',
    kind: 'experience',
    domain: '运控',
    callCount: 1124,
    prevCallCount: 944,
    lastCalledAt: hoursAgo(0.8),
  },
  {
    id: 'E-2200',
    name: '天气返航站台重排',
    kind: 'experience',
    domain: '运控',
    callCount: 742,
    prevCallCount: 623,
    lastCalledAt: hoursAgo(1.5),
  },
  {
    id: 'E-2298',
    name: '高级会员改签优先策略',
    kind: 'experience',
    domain: '客服',
    callCount: 586,
    prevCallCount: 602,
    lastCalledAt: hoursAgo(2.1),
  },
  {
    id: 'E-2338',
    name: '行李中转赔付标准',
    kind: 'experience',
    domain: '客服',
    callCount: 412,
    prevCallCount: 355,
    lastCalledAt: hoursAgo(3.4),
  },
  {
    id: 'E-2256',
    name: 'APU 异常应急执行清单',
    kind: 'experience',
    domain: '机务',
    callCount: 338,
    prevCallCount: 316,
    lastCalledAt: hoursAgo(4.7),
  },
  {
    id: 'E-2315',
    name: '国际货运安检异常处理',
    kind: 'experience',
    domain: '货运',
    callCount: 241,
    prevCallCount: 268,
    lastCalledAt: hoursAgo(6.9),
  },
  {
    id: 'E-2282',
    name: '廊桥靠接延误补救',
    kind: 'experience',
    domain: '地服',
    callCount: 188,
    prevCallCount: 172,
    lastCalledAt: hoursAgo(10.1),
  },
  {
    id: 'E-2270',
    name: '安检异常联动通报',
    kind: 'experience',
    domain: '安保',
    callCount: 124,
    prevCallCount: 118,
    lastCalledAt: hoursAgo(14.5),
  },
];

// ───────────────────────── 5. 调用热力图 ─────────────────────────

/** Build 7×20 heatmap data (7 days × 20 assets) with natural noise */
function buildHeatmap(
  kind: AssetKind,
  source: UsageRankRow[],
): HeatmapAsset[] {
  const rand = makeRng(kind === 'skill' ? 0x12345 : 0x67890);
  return source.slice(0, 8).map((row) => ({
    id: row.id,
    name: row.name,
    kind,
    domain: row.domain,
    series: Array.from({ length: 7 }, (_, i) => {
      const base = row.callCount / 7 / 7; // average per bucket (roughly)
      const noise = (rand() - 0.3) * base * 1.6;
      const spike = rand() > 0.82 ? base * 1.8 : 0;
      return Math.max(0, Math.round(base + noise + spike));
    }),
  }));
}

export const USAGE_HEATMAP_SKILL = buildHeatmap('skill', USAGE_RANKING_SKILL);
export const USAGE_HEATMAP_EXPERIENCE = buildHeatmap(
  'experience',
  USAGE_RANKING_EXPERIENCE,
);

// ───────────────────────── 6. Trace 统计 ─────────────────────────

export interface TraceStats {
  totalTraces: number;
  addedInPeriod: number;
  extractedExperienceCount: number;
  extractionRate: number; // 0-1

  countTrend: { date: string; count: number }[];
  sceneDistribution: TraceSceneStat[];
  actorTopN: TraceActorStat[];

  dataUpdatedAt: string;
}

export const TRACE_STATS: TraceStats = {
  totalTraces: 1847,
  addedInPeriod: 142,
  extractedExperienceCount: 23,
  extractionRate: 23 / 142,

  countTrend: buildTrend(30).map((p) => ({
    date: p.date,
    count: p.traceCount,
  })),

  sceneDistribution: [
    { scene: '归因分析', count: 412 },
    { scene: '排班冲突', count: 286 },
    { scene: '改签决策', count: 218 },
    { scene: '放行判定', count: 164 },
    { scene: '应急处置', count: 122 },
    { scene: '收运审批', count: 88 },
    { scene: '其他', count: 45 },
  ],

  actorTopN: [
    {
      actor: '张弛远',
      actorRole: 'algo_dev',
      traceCount: 186,
      extractedExperienceCount: 9,
    },
    {
      actor: '钱思睿',
      actorRole: 'algo_dev',
      traceCount: 142,
      extractedExperienceCount: 6,
    },
    {
      actor: '陈静宜',
      actorRole: 'business',
      traceCount: 128,
      extractedExperienceCount: 4,
    },
    {
      actor: '王启明',
      actorRole: 'algo_dev',
      traceCount: 96,
      extractedExperienceCount: 3,
    },
    {
      actor: '赵鹤鸣',
      actorRole: 'admin',
      traceCount: 74,
      extractedExperienceCount: 1,
    },
  ],

  dataUpdatedAt: hoursAgo(0.1),
};

// ───────────────────────── 7. 经验提取队列 ─────────────────────────

export interface ExtractionQueueState {
  queueDistribution: Record<ExtractionStatus, number>;
  failed: ExtractionFailedRow[];
  oldestQueuedMinutes: number;
  avgDurationSec: number;
  dataUpdatedAt: string;
}

export const EXTRACTION_QUEUE: ExtractionQueueState = {
  queueDistribution: {
    queued: 12,
    running: 3,
    completed: 127,
    failed: 6,
  },
  failed: [
    {
      id: 'EX-801',
      traceId: 'T-20240518-03',
      traceTitle: '货机紧急返航处置',
      failedAt: hoursAgo(1.5),
      reason: 'LLM 超时',
      retries: 2,
    },
    {
      id: 'EX-803',
      traceId: 'T-20240518-07',
      traceTitle: '侧风超限放行复核',
      failedAt: hoursAgo(3.2),
      reason: '输出字段缺失：trigger_conditions',
      retries: 1,
    },
    {
      id: 'EX-804',
      traceId: 'T-20240518-11',
      traceTitle: '联程航段重开放行',
      failedAt: hoursAgo(5.8),
      reason: 'Schema 校验失败',
      retries: 3,
    },
    {
      id: 'EX-807',
      traceId: 'T-20240517-22',
      traceTitle: '旅客大面积滞留应急',
      failedAt: hoursAgo(9.4),
      reason: 'LLM 返回空内容',
      retries: 2,
    },
    {
      id: 'EX-810',
      traceId: 'T-20240517-29',
      traceTitle: '危险品标签识别异常',
      failedAt: hoursAgo(14.2),
      reason: '源 Trace 字段缺失',
      retries: 1,
    },
    {
      id: 'EX-815',
      traceId: 'T-20240516-18',
      traceTitle: '国际改签系统回退',
      failedAt: hoursAgo(22.1),
      reason: 'LLM 超时',
      retries: 3,
    },
  ],
  oldestQueuedMinutes: 42,
  avgDurationSec: 18,
  dataUpdatedAt: hoursAgo(0.05),
};

// ───────────────────────── 8. 价值贡献排行 ─────────────────────────

export const VALUE_CONTRIBUTION: ValueContributionRow[] = [
  {
    id: 'E-2341',
    name: '联程航段例外分支归因',
    kind: 'experience',
    method: 'reuse_frequency',
    score: 94.2,
    share: 0.086,
    rank: 1,
    rankChange: 0,
  },
  {
    id: 'S-088',
    name: '航班延误根因归因',
    kind: 'skill',
    method: 'trace_coverage',
    score: 91.8,
    share: 0.078,
    rank: 2,
    rankChange: 1,
  },
  {
    id: 'E-2200',
    name: '天气返航站台重排',
    kind: 'experience',
    method: 'reuse_frequency',
    score: 87.3,
    share: 0.066,
    rank: 3,
    rankChange: -1,
  },
  {
    id: 'S-042',
    name: '机组排班冲突检测',
    kind: 'skill',
    method: 'outcome_impact',
    score: 84.5,
    share: 0.061,
    rank: 4,
    rankChange: 2,
  },
  {
    id: 'E-2298',
    name: '高级会员改签优先策略',
    kind: 'experience',
    method: 'outcome_impact',
    score: 81.2,
    share: 0.055,
    rank: 5,
    rankChange: -1,
  },
  {
    id: 'S-091',
    name: '不正常航班旅客安置编排',
    kind: 'skill',
    method: 'reuse_frequency',
    score: 78.6,
    share: 0.048,
    rank: 6,
    rankChange: 3,
  },
  {
    id: 'E-2338',
    name: '行李中转赔付标准',
    kind: 'experience',
    method: 'reuse_frequency',
    score: 75.1,
    share: 0.042,
    rank: 7,
    rankChange: 0,
  },
  {
    id: 'S-027',
    name: '机务定检计划顺延判定',
    kind: 'skill',
    method: 'trace_coverage',
    score: 72.4,
    share: 0.038,
    rank: 8,
    rankChange: -2,
  },
];

// Common constants shared across dashboards
export const DASHBOARD_DOMAINS = ['运控', '客服', '机务', '货运', '地服', '安保'];
export const DASHBOARD_SCENARIOS = [
  '归因',
  '排班',
  '放行',
  '改签',
  '收运',
  '通知',
  '应急',
];