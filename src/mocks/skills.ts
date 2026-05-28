// Mock Skill 数据 - 原子资产业务经验管理系统
// Skill 状态体系与 Experience 对齐：生效状态 + 验证状态
// 结构字段采用"中结构"：名称 / 描述 / 入参 / 出参 / 步骤 / 示例 + 触发条件 / 前置依赖 / 失败兜底

import type { LifecycleStatus, ValidationStatus } from './experiences';

export interface SkillParam {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface SkillStep {
  index: number;
  title: string;
  detail: string;
}

export interface SkillExample {
  title: string;
  input: string;
  output: string;
}

export interface Skill {
  id: string;
  name: string;
  domain: string;
  lifecycle: LifecycleStatus;
  validation: ValidationStatus;
  version: string;
  description: string;
  tags: string[];
  relatedExperiences: string[]; // 来自哪些 Experience
  updatedAt: string;
  updatedBy: {
    name: string;
    role: 'business' | 'algo_dev' | 'admin';
  };
  callCount: number; // 调用次数（mock 展示用）
  adoptRate: number; // 采纳率 0-1
}

export interface SkillVersion {
  version: string;
  publishedAt: string;
  publishedBy: string;
  changelog: string;
  current: boolean;
}

export interface SkillAudit {
  at: string;
  actor: string;
  actorRole: 'business' | 'algo_dev' | 'admin';
  action: string;
  detail?: string;
}

export interface SkillStatusChange {
  at: string;
  actor: string;
  from: string;
  to: string;
  type: 'lifecycle' | 'validation';
  reason?: string;
}

export interface SkillDetail extends Skill {
  createdAt: string;
  createdBy: { name: string; role: 'business' | 'algo_dev' | 'admin' };
  summary: string;
  inputs: SkillParam[];
  outputs: SkillParam[];
  steps: SkillStep[];
  examples: SkillExample[];
  triggerCondition: string;
  prerequisites: string[];
  fallback: string;
  markdownBody: string;
  statusChanges: SkillStatusChange[];
  versions: SkillVersion[];
  audits: SkillAudit[];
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

const pick = <T,>(arr: T[], i: number): T => arr[i % arr.length];
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 86400_000).toISOString();

export const SKILLS: Skill[] = [
  {
    id: 'S-088',
    name: '航班延误根因归因',
    domain: '运控',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.3',
    description: '基于天气、机务、流控、运保四维归因延误航班，输出延误代码与置信度',
    tags: ['根因分析', '延误', '归因'],
    relatedExperiences: ['E-2341', 'E-2327'],
    updatedAt: hoursAgo(2),
    updatedBy: pick(authors, 0),
    callCount: 4238,
    adoptRate: 0.86,
  },
  {
    id: 'S-091',
    name: '不正常航班旅客安置编排',
    domain: '客服',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.4',
    description: '根据协议酒店池、接驳资源、旅客分群生成过夜安置方案',
    tags: ['不正常航班', '安置', '编排'],
    relatedExperiences: ['E-2334'],
    updatedAt: hoursAgo(6),
    updatedBy: pick(authors, 1),
    callCount: 1892,
    adoptRate: 0.78,
  },
  {
    id: 'S-076',
    name: '行李中转赔付判定',
    domain: '地服',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.0',
    description: '依据中转段责任与时长，判定是否纳入赔付与赔付档次',
    tags: ['行李', '赔付'],
    relatedExperiences: ['E-2338'],
    updatedAt: hoursAgo(14),
    updatedBy: pick(authors, 3),
    callCount: 980,
    adoptRate: 0.71,
  },
  {
    id: 'S-066',
    name: '登机口变更多通道通知',
    domain: '地服',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v2.0',
    description: 'App Push / 短信 / 广播多通道编排，按触达优先级逐级降级',
    tags: ['通知', '登机'],
    relatedExperiences: ['E-2331'],
    updatedAt: hoursAgo(20),
    updatedBy: pick(authors, 4),
    callCount: 2234,
    adoptRate: 0.82,
  },
  {
    id: 'S-052',
    name: '枢纽过站衔接优化',
    domain: '运控',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v2.1',
    description: '识别枢纽机场过站链路风险，给出时刻微调建议',
    tags: ['时刻', '枢纽', '过站'],
    relatedExperiences: ['E-2336'],
    updatedAt: hoursAgo(30),
    updatedBy: pick(authors, 0),
    callCount: 3120,
    adoptRate: 0.74,
  },
  {
    id: 'S-044',
    name: '无人陪伴儿童特服编排',
    domain: '客服',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.1',
    description: 'UM 旅客从值机、登机、到达、交接全流程任务编排',
    tags: ['特服', 'UM'],
    relatedExperiences: ['E-2329'],
    updatedAt: hoursAgo(40),
    updatedBy: pick(authors, 2),
    callCount: 620,
    adoptRate: 0.92,
  },
  {
    id: 'S-033',
    name: '天气备降决策',
    domain: '运控',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v3.0',
    description: '依据能见度、侧风、RVR 与备降场权重给出备降建议',
    tags: ['天气', '备降'],
    relatedExperiences: ['E-2327'],
    updatedAt: hoursAgo(52),
    updatedBy: pick(authors, 4),
    callCount: 1560,
    adoptRate: 0.81,
  },
  {
    id: 'S-022',
    name: '机上医疗事件分级响应',
    domain: '安保',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.2',
    description: '按症状严重度与机上医疗资源判定 T1/T2/T3 响应等级',
    tags: ['应急', '医疗'],
    relatedExperiences: ['E-2325'],
    updatedAt: hoursAgo(80),
    updatedBy: pick(authors, 5),
    callCount: 412,
    adoptRate: 0.88,
  },
  {
    id: 'S-011',
    name: 'AD 指令执行闭环确认',
    domain: '机务',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v2.3',
    description: '对照 AD/SB 清单校验维护记录是否闭环，输出差异项',
    tags: ['机务', 'AD', '适航'],
    relatedExperiences: ['E-2322'],
    updatedAt: hoursAgo(120),
    updatedBy: pick(authors, 2),
    callCount: 745,
    adoptRate: 0.79,
  },
  {
    id: 'S-009',
    name: '除冰液型号选择',
    domain: '机务',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.0',
    description: '依据 OAT、降水类型、预计延误时间给出 Type I/II/III/IV 选择',
    tags: ['除冰', '积冰'],
    relatedExperiences: ['E-2318'],
    updatedAt: hoursAgo(200),
    updatedBy: pick(authors, 0),
    callCount: 890,
    adoptRate: 0.83,
  },
  {
    id: 'S-007',
    name: '腹舱可售容量预测',
    domain: '货运',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.4',
    description: '根据机型、旅客行李预估、航段，预测腹舱货运可售容量',
    tags: ['货运', '舱位'],
    relatedExperiences: ['E-2316'],
    updatedAt: hoursAgo(260),
    updatedBy: pick(authors, 2),
    callCount: 1320,
    adoptRate: 0.76,
  },
  {
    id: 'S-004',
    name: 'MEL 放行判定',
    domain: '机务',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v2.0',
    description: '依据当前机型 MEL 手册，判定保留项目组合下是否可放行',
    tags: ['签派', 'MEL'],
    relatedExperiences: ['E-2312'],
    updatedAt: hoursAgo(380),
    updatedBy: pick(authors, 0),
    callCount: 2180,
    adoptRate: 0.85,
  },
  {
    id: 'S-102',
    name: '燃油最小应急量测算',
    domain: '运控',
    lifecycle: 'candidate',
    validation: 'unverified',
    version: 'v0.9',
    description: '在备降场景权重下计算燃油最小应急量',
    tags: ['燃油', '应急'],
    relatedExperiences: ['E-2332'],
    updatedAt: hoursAgo(26),
    updatedBy: pick(authors, 2),
    callCount: 38,
    adoptRate: 0.42,
  },
  {
    id: 'S-103',
    name: '客票联程改签判定',
    domain: '客服',
    lifecycle: 'candidate',
    validation: 'unverified',
    version: 'v0.8',
    description: '联程航段的改签规则判定与例外处置',
    tags: ['客票', '改签'],
    relatedExperiences: ['E-2340'],
    updatedAt: hoursAgo(3),
    updatedBy: pick(authors, 1),
    callCount: 0,
    adoptRate: 0,
  },
  {
    id: 'S-104',
    name: '锂电池空运分类',
    domain: '货运',
    lifecycle: 'candidate',
    validation: 'unverified',
    version: 'v1.0',
    description: '根据锂电池类型、瓦时、包装方式判定是否可空运及运输限制',
    tags: ['货运', '危险品'],
    relatedExperiences: ['E-2337'],
    updatedAt: hoursAgo(5),
    updatedBy: pick(authors, 4),
    callCount: 24,
    adoptRate: 0.5,
  },
  {
    id: 'S-090',
    name: 'APU 异常代码映射',
    domain: '机务',
    lifecycle: 'retired',
    validation: 'rejected',
    version: 'v1.1',
    description: '旧版 APU 故障代码映射，已由 S-011 覆盖',
    tags: ['机务', 'APU'],
    relatedExperiences: ['E-2339'],
    updatedAt: hoursAgo(24),
    updatedBy: pick(authors, 2),
    callCount: 0,
    adoptRate: 0,
  },
  {
    id: 'S-085',
    name: '候机楼容流旧版调度',
    domain: '地服',
    lifecycle: 'retired',
    validation: 'rejected',
    version: 'v0.5',
    description: '已由新版候机楼协同调度替代',
    tags: ['候机楼', '容流'],
    relatedExperiences: ['E-2317'],
    updatedAt: hoursAgo(240),
    updatedBy: pick(authors, 1),
    callCount: 0,
    adoptRate: 0,
  },
  {
    id: 'S-110',
    name: '跑道入侵双向确认',
    domain: '安保',
    lifecycle: 'active',
    validation: 'verified',
    version: 'v1.0',
    description: '塔台与机组跑道占用的双向确认协议',
    tags: ['跑道', '预警'],
    relatedExperiences: ['E-2315'],
    updatedAt: hoursAgo(280),
    updatedBy: pick(authors, 3),
    callCount: 140,
    adoptRate: 0.94,
  },
];

export const SKILL_DOMAINS = ['运控', '客服', '机务', '货运', '地服', '安保'];

// ---------- SkillDetail 构造器 ----------
const DOMAIN_SUMMARY: Record<string, string> = {
  运控: '面向运控场景的可复用能力单元，被 Agent 在排查、归因与决策任务中召回。',
  客服: '面向客服场景的服务规则型能力，覆盖合规优先、体验次之的处置逻辑。',
  机务: '机务放行/故障保留相关的合规性能力，支撑签派放行判定。',
  货运: '特种货物收运及装机的合规控制能力。',
  地服: '基地机场保障时序与责任边界的编排能力。',
  安保: '航空安保事件响应的标准化能力。',
};

function inputsFor(skill: Skill): SkillParam[] {
  switch (skill.domain) {
    case '运控':
      return [
        { name: 'flight_id', type: 'string', required: true, description: '航班号，例如 CA1234' },
        { name: 'flight_date', type: 'string', required: true, description: '航班日期（本地时间）' },
        { name: 'wx_snapshot', type: 'object', required: false, description: '航段天气快照' },
        { name: 'mel_items', type: 'string[]', required: false, description: '当前保留项列表' },
      ];
    case '客服':
      return [
        { name: 'passenger_id', type: 'string', required: true, description: '旅客 ID' },
        { name: 'pnr', type: 'string', required: true, description: 'PNR 编号' },
        { name: 'scenario', type: 'enum', required: true, description: '改签 / 退票 / 投诉' },
      ];
    case '机务':
      return [
        { name: 'ac_reg', type: 'string', required: true, description: '飞机注册号' },
        { name: 'mel_items', type: 'string[]', required: true, description: '当前保留项' },
        { name: 'origin', type: 'string', required: true, description: '起飞机场' },
      ];
    case '货运':
      return [
        { name: 'awb', type: 'string', required: true, description: '货运单号' },
        { name: 'commodity', type: 'string', required: true, description: '货品类型代码' },
        { name: 'weight_kg', type: 'number', required: true, description: '重量（kg）' },
      ];
    case '地服':
      return [
        { name: 'flight_id', type: 'string', required: true, description: '航班号' },
        { name: 'event_type', type: 'enum', required: true, description: '事件类型' },
      ];
    default:
      return [
        { name: 'incident_id', type: 'string', required: true, description: '事件 ID' },
        { name: 'severity', type: 'enum', required: false, description: '严重度初评' },
      ];
  }
}

function outputsFor(skill: Skill): SkillParam[] {
  switch (skill.domain) {
    case '运控':
      return [
        { name: 'delay_code', type: 'string', required: true, description: 'IATA 延误代码' },
        { name: 'root_cause', type: 'string', required: true, description: '根因归类' },
        { name: 'confidence', type: 'number', required: true, description: '置信度 0-1' },
      ];
    case '客服':
      return [
        { name: 'action', type: 'enum', required: true, description: '建议动作：approve / reject / manual' },
        { name: 'reason', type: 'string', required: true, description: '判定依据' },
      ];
    case '机务':
      return [
        { name: 'dispatchable', type: 'boolean', required: true, description: '是否可放行' },
        { name: 'conditions', type: 'string[]', required: false, description: '放行附加条件' },
      ];
    case '货运':
      return [
        { name: 'accept', type: 'boolean', required: true, description: '是否可收运' },
        { name: 'class_code', type: 'string', required: false, description: '分类代码' },
      ];
    case '地服':
      return [
        { name: 'channels', type: 'string[]', required: true, description: '推荐触达通道' },
      ];
    default:
      return [
        { name: 'response_level', type: 'string', required: true, description: '响应等级 T1/T2/T3' },
      ];
  }
}

function stepsFor(skill: Skill): SkillStep[] {
  switch (skill.domain) {
    case '运控':
      return [
        { index: 1, title: '收集上下文', detail: '读取航班执行状态、气象快照与流控信息' },
        { index: 2, title: '四维归因', detail: '按 [天气—流控—机务—运保] 优先级匹配主因' },
        { index: 3, title: '置信度校准', detail: '对多主因冲突场景执行概率权重降级' },
        { index: 4, title: '写回协同视图', detail: '写入延误代码并同步 AOC 协同视图' },
      ];
    case '客服':
      return [
        { index: 1, title: '合规校验', detail: '匹配运价规则、IATA 条款与民航局规章' },
        { index: 2, title: '场景路由', detail: '依据场景类型选择自助/二线/人工处置通道' },
        { index: 3, title: '生成建议', detail: '输出 approve / reject / manual 三态及依据' },
      ];
    case '机务':
      return [
        { index: 1, title: '读取 MEL 手册', detail: '按当前机型加载对应章节' },
        { index: 2, title: '交叉校验', detail: '对照维护文件与 AD/SB 符合性' },
        { index: 3, title: '叠加评估', detail: '若多项保留且存在冗余降级，触发人工确认' },
      ];
    case '货运':
      return [
        { index: 1, title: '分类识别', detail: '识别特种品分类与限制条款' },
        { index: 2, title: '包装合规', detail: '校验包装规范与标记' },
        { index: 3, title: '装机位图', detail: 'NOTOC 与装机位图对应关系校验' },
      ];
    case '地服':
      return [
        { index: 1, title: '事件识别', detail: '识别事件类型与影响范围' },
        { index: 2, title: '通道编排', detail: '按优先级编排 Push/短信/广播' },
      ];
    default:
      return [
        { index: 1, title: '分级', detail: '依据症状或威胁评估分级' },
        { index: 2, title: '响应', detail: '按 T1/T2/T3 响应模板分派' },
      ];
  }
}

function examplesFor(skill: Skill): SkillExample[] {
  return [
    {
      title: '典型调用',
      input: JSON.stringify(
        Object.fromEntries(
          inputsFor(skill)
            .filter((p) => p.required)
            .map((p) => [p.name, p.type === 'string' ? 'demo' : p.type === 'number' ? 1 : true]),
        ),
        null,
        2,
      ),
      output: JSON.stringify(
        Object.fromEntries(
          outputsFor(skill).map((p) => [
            p.name,
            p.type === 'string'
              ? 'ok'
              : p.type === 'number'
              ? 0.92
              : p.type === 'boolean'
              ? true
              : ['A'],
          ]),
        ),
        null,
        2,
      ),
    },
  ];
}

function triggerConditionFor(skill: Skill): string {
  switch (skill.domain) {
    case '运控':
      return '当航班预计延误阈值 ≥ 60 分钟，或在 AOC 协同视图上被主动触发归因';
    case '客服':
      return '旅客提交改签 / 退票 / 投诉工单，或由客服坐席在 CRM 上发起调用';
    case '机务':
      return '签派环节触发放行前判定，或维护系统登记新保留项时触发';
    case '货运':
      return '货运代理在收运环节提交货单，或装机前复核触发';
    case '地服':
      return '航班计划或到离港信息发生变更时触发';
    default:
      return '安保 / 应急事件上报时触发';
  }
}

function prerequisitesFor(skill: Skill): string[] {
  switch (skill.domain) {
    case '运控':
      return ['航班执行数据源可用', '气象服务 API 可达', 'MEL 数据同步 ≤ 15 分钟'];
    case '客服':
      return ['PNR 数据源可用', '运价规则库加载', '合规规则版本 ≥ 当日版本'];
    case '机务':
      return ['当前机型 MEL 手册版本已加载', 'AD/SB 符合性数据同步'];
    case '货运':
      return ['特种货物规则库已加载', 'IATA DGR 版本同步'];
    case '地服':
      return ['航班动态数据源可用', '通知通道可用性探测通过'];
    default:
      return ['应急响应模板已加载'];
  }
}

function fallbackFor(skill: Skill): string {
  switch (skill.domain) {
    case '运控':
      return '若多主因冲突且置信度 < 0.6，自动降级为人工归因工单，分派至 AOC 运控席位';
    case '客服':
      return '任何与运价/规章冲突的判定自动转人工二线审核，记录补登原因';
    case '机务':
      return '若保留项叠加影响不明确，自动升级为签派主任 + 机务值班主管联合确认';
    case '货运':
      return '无法自动分类的特种货物，拒绝收运并分派至货运合规专员复核';
    case '地服':
      return '若所有通道探测失败，回退至广播并通知地服值班';
    default:
      return '默认回退至 T1 响应模板，并上报安保指挥中心';
  }
}

function versionHistoryFor(current: string): SkillVersion[] {
  const parts = current.replace('v', '').split('.').map((n) => parseInt(n, 10) || 0);
  let [major, minor] = parts;
  const history: SkillVersion[] = [];
  let d = 0;
  for (let i = 0; i < 4; i++) {
    const v = `v${major}.${minor}`;
    history.push({
      version: v,
      publishedAt: daysAgo(d),
      publishedBy: i === 0 ? '张弛远' : i === 1 ? '李婉清' : i === 2 ? '钱思睿' : '赵鹤鸣',
      changelog:
        i === 0
          ? '修订触发条件；补充联程航段例外'
          : i === 1
          ? '调整出参字段名；修复示例错误'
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
}

function statusChangesForSkill(skill: Skill): SkillStatusChange[] {
  const list: SkillStatusChange[] = [];
  list.push({
    at: daysAgo(30),
    actor: '钱思睿',
    from: '—',
    to: '候选',
    type: 'lifecycle',
    reason: '从 Experience 凝练生成',
  });
  if (skill.validation === 'verified') {
    list.push({
      at: daysAgo(18),
      actor: '李婉清',
      from: '未验证',
      to: '已验证',
      type: 'validation',
      reason: '回放测试集通过率 ≥ 0.85',
    });
  }
  if (skill.validation === 'rejected') {
    list.push({
      at: daysAgo(10),
      actor: '赵鹤鸣',
      from: '未验证',
      to: '失败',
      type: 'validation',
      reason: '回放测试未达标，需修订',
    });
  }
  if (skill.lifecycle === 'active') {
    list.push({
      at: daysAgo(12),
      actor: '李婉清',
      from: '候选',
      to: '生效中',
      type: 'lifecycle',
      reason: '审核通过，正式启用',
    });
  }
  if (skill.lifecycle === 'retired') {
    list.push({
      at: daysAgo(3),
      actor: '赵鹤鸣',
      from: '生效中',
      to: '已失效',
      type: 'lifecycle',
      reason: '由新版本替代',
    });
  }
  return list;
}

function auditsForSkill(skill: Skill): SkillAudit[] {
  return [
    { at: hoursAgo(2), actor: skill.updatedBy.name, actorRole: skill.updatedBy.role, action: '提交修订', detail: `版本 ${skill.version}` },
    { at: hoursAgo(26), actor: '李婉清', actorRole: 'admin', action: '查看' },
    { at: daysAgo(3), actor: '张弛远', actorRole: 'algo_dev', action: '更新标签', detail: `+ ${skill.tags[0]}` },
    { at: daysAgo(8), actor: '钱思睿', actorRole: 'algo_dev', action: '关联 Experience', detail: skill.relatedExperiences.join(', ') },
    { at: daysAgo(14), actor: '李婉清', actorRole: 'admin', action: '创建', detail: '由 Experience 凝练生成' },
  ];
}

function markdownBodyFor(skill: Skill): string {
  switch (skill.domain) {
    case '运控':
      return `## 概述

本 Skill 用于在航班延误场景下，基于多维数据源进行根因归因分析。

## 核心逻辑

1. **数据采集**：从 AOC 系统获取航班执行状态、气象快照与流控信息
2. **四维归因**：按 \`天气 → 流控 → 机务 → 运保\` 优先级匹配主因
3. **置信度校准**：对多主因冲突场景执行概率权重降级
4. **结果写回**：写入延误代码并同步 AOC 协同视图

## 触发条件

- 航班预计延误阈值 ≥ 60 分钟
- AOC 协同视图上被主动触发归因

## 前置依赖

| 依赖项 | 要求 |
|--------|------|
| 航班执行数据源 | 可用 |
| 气象服务 API | 可达 |
| MEL 数据同步 | ≤ 15 分钟 |

## 失败兜底

若多主因冲突且置信度 < 0.6，自动降级为人工归因工单，分派至 AOC 运控席位。

\`\`\`json
{
  "fallback_action": "manual_dispatch",
  "target": "AOC_OPS_SEAT",
  "threshold": 0.6
}
\`\`\`
`;
    case '客服':
      return `## 概述

面向客服场景的服务规则型能力，覆盖合规优先、体验次之的处置逻辑。

## 处理流程

1. **合规校验**：匹配运价规则、IATA 条款与民航局规章
2. **场景路由**：依据场景类型选择自助/二线/人工处置通道
3. **生成建议**：输出 approve / reject / manual 三态及依据

## 适用场景

- 旅客提交改签 / 退票 / 投诉工单
- 客服坐席在 CRM 上发起调用

## 注意事项

> 任何与运价/规章冲突的判定自动转人工二线审核，记录补登原因。
`;
    case '机务':
      return `## 概述

机务放行/故障保留相关的合规性能力，支撑签派放行判定。

## 判定逻辑

1. **读取 MEL 手册**：按当前机型加载对应章节
2. **交叉校验**：对照维护文件与 AD/SB 符合性
3. **叠加评估**：若多项保留且存在冗余降级，触发人工确认

## 前置条件

- 当前机型 MEL 手册版本已加载
- AD/SB 符合性数据同步

## 兜底策略

\`\`\`
若保留项叠加影响不明确 → 升级为签派主任 + 机务值班主管联合确认
\`\`\`
`;
    case '货运':
      return `## 概述

特种货物收运及装机的合规控制能力。

## 处理步骤

1. **分类识别**：识别特种品分类与限制条款
2. **包装合规**：校验包装规范与标记
3. **装机位图**：NOTOC 与装机位图对应关系校验

## 规则来源

- IATA DGR 最新版本
- 公司内部特种货物操作手册

## 兜底

无法自动分类的特种货物，拒绝收运并分派至货运合规专员复核。
`;
    case '地服':
      return `## 概述

基地机场保障时序与责任边界的编排能力。

## 通知编排

按触达优先级逐级降级：

1. App Push
2. 短信
3. 广播

## 触发条件

航班计划或到离港信息发生变更时触发。

## 兜底

若所有通道探测失败，回退至广播并通知地服值班。
`;
    default:
      return `## 概述

航空安保事件响应的标准化能力。

## 响应分级

| 等级 | 描述 | 响应时限 |
|------|------|----------|
| T1 | 紧急 | 立即 |
| T2 | 重要 | 15 分钟内 |
| T3 | 一般 | 30 分钟内 |

## 触发条件

安保 / 应急事件上报时触发。

## 兜底

默认回退至 T1 响应模板，并上报安保指挥中心。
`;
  }
}

export function buildSkillDetail(id: string): SkillDetail | null {
  const skill = SKILLS.find((s) => s.id === id);
  if (!skill) return null;

  const lifecycleNoteMap: Record<LifecycleStatus, string> = {
    candidate: '该 Skill 尚未正式启用，仅在灰度环境中被 Agent 召回。',
    active: '该 Skill 已在生产环境中启用，可被全体 Agent 召回使用。',
    retired: '该 Skill 已失效，不再参与召回，仅保留历史查询与审计。',
  };
  const validationNoteMap: Record<ValidationStatus, string> = {
    unverified: '尚未经过回放验证或业务验证，信任度较低。',
    verified: '已通过回放测试集与业务验证。',
    rejected: '验证未通过，内容需修订后重新提交。',
  };

  return {
    ...skill,
    createdAt: daysAgo(30),
    createdBy: { name: '钱思睿', role: 'algo_dev' },
    summary: DOMAIN_SUMMARY[skill.domain] || DOMAIN_SUMMARY['运控'],
    inputs: inputsFor(skill),
    outputs: outputsFor(skill),
    steps: stepsFor(skill),
    examples: examplesFor(skill),
    triggerCondition: triggerConditionFor(skill),
    prerequisites: prerequisitesFor(skill),
    fallback: fallbackFor(skill),
    markdownBody: markdownBodyFor(skill),
    statusChanges: statusChangesForSkill(skill),
    versions: versionHistoryFor(skill.version),
    audits: auditsForSkill(skill),
    lifecycleNote: lifecycleNoteMap[skill.lifecycle],
    validationNote: validationNoteMap[skill.validation],
  };
}