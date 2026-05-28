// Mock Experience 数据 - 原子资产业务经验管理系统
// 覆盖多领域、多状态组合

export type LifecycleStatus = 'candidate' | 'active' | 'retired';
export type ValidationStatus = 'unverified' | 'verified' | 'rejected';

export interface Experience {
  id: string;
  title: string;
  domain: string;
  lifecycle: LifecycleStatus;
  validation: ValidationStatus;
  version: string;
  sourceTraces: string[];
  tags: string[];
  updatedAt: string; // ISO
  updatedBy: {
    name: string;
    role: 'business' | 'algo_dev' | 'admin';
  };
  relatedSkillId?: string;
}

// ---------- 详情扩展 ----------
export interface StatusChange {
  at: string;
  actor: string;
  from: string;
  to: string;
  type: 'lifecycle' | 'validation';
  reason?: string;
}

export interface ExperienceVersion {
  version: string;
  publishedAt: string;
  publishedBy: string;
  changelog: string;
  current: boolean;
}

export interface AuditEntry {
  at: string;
  actor: string;
  actorRole: 'business' | 'algo_dev' | 'admin';
  action: string;
  detail?: string;
}

export interface RelatedSkill {
  id: string;
  name: string;
  version: string;
}

export interface ExperienceDetail extends Experience {
  createdAt: string;
  createdBy: { name: string; role: 'business' | 'algo_dev' | 'admin' };
  summary: string;
  body: string[]; // 正文多段
  applicableScenarios: string[];
  applicableAircraft: string[];
  statusChanges: StatusChange[];
  versions: ExperienceVersion[];
  audits: AuditEntry[];
  relatedSkills: RelatedSkill[];
  lifecycleNote?: string;
  validationNote?: string;
}

const authors = [
  { name: '张弛远', role: 'algo_dev' as const },
  { name: '李婉清', role: 'admin' as const },
  { name: '王启明', role: 'algo_dev' as const },
  { name: '陈静宜', role: 'business' as const },
  { name: '赵鹤鸣', role: 'admin' as const },
  { name: '钱思睿', role: 'algo_dev' as const },
];

const pick = <T>(arr: T[], i: number): T => arr[i % arr.length];

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

