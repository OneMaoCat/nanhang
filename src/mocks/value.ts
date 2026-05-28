/**
 * 价值评估模块 mock 数据
 *
 * 两大类：
 *  1) BusinessOutcome — 业务结果（由业务方批量导入）
 *  2) AssetValue      — 资产价值（平台基于多 method 计算产出）
 *
 * 一期仅提供展示层所需的稳定假数据，计算逻辑放到后续实现。
 */

/* ============ 业务结果 ============ */

export type OutcomeScope = 'global' | 'scenario' | 'task';
export type OutcomeType =
  | 'cost_saving'
  | 'revenue'
  | 'efficiency'
  | 'custom';

export const OUTCOME_SCOPE_LABEL: Record<OutcomeScope, string> = {
  global: '全局',
  scenario: '场景',
  task: '任务',
};

export const OUTCOME_TYPE_LABEL: Record<OutcomeType, string> = {
  cost_saving: '成本节约',
  revenue: '收入',
  efficiency: '效率提升',
  custom: '自定义',
};

export interface BusinessOutcome {
  id: string;
  scope: OutcomeScope;
  scopeId?: string; // scope ≠ global 时存在
  scopeLabel?: string; // UI 友好显示（如场景名 / 任务名）
  outcomeType: OutcomeType;
  customTypeName?: string; // outcomeType = custom 时存在
  /** 度量值：金额（¥） / 效率提升（%） / 自定义数值 */
  value: number;
  /** 单位：¥ / % / 小时 / 次 等 */
  unit: string;
  /** 度量时间窗口起点 */
  measureStart: string; // ISO
  /** 度量时间窗口终点 */
  measureEnd: string; // ISO
  remark?: string;
  uploader: string;
  uploadedAt: string; // ISO
  /** 原始文件名 */
  sourceFile: string;
}

const todayISO = () => new Date().toISOString();
const daysAgoISO = (d: number) =>
  new Date(Date.now() - d * 24 * 3600 * 1000).toISOString();

export const BUSINESS_OUTCOMES: BusinessOutcome[] = [
  {
    id: 'BO-2025-0042',
    scope: 'scenario',
    scopeId: 'scn_dispatch',
    scopeLabel: '运控 / 放行决策',
    outcomeType: 'cost_saving',
    value: 1_286_000,
    unit: '¥',
    measureStart: daysAgoISO(30),
    measureEnd: daysAgoISO(0),
    remark: '放行决策自动化，减少人工调度 32 人日 / 月',
    uploader: '张欣·运控业务',
    uploadedAt: daysAgoISO(2),
    sourceFile: 'dispatch_cost_202510.xlsx',
  },
  {
    id: 'BO-2025-0041',
    scope: 'task',
    scopeId: 'task_rebook_auto',
    scopeLabel: '客服 · 自助改签',
    outcomeType: 'revenue',
    value: 482_000,
    unit: '¥',
    measureStart: daysAgoISO(30),
    measureEnd: daysAgoISO(0),
    remark: '自助改签成功率提升带来挽留收入',
    uploader: '李婷·客服业务',
    uploadedAt: daysAgoISO(3),
    sourceFile: 'rebook_revenue_202510.csv',
  },
  {
    id: 'BO-2025-0040',
    scope: 'scenario',
    scopeId: 'scn_attrib',
    scopeLabel: '运控 / 延误归因',
    outcomeType: 'efficiency',
    value: 46,
    unit: '%',
    measureStart: daysAgoISO(30),
    measureEnd: daysAgoISO(0),
    remark: '归因平均耗时从 12 分钟 → 6.5 分钟',
    uploader: '赵磊·运控业务',
    uploadedAt: daysAgoISO(5),
    sourceFile: 'attribution_efficiency.xlsx',
  },
  {
    id: 'BO-2025-0039',
    scope: 'global',
    outcomeType: 'cost_saving',
    value: 3_420_000,
    unit: '¥',
    measureStart: daysAgoISO(90),
    measureEnd: daysAgoISO(0),
    remark: 'Q3 平台整体成本节约（经财务口径核对）',
    uploader: '王海·财务',
    uploadedAt: daysAgoISO(7),
    sourceFile: 'q3_cost_saving_summary.xlsx',
  },
  {
    id: 'BO-2025-0038',
    scope: 'task',
    scopeId: 'task_notify_push',
    scopeLabel: '客服 · 异常通知推送',
    outcomeType: 'custom',
    customTypeName: 'NPS 提升',
    value: 8.2,
    unit: '分',
    measureStart: daysAgoISO(30),
    measureEnd: daysAgoISO(0),
    remark: '主动异常通知使 NPS 从 62.3 → 70.5',
    uploader: '陈辰·客户体验',
    uploadedAt: daysAgoISO(9),
    sourceFile: 'nps_lift.csv',
  },
  {
    id: 'BO-2025-0037',
    scope: 'scenario',
    scopeId: 'scn_cargo_accept',
    scopeLabel: '货运 / 收运判定',
    outcomeType: 'efficiency',
    value: 28,
    unit: '%',
    measureStart: daysAgoISO(30),
    measureEnd: daysAgoISO(0),
    uploader: '刘睿·货运业务',
    uploadedAt: daysAgoISO(12),
    sourceFile: 'cargo_accept_eff.xlsx',
  },
  {
    id: 'BO-2025-0036',
    scope: 'task',
    scopeId: 'task_maint_plan',
    scopeLabel: '机务 · 维修排程',
    outcomeType: 'cost_saving',
    value: 612_000,
    unit: '¥',
    measureStart: daysAgoISO(60),
    measureEnd: daysAgoISO(30),
    remark: '减少非计划停场 4 次',
    uploader: '孙皓·机务业务',
    uploadedAt: daysAgoISO(16),
    sourceFile: 'maint_cost.xlsx',
  },
];