export const EXPERIENCES: Experience[] = [
  {
    id: 'E-2341',
    title: '航班延误根因分析流程 - 基于天气/机务/流控三维归因',
    domain: '运控',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.3',
    sourceTraces: ['T-8821', 'T-8805'],
    tags: ['根因分析', '延误', '运行'],
    updatedAt: hoursAgo(2),
    updatedBy: pick(authors, 0),
    relatedSkillId: 'S-088',
  },
  {
    id: 'E-2340',
    title: '客票改签规则提取 - 航段联程特殊处置',
    domain: '客服',
    lifecycle: 'candidate',
    validation: 'unverified',
    version: 'v2.0',
    sourceTraces: ['T-8815'],
    tags: ['客票', '改签', '联程'],
    updatedAt: hoursAgo(3),
    updatedBy: pick(authors, 1),
  },
  {
    id: 'E-2339',
    title: '机务故障分类 - APU 异常启动代码映射',
    domain: '机务',
    lifecycle: 'retired',
    validation: 'rejected',
    version: 'v1.1',
    sourceTraces: ['T-8790'],
    tags: ['机务', 'APU', '故障码'],
    updatedAt: hoursAgo(24),
    updatedBy: pick(authors, 2),
  },
  {
    id: 'E-2338',
    title: '行李延误处置流程 - 中转段赔付判定',
    domain: '地服',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.0',
    sourceTraces: ['T-8770'],
    tags: ['地服', '行李', '赔付'],
    updatedAt: hoursAgo(30),
    updatedBy: pick(authors, 3),
    relatedSkillId: 'S-076',
  },
  {
    id: 'E-2337',
    title: '货运特种品审核 - 锂电池空运分类判定',
    domain: '货运',
    lifecycle: 'candidate',
    validation: 'unverified',
    version: 'v1.2',
    sourceTraces: ['T-8750', 'T-8751'],
    tags: ['货运', '危险品', '锂电池'],
    updatedAt: hoursAgo(5),
    updatedBy: pick(authors, 4),
  },
  {
    id: 'E-2336',
    title: '航线时刻协调 - 枢纽机场过站衔接优化',
    domain: '运控',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v2.1',
    sourceTraces: ['T-8730'],
    tags: ['时刻', '枢纽', '过站'],
    updatedAt: hoursAgo(8),
    updatedBy: pick(authors, 0),
    relatedSkillId: 'S-052',
  },
  {
    id: 'E-2335',
    title: '常旅客等级升级规则 - 里程累计异常补录',
    domain: '客服',
    lifecycle: 'candidate',
    validation: 'verified',
    version: 'v1.0',
    sourceTraces: ['T-8715'],
    tags: ['常旅客', '里程'],
    updatedAt: hoursAgo(12),
    updatedBy: pick(authors, 1),
  },
  {
    id: 'E-2334',
    title: '不正常航班旅客安置 - 过夜协议酒店调度',
    domain: '客服',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.4',
    sourceTraces: ['T-8700', 'T-8701', 'T-8702'],
    tags: ['不正常航班', '旅客安置'],
    updatedAt: hoursAgo(14),
    updatedBy: pick(authors, 5),
    relatedSkillId: 'S-091',
  },
  {
    id: 'E-2333',
    title: '安保红线审查 - 武器弹药押运合规清单',
    domain: '安保',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.0',
    sourceTraces: ['T-8680'],
    tags: ['安保', '押运'],
    updatedAt: hoursAgo(20),
    updatedBy: pick(authors, 4),
  },
  {
    id: 'E-2332',
    title: '燃油加注最小应急量测算 - 备降场景权重',
    domain: '运控',
    lifecycle: 'candidate',
    validation: 'unverified',
    version: 'v0.9',
    sourceTraces: ['T-8660'],
    tags: ['燃油', '备降', '应急'],
    updatedAt: hoursAgo(26),
    updatedBy: pick(authors, 2),
  },
  {
    id: 'E-2331',
    title: '登机口变更旅客通知 - 多通道触发策略',
    domain: '地服',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v2.0',
    sourceTraces: ['T-8640'],
    tags: ['地服', '通知', '登机'],
    updatedAt: hoursAgo(28),
    updatedBy: pick(authors, 3),
    relatedSkillId: 'S-066',
  },
  {
    id: 'E-2330',
    title: '机组排班冲突识别 - 执勤期限与休息期叠加',
    domain: '机务',
    lifecycle: 'candidate',
    validation: 'unverified',
    version: 'v1.2',
    sourceTraces: ['T-8620'],
    tags: ['机组', '排班'],
    updatedAt: hoursAgo(34),
    updatedBy: pick(authors, 0),
  },
  {
    id: 'E-2329',
    title: '特殊旅客服务 - 无人陪伴儿童流程',
    domain: '客服',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.1',
    sourceTraces: ['T-8600'],
    tags: ['特服', 'UM'],
    updatedAt: hoursAgo(40),
    updatedBy: pick(authors, 1),
    relatedSkillId: 'S-044',
  },
  {
    id: 'E-2328',
    title: '货运冷链温控 - 医疗制品断链告警',
    domain: '货运',
    lifecycle: 'candidate',
    validation: 'rejected',
    version: 'v0.8',
    sourceTraces: ['T-8580'],
    tags: ['货运', '冷链', '医疗'],
    updatedAt: hoursAgo(48),
    updatedBy: pick(authors, 2),
  },
  {
    id: 'E-2327',
    title: '天气备降决策 - 能见度低于标准临时备降',
    domain: '运控',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v3.0',
    sourceTraces: ['T-8560', 'T-8561'],
    tags: ['天气', '备降', '决策'],
    updatedAt: hoursAgo(52),
    updatedBy: pick(authors, 4),
    relatedSkillId: 'S-033',
  },
  {
    id: 'E-2326',
    title: '地服保障时序 - 过站 35 分钟压缩方案',
    domain: '地服',
    lifecycle: 'retired',
    validation: 'verified',
    version: 'v1.0',
    sourceTraces: ['T-8540'],
    tags: ['地服', '过站', '保障'],
    updatedAt: hoursAgo(72),
    updatedBy: pick(authors, 3),
  },
  {
    id: 'E-2325',
    title: '应急救援协调 - 机上医疗事件处置分级',
    domain: '安保',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.2',
    sourceTraces: ['T-8520'],
    tags: ['应急', '医疗', '救援'],
    updatedAt: hoursAgo(80),
    updatedBy: pick(authors, 5),
    relatedSkillId: 'S-022',
  },
  {
    id: 'E-2324',
    title: '航线成本测算 - 燃油附加费浮动规则',
    domain: '运控',
    lifecycle: 'candidate',
    validation: 'unverified',
    version: 'v0.7',
    sourceTraces: ['T-8500'],
    tags: ['成本', '燃油费'],
    updatedAt: hoursAgo(96),
    updatedBy: pick(authors, 0),
  },
  {
    id: 'E-2323',
    title: '客舱服务标准 - 头等舱餐食个性化',
    domain: '客服',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.0',
    sourceTraces: ['T-8480'],
    tags: ['客舱', '餐食'],
    updatedAt: hoursAgo(110),
    updatedBy: pick(authors, 1),
  },
  {
    id: 'E-2322',
    title: '飞机适航检查 - AD 指令执行闭环确认',
    domain: '机务',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v2.3',
    sourceTraces: ['T-8460'],
    tags: ['机务', '适航', 'AD'],
    updatedAt: hoursAgo(120),
    updatedBy: pick(authors, 2),
    relatedSkillId: 'S-011',
  },
  {
    id: 'E-2321',
    title: '旅客投诉分级 - 投诉升级路径判定',
    domain: '客服',
    lifecycle: 'candidate',
    validation: 'rejected',
    version: 'v0.9',
    sourceTraces: ['T-8440'],
    tags: ['投诉', '升级'],
    updatedAt: hoursAgo(140),
    updatedBy: pick(authors, 3),
  },
  {
    id: 'E-2320',
    title: '飞行员训练记录 - 复训周期触发条件',
    domain: '机务',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.1',
    sourceTraces: ['T-8420'],
    tags: ['飞行员', '训练'],
    updatedAt: hoursAgo(160),
    updatedBy: pick(authors, 4),
  },
  {
    id: 'E-2319',
    title: '积分兑换规则 - 节假日动态溢价策略',
    domain: '客服',
    lifecycle: 'candidate',
    validation: 'unverified',
    version: 'v1.0',
    sourceTraces: ['T-8400'],
    tags: ['积分', '兑换'],
    updatedAt: hoursAgo(180),
    updatedBy: pick(authors, 5),
  },
  {
    id: 'E-2318',
    title: '航空器积冰处置 - 除冰液型号选择矩阵',
    domain: '机务',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.0',
    sourceTraces: ['T-8380'],
    tags: ['除冰', '积冰'],
    updatedAt: hoursAgo(200),
    updatedBy: pick(authors, 0),
    relatedSkillId: 'S-009',
  },
  {
    id: 'E-2317',
    title: '候机楼容流调配 - 旺季早高峰过站调整',
    domain: '地服',
    lifecycle: 'retired',
    validation: 'rejected',
    version: 'v0.5',
    sourceTraces: ['T-8360'],
    tags: ['候机楼', '容流'],
    updatedAt: hoursAgo(240),
    updatedBy: pick(authors, 1),
  },
  {
    id: 'E-2316',
    title: '货运舱位分配 - 腹舱可售容量预测',
    domain: '货运',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.4',
    sourceTraces: ['T-8340'],
    tags: ['货运', '舱位'],
    updatedAt: hoursAgo(260),
    updatedBy: pick(authors, 2),
    relatedSkillId: 'S-007',
  },
  {
    id: 'E-2315',
    title: '跑道入侵预警 - 塔台-机组双向确认机制',
    domain: '安保',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.0',
    sourceTraces: ['T-8320'],
    tags: ['跑道', '预警'],
    updatedAt: hoursAgo(280),
    updatedBy: pick(authors, 3),
  },
  {
    id: 'E-2314',
    title: '航班取消旅客改签 - 同公司优先原则',
    domain: '客服',
    lifecycle: 'candidate',
    validation: 'unverified',
    version: 'v0.8',
    sourceTraces: ['T-8300'],
    tags: ['取消', '改签'],
    updatedAt: hoursAgo(310),
    updatedBy: pick(authors, 4),
  },
  {
    id: 'E-2313',
    title: '噪音限制时段 - 夜航起降窗口规划',
    domain: '运控',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.2',
    sourceTraces: ['T-8280'],
    tags: ['噪音', '夜航'],
    updatedAt: hoursAgo(340),
    updatedBy: pick(authors, 5),
  },
  {
    id: 'E-2312',
    title: '机务签派放行 - MEL 保留故障合规判定',
    domain: '机务',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v2.0',
    sourceTraces: ['T-8260'],
    tags: ['签派', 'MEL'],
    updatedAt: hoursAgo(380),
    updatedBy: pick(authors, 0),
    relatedSkillId: 'S-004',
  },
];

export const DOMAINS = ['运控', '客服', '机务', '货运', '地服', '安保'];

// KPI 汇总（用于工作台）
export const KPI = {
  traceTotal: 12483,
  traceDelta: 82,
  experienceTotal: 2156,
  experiencePending: 18,
  skillTotal: 342,
  skillNew: 5,
  myTodo: 12,
  myTodoUrgent: 3,
};

// 待办（工作台）
export const TODOS = [
  { id: 'E-2340', type: 'Experience', title: '客票改签规则提取 - 待审核', action: '审核', urgent: true },
  { id: 'E-2337', type: 'Experience', title: '货运特种品审核 - 待审核', action: '审核', urgent: false },
  { id: 'S-088', type: 'Skill', title: '航班延误根因分析 v1.3 - 修订申请', action: '查看', urgent: true },
  { id: 'E-2332', type: 'Experience', title: '燃油加注最小应急量测算 - 修订', action: '修订', urgent: false },
  { id: 'E-2330', type: 'Experience', title: '机组排班冲突识别 - 复核驳回项', action: '复核', urgent: true },
];

// 最近审计动态（工作台）
export const AUDIT_LOG = [
  { actor: '李婉清', action: '通过审核', target: 'E-2336 航线时刻协调', time: '2h 前' },
  { actor: '张弛远', action: '发布新版本', target: 'S-088 v1.3', time: '3h 前' },
  { actor: '赵鹤鸣', action: '驳回', target: 'E-2339 机务故障分类', time: '5h 前' },
  { actor: '钱思睿', action: '修订', target: 'E-2334 不正常航班旅客安置', time: '8h 前' },
  { actor: '李婉清', action: '归档', target: 'E-2326 地服保障时序', time: '1d 前' },
];