/* ============ 资产价值 ============ */

export type ValueMethod = 'shapley' | 'usage' | 'kpi' | 'ab_test';

export const VALUE_METHOD_LABEL: Record<ValueMethod, string> = {
  shapley: 'Shapley 分摊',
  usage: '使用次数加权',
  kpi: 'KPI 贡献法',
  ab_test: 'A/B 测试',
};

export const VALUE_METHOD_DESC: Record<ValueMethod, string> = {
  shapley:
    '基于合作博弈论，将业务结果按资产在多次调用路径中的边际贡献进行公平分摊；最能体现组合效应，但计算成本较高。',
  usage:
    '以资产被调用的次数与权重为基础进行加权分摊；口径简单透明，但无法体现资产"单次价值"差异。',
  kpi: '将业务方导入的 KPI 改善按资产调用占比分摊到资产；依赖 KPI 度量时间与调用日志对齐。',
  ab_test:
    '基于对照组 / 实验组在同一任务上的业务结果差值，归因到新接入 / 新修订的资产。要求有对照样本。',
};

export interface AssetValueRow {
  assetId: string; // exp_xxx / skl_xxx
  assetKind: 'experience' | 'skill';
  assetName: string;
  domain: string;
  /** 最新综合价值分（0 ~ 10000 区间的"相对分"） */
  latestScore: number;
  /** 占平台总价值比例（0 ~ 1） */
  share: number;
  /** 当前排名（1 = 最高） */
  rank: number;
  /** 上一期排名，用于展示变化 */
  prevRank: number;
  /** 主计算方法（用户最关注的那一个） */
  primaryMethod: ValueMethod;
  /** 最近 8 次计算趋势（压缩展示） */
  spark: number[];
}

export interface MethodTrendPoint {
  at: string; // ISO
  score: number;
  share: number;
}

export interface AssetValueDetail {
  row: AssetValueRow;
  /** 每种方法的历次计算 */
  methodTrends: Record<ValueMethod, MethodTrendPoint[]>;
  /** 可选：已关联的业务结果 id */
  linkedOutcomeIds: string[];
}

/* ---- 稳定随机 ---- */
function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ASSET_SEEDS: Array<
  Pick<AssetValueRow, 'assetId' | 'assetKind' | 'assetName' | 'domain'> & {
    base: number;
    method: ValueMethod;
  }
> = [
  {
    assetId: 'exp_dispatch_auto_release',
    assetKind: 'experience',
    assetName: '放行决策自动化经验',
    domain: '运控',
    base: 9380,
    method: 'shapley',
  },
  {
    assetId: 'skl_delay_attrib',
    assetKind: 'skill',
    assetName: '延误归因技能',
    domain: '运控',
    base: 8620,
    method: 'kpi',
  },
  {
    assetId: 'exp_rebook_self_serve',
    assetKind: 'experience',
    assetName: '客服自助改签经验',
    domain: '客服',
    base: 7980,
    method: 'ab_test',
  },
  {
    assetId: 'skl_cargo_accept',
    assetKind: 'skill',
    assetName: '收运判定技能',
    domain: '货运',
    base: 6840,
    method: 'usage',
  },
  {
    assetId: 'exp_notify_anomaly',
    assetKind: 'experience',
    assetName: '异常通知推送经验',
    domain: '客服',
    base: 6120,
    method: 'shapley',
  },
  {
    assetId: 'skl_maint_schedule',
    assetKind: 'skill',
    assetName: '维修排程技能',
    domain: '机务',
    base: 5460,
    method: 'kpi',
  },
  {
    assetId: 'exp_ground_turnaround',
    assetKind: 'experience',
    assetName: '地服过站优化经验',
    domain: '地服',
    base: 4820,
    method: 'usage',
  },
  {
    assetId: 'skl_security_screen',
    assetKind: 'skill',
    assetName: '安保初筛技能',
    domain: '安保',
    base: 4010,
    method: 'ab_test',
  },
  {
    assetId: 'exp_weather_assess',
    assetKind: 'experience',
    assetName: '天气影响评估经验',
    domain: '运控',
    base: 3760,
    method: 'shapley',
  },
  {
    assetId: 'skl_seat_upgrade',
    assetKind: 'skill',
    assetName: '升舱推荐技能',
    domain: '客服',
    base: 3220,
    method: 'usage',
  },
  {
    assetId: 'exp_crew_pairing',
    assetKind: 'experience',
    assetName: '机组配对经验',
    domain: '机务',
    base: 2910,
    method: 'kpi',
  },
  {
    assetId: 'skl_baggage_track',
    assetKind: 'skill',
    assetName: '行李追踪技能',
    domain: '地服',
    base: 2580,
    method: 'ab_test',
  },
];

const totalBase = ASSET_SEEDS.reduce((acc, s) => acc + s.base, 0);

export const ASSET_VALUE_ROWS: AssetValueRow[] = ASSET_SEEDS.map((s, idx) => {
  const rnd = mulberry32(idx * 997 + 31);
  const spark: number[] = [];
  let last = s.base * 0.82;
  for (let i = 0; i < 8; i++) {
    last = last * (1 + (rnd() - 0.45) * 0.08);
    spark.push(Math.round(last));
  }
  // 让末位接近 base
  spark[spark.length - 1] = s.base;

  const rank = idx + 1;
  const prevRank = Math.max(
    1,
    Math.min(ASSET_SEEDS.length, rank + Math.round((rnd() - 0.5) * 4)),
  );

  return {
    assetId: s.assetId,
    assetKind: s.assetKind,
    assetName: s.assetName,
    domain: s.domain,
    latestScore: s.base,
    share: s.base / totalBase,
    rank,
    prevRank,
    primaryMethod: s.method,
    spark,
  };
});

export function getAssetValueDetail(assetId: string): AssetValueDetail | null {
  const row = ASSET_VALUE_ROWS.find((r) => r.assetId === assetId);
  if (!row) return null;

  const methods: ValueMethod[] = ['shapley', 'usage', 'kpi', 'ab_test'];
  const now = Date.now();
  const points = 12;

  const trends = {} as Record<ValueMethod, MethodTrendPoint[]>;
  methods.forEach((m, mi) => {
    const rnd = mulberry32(
      row.assetId.split('').reduce((a, c) => a + c.charCodeAt(0), 0) +
        mi * 131,
    );
    // 不同 method 给出不同倍率（让差异可辨识）
    const factor =
      m === row.primaryMethod
        ? 1
        : m === 'shapley'
          ? 0.92
          : m === 'usage'
            ? 0.78
            : m === 'kpi'
              ? 0.86
              : 0.74;

    const arr: MethodTrendPoint[] = [];
    let last = row.latestScore * factor * 0.7;
    for (let i = 0; i < points; i++) {
      last = last * (1 + (rnd() - 0.4) * 0.06);
      arr.push({
        at: new Date(now - (points - 1 - i) * 7 * 24 * 3600 * 1000).toISOString(),
        score: Math.round(last),
        share:
          (last /
            (totalBase * (m === row.primaryMethod ? 1 : factor + 0.1))) *
          (0.9 + rnd() * 0.2),
      });
    }
    // 最末期与 row.latestScore 对齐（仅 primaryMethod）
    if (m === row.primaryMethod) {
      arr[arr.length - 1] = {
        ...arr[arr.length - 1],
        score: row.latestScore,
        share: row.share,
      };
    }
    trends[m] = arr;
  });

  return {
    row,
    methodTrends: trends,
    linkedOutcomeIds: BUSINESS_OUTCOMES.filter((_, i) => i % 3 === 0).map(
      (o) => o.id,
    ),
  };
}