// ---------- 详情构造器 ----------
const dAgo = (d: number) => new Date(Date.now() - d * 86400_000).toISOString();
const hAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

const DOMAIN_BODY: Record<string, string[]> = {
  运控: [
    '该经验来自多个真实运行日执行轨迹的聚合抽象，覆盖了签派、流控、机务与气象四个子域之间的协同判定流程。',
    '当航班出现预计延误阈值超过 60 分钟时，系统应依据航司当日策略，按照 [天气—流控—机务—运保] 的固定优先级开展根因归因，对尚无明确归因的延误事件采用概率权重降级处理。',
    '在归因完成后，应写入延误原因代码并同步至 AOC 协同视图，避免下游调度与签派出现二次冲突。',
  ],
  客服: [
    '本经验抽象自多起涉及特殊旅客与联程航段的改签、退票与赔付类客诉处置案例。',
    '核心原则：先合规、后体验。任何与运价规则、IATA 或民航局规章相冲突的承诺，均需触发二线审核与补登记。',
    '对于跨航司联程，需额外核对承运协议的 Interline 条款，必要时转入人工处置而非自助通道。',
  ],
  机务: [
    '该经验源自机务放行与故障保留的一系列真实处置记录，主要回答"MEL 保留项目在多种组合下如何判定可放行"这一高频问题。',
    '放行判定应严格依据当前机型手册对应章节，同时交叉校验维护文件与 AD/SB 符合性状态。',
    '若保留项目间存在叠加影响（例如冗余系统同时降级），必须由签派主任与机务值班主管共同确认后方可放行。',
  ],
  货运: [
    '本经验覆盖特种货物（含危险品、冷链、动物等）在收运、分拣与装机环节的合规控制要点。',
    '特别关注锂电池分类判定、ULD 温控记录完整性以及危险品 NOTOC 与装机位图的对应关系。',
  ],
  地服: [
    '本经验源自多个基地机场的保障作业流程整合，重点在于过站压缩、行李中转及特殊旅客接送环节的时序与责任边界。',
    '过站 35 分钟压缩方案需依赖：登机口就近、行李优先、CUTE 预结算三个前置条件；缺一则回退至标准过站。',
  ],
  安保: [
    '本经验聚焦于航空安保事件的分级响应与多方协同机制，用于统一各站的上报路径与决策节点。',
    '任何涉及武器弹药、疑似爆炸物或客舱失序事件，均按 T1/T2/T3 三级响应模板执行。',
  ],
};

const DOMAIN_SCENARIOS: Record<string, string[]> = {
  运控: ['航班延误根因归因', 'AOC 协同视图写入', '大面积延误场景下的快速分诊'],
  客服: ['运价规则冲突旅客处置', '联程航段改签', '非自愿退改赔付判定'],
  机务: ['MEL 保留项目放行', '维护文件交叉校验', '多保留项叠加影响评估'],
  货运: ['特种货物收运', '危险品 NOTOC 核对', '冷链断链告警处置'],
  地服: ['过站时序压缩', '不正常航班旅客安置', '行李中转责任划分'],
  安保: ['安保事件分级响应', '武器押运合规', '客舱失序事件处置'],
};

const AIRCRAFT_POOL = ['A320 系列', 'A330 系列', 'A350-900', 'B737 NG', 'B737 MAX', 'B787-9', 'ARJ21', 'C909'];
const aircraftFor = (id: string): string[] => {
  const seed = parseInt(id.replace(/\D/g, '').slice(-2) || '0', 10);
  const out = new Set<string>();
  for (let i = 0; i < 3; i++) {
    out.add(AIRCRAFT_POOL[(seed + i * 3) % AIRCRAFT_POOL.length]);
  }
  return Array.from(out);
};

const versionHistoryFor = (current: string): ExperienceVersion[] => {
  const parts = current.replace('v', '').split('.').map((n) => parseInt(n, 10) || 0);
  const history: ExperienceVersion[] = [];
  let [major, minor] = parts;
  let d = 0;
  // 最多回溯 4 个版本
  for (let i = 0; i < 4; i++) {
    const v = `v${major}.${minor}`;
    history.push({
      version: v,
      publishedAt: dAgo(d),
      publishedBy: i === 0 ? '张弛远' : i === 1 ? '李婉清' : i === 2 ? '钱思睿' : '赵鹤鸣',
      changelog:
        i === 0
          ? '补充联程航段例外分支；修订归因优先级说明'
          : i === 1
          ? '调整适用机型范围；修复表述歧义'
          : i === 2
          ? '首次稳定版本'
          : '内部草稿',
      current: i === 0,
    });
    if (minor > 0) minor -= 1;
    else if (major > 0) {
      major -= 1;
      minor = 2;
    } else {
      break;
    }
    d += 14 + i * 7;
  }
  return history;
};

const statusChangesFor = (exp: Experience): StatusChange[] => {
  const list: StatusChange[] = [];
  list.push({
    at: dAgo(30),
    actor: '钱思睿',
    from: '—',
    to: '候选',
    type: 'lifecycle',
    reason: '从 Trace 自动提取',
  });
  if (exp.validation === 'verified') {
    list.push({
      at: dAgo(18),
      actor: '李婉清',
      from: '未验证',
      to: '已验证',
      type: 'validation',
      reason: '由业务专家在评审会上确认',
    });
  }
  if (exp.validation === 'rejected') {
    list.push({
      at: dAgo(10),
      actor: '赵鹤鸣',
      from: '未验证',
      to: '已驳回',
      type: 'validation',
      reason: '与现行规章冲突，需整改',
    });
  }
  if (exp.lifecycle === 'active') {
    list.push({
      at: dAgo(12),
      actor: '李婉清',
      from: '候选',
      to: '生效中',
      type: 'lifecycle',
      reason: '审核通过，正式启用',
    });
  }
  if (exp.lifecycle === 'retired') {
    list.push({
      at: dAgo(3),
      actor: '赵鹤鸣',
      from: '生效中',
      to: '已失效',
      type: 'lifecycle',
      reason: '新版本替代，旧版归档',
    });
  }
  return list;
};

const auditsFor = (exp: Experience): AuditEntry[] => [
  { at: hAgo(2), actor: exp.updatedBy.name, actorRole: exp.updatedBy.role, action: '修订正文', detail: `版本 ${exp.version}` },
  { at: hAgo(26), actor: '李婉清', actorRole: 'admin', action: '查看', detail: '审阅用' },
  { at: dAgo(3), actor: '张弛远', actorRole: 'algo_dev', action: '更新标签', detail: `+ ${exp.tags[0]}` },
  { at: dAgo(8), actor: '钱思睿', actorRole: 'algo_dev', action: '关联 Trace', detail: exp.sourceTraces.join(', ') },
  { at: dAgo(14), actor: '李婉清', actorRole: 'admin', action: '创建', detail: '从 Trace 抽取生成' },
];

const relatedSkillsFor = (exp: Experience): RelatedSkill[] => {
  if (!exp.relatedSkillId) return [];
  return [
    { id: exp.relatedSkillId, name: `${exp.domain}·${exp.title.split(' - ')[0]}`.slice(0, 24), version: 'v1.3' },
  ];
};

export function buildExperienceDetail(id: string): ExperienceDetail | null {
  const exp = EXPERIENCES.find((e) => e.id === id);
  if (!exp) return null;
  const body = DOMAIN_BODY[exp.domain] || DOMAIN_BODY['运控'];
  const scenarios = DOMAIN_SCENARIOS[exp.domain] || [];

  const lifecycleNoteMap: Record<LifecycleStatus, string> = {
    candidate: '该资产尚未正式启用，仅可在灰度环境中被 Agent 召回使用。',
    active: '该资产已在生产环境中启用，可被全体 Agent 召回使用。',
    retired: '该资产已失效，不再参与召回，仅保留历史查询与审计可用性。',
  };
  const validationNoteMap: Record<ValidationStatus, string> = {
    unverified: '尚未经过业务专家或管理员验证，信任度较低，仅供参考。',
    verified: '已通过业务专家审核验证，可作为可信经验被 Agent 引用。',
    rejected: '验证未通过，内容需要修订后重新提交审核。',
  };

  return {
    ...exp,
    createdAt: dAgo(30),
    createdBy: { name: '钱思睿', role: 'algo_dev' },
    summary:
      exp.domain === '运控'
        ? '面向航司运控场景的标准化经验单元，聚焦多域协同判定。用于 Agent 在排查、归因与决策任务中的召回。'
        : exp.domain === '客服'
        ? '面向航司客服场景的服务规则型经验，覆盖合规优先、体验次之的处置逻辑。'
        : exp.domain === '机务'
        ? '机务放行/故障保留相关的合规性经验，支撑签派放行判定。'
        : exp.domain === '货运'
        ? '特种货物收运及装机的合规控制经验。'
        : exp.domain === '地服'
        ? '基地机场保障时序与责任边界的经验单元。'
        : '航空安保事件响应的标准化经验。',
    body,
    applicableScenarios: scenarios,
    applicableAircraft: aircraftFor(exp.id),
    statusChanges: statusChangesFor(exp),
    versions: versionHistoryFor(exp.version),
    audits: auditsFor(exp),
    relatedSkills: relatedSkillsFor(exp),
    lifecycleNote: lifecycleNoteMap[exp.lifecycle],
    validationNote: validationNoteMap[exp.validation],
  };
}