/* ============ 上传文件预览（前 10 行）mock ============ */
/**
 * 返回值：
 *  - headers: 列名
 *  - rows: 前 10 行（字符串数组，长度与 headers 对齐）
 * 一期不做真实解析，直接用本地固定样例。
 */
export function mockPreviewCsv(filename: string) {
  const lower = filename.toLowerCase();
  const isEfficiency = lower.includes('eff') || lower.includes('nps');
  if (isEfficiency) {
    return {
      headers: ['date', 'scenario_id', 'metric', 'lift_percent', 'note'],
      rows: [
        ['2025-10-01', 'scn_attrib', 'avg_handle_min', '46', '归因耗时下降'],
        ['2025-10-02', 'scn_attrib', 'avg_handle_min', '44', ''],
        ['2025-10-03', 'scn_attrib', 'avg_handle_min', '48', ''],
        ['2025-10-04', 'scn_attrib', 'avg_handle_min', '45', ''],
        ['2025-10-05', 'scn_attrib', 'avg_handle_min', '47', ''],
        ['2025-10-06', 'scn_attrib', 'avg_handle_min', '46', ''],
        ['2025-10-07', 'scn_attrib', 'avg_handle_min', '49', ''],
        ['2025-10-08', 'scn_attrib', 'avg_handle_min', '46', ''],
        ['2025-10-09', 'scn_attrib', 'avg_handle_min', '45', ''],
        ['2025-10-10', 'scn_attrib', 'avg_handle_min', '47', ''],
      ],
    };
  }

  return {
    headers: [
      'date',
      'scenario_id',
      'amount_cny',
      'currency',
      'period_start',
      'period_end',
      'note',
    ],
    rows: [
      [
        '2025-10-01',
        'scn_dispatch',
        '42850',
        'CNY',
        '2025-10-01',
        '2025-10-01',
        '早晚高峰放行',
      ],
      [
        '2025-10-02',
        'scn_dispatch',
        '40120',
        'CNY',
        '2025-10-02',
        '2025-10-02',
        '',
      ],
      [
        '2025-10-03',
        'scn_dispatch',
        '43990',
        'CNY',
        '2025-10-03',
        '2025-10-03',
        '',
      ],
      [
        '2025-10-04',
        'scn_dispatch',
        '41230',
        'CNY',
        '2025-10-04',
        '2025-10-04',
        '',
      ],
      [
        '2025-10-05',
        'scn_dispatch',
        '44810',
        'CNY',
        '2025-10-05',
        '2025-10-05',
        '',
      ],
      [
        '2025-10-06',
        'scn_dispatch',
        '42090',
        'CNY',
        '2025-10-06',
        '2025-10-06',
        '',
      ],
      [
        '2025-10-07',
        'scn_dispatch',
        '43560',
        'CNY',
        '2025-10-07',
        '2025-10-07',
        '',
      ],
      [
        '2025-10-08',
        'scn_dispatch',
        '42770',
        'CNY',
        '2025-10-08',
        '2025-10-08',
        '',
      ],
      [
        '2025-10-09',
        'scn_dispatch',
        '41940',
        'CNY',
        '2025-10-09',
        '2025-10-09',
        '',
      ],
      [
        '2025-10-10',
        'scn_dispatch',
        '43380',
        'CNY',
        '2025-10-10',
        '2025-10-10',
        '',
      ],
    ],
  };
}

/* ============ 系统字段清单（用于字段映射） ============ */
export interface SystemField {
  key: string;
  label: string;
  required: boolean;
  hint?: string;
}

export const SYSTEM_FIELDS: SystemField[] = [
  { key: 'amount', label: '金额 / 数值', required: true, hint: '必填：价值度量本体' },
  { key: 'measure_time', label: '度量时间', required: true, hint: '必填：支持 ISO 或 YYYY-MM-DD' },
  { key: 'unit', label: '单位', required: false, hint: '如 CNY / % / 小时' },
  { key: 'scenario_id', label: '场景标识', required: false, hint: 'scope=场景/任务 时建议提供' },
];

export const METRIC_UPDATED_AT = daysAgoISO(0);