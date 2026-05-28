export type EventTagType = 'business_domain' | 'task_event' | 'governance_status' | 'exception_issue';
export type EventTagStatus = 'active' | 'disabled' | 'review';
export type EventTagScope = 'Trace' | 'Experience' | 'Skill' | 'DynamicChain';

export interface EventTagAudit {
  at: string;
  actor: string;
  action: string;
  detail: string;
}

export interface RelatedTagAsset {
  id: string;
  name: string;
  type: 'Trace' | 'Experience' | 'Skill' | 'DynamicChain';
  status: string;
}

export interface EventTag {
  id: string;
  name: string;
  type: EventTagType;
  status: EventTagStatus;
  scopes: EventTagScope[];
  description: string;
  owner: string;
  updatedAt: string;
  assetCount: number;
  traceCount: number;
  mergeSuggestions: string[];
  relatedAssets: RelatedTagAsset[];
  audits: EventTagAudit[];
}

export const EVENT_TAG_TYPE_LABEL: Record<EventTagType, string> = {
  business_domain: '业务领域标签',
  task_event: '任务事件标签',
  governance_status: '治理状态标签',
  exception_issue: '异常问题标签',
};

export const EVENT_TAG_STATUS_LABEL: Record<EventTagStatus, string> = {
  active: '启用',
  disabled: '停用',
  review: '待治理',
};

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 86400_000).toISOString();

export const EVENT_TAGS: EventTag[] = [
  {
    id: 'TAG-DOM-001',
    name: '运控',
    type: 'business_domain',
    status: 'active',
    scopes: ['Trace', 'Experience', 'Skill'],
    description: '用于标识航班运行控制、航班排序、延误归因、放行决策等相关资产和任务。',
    owner: '李婉清',
    updatedAt: hoursAgo(2),
    assetCount: 46,
    traceCount: 138,
    mergeSuggestions: ['运行控制', '航班运行'],
    relatedAssets: [
      { id: 'E-2341', name: '航班延误根因分析流程', type: 'Experience', status: '生效中' },
      { id: 'S-088', name: '航班延误根因归因', type: 'Skill', status: '已验证' },
      { id: 'T-230418', name: '航线时刻冲突自动协调', type: 'Trace', status: '已完成' },
    ],
    audits: [
      { at: hoursAgo(2), actor: '李婉清', action: '更新适用范围', detail: '新增 Skill 适用对象' },
      { at: daysAgo(4), actor: '张弛远', action: '合并候选标签', detail: '合并“航班运行”到“运控”' },
      { at: daysAgo(9), actor: '系统', action: '创建标签', detail: '从 Experience / Skill 领域字段初始化' },
    ],
  },
  {
    id: 'TAG-DOM-002',
    name: '客服',
    type: 'business_domain',
    status: 'active',
    scopes: ['Experience', 'Skill'],
    description: '用于客票改签、退票、投诉处理、旅客安置等客服业务相关资产。',
    owner: '周磊',
    updatedAt: hoursAgo(6),
    assetCount: 32,
    traceCount: 76,
    mergeSuggestions: ['客票', '旅客服务'],
    relatedAssets: [
      { id: 'E-2340', name: '客票改签规则提取', type: 'Experience', status: '候选' },
      { id: 'S-091', name: '不正常航班旅客安置编排', type: 'Skill', status: '生效中' },
    ],
    audits: [
      { at: hoursAgo(6), actor: '周磊', action: '编辑说明', detail: '补充旅客安置适用范围' },
      { at: daysAgo(7), actor: '系统', action: '创建标签', detail: '从资产标签字段初始化' },
    ],
  },
  {
    id: 'TAG-DOM-003',
    name: '机务',
    type: 'business_domain',
    status: 'active',
    scopes: ['Trace', 'Experience', 'Skill'],
    description: '用于机务维修、故障码、适航指令、MEL、除冰等相关资产和任务。',
    owner: '钱思睿',
    updatedAt: daysAgo(1),
    assetCount: 39,
    traceCount: 89,
    mergeSuggestions: ['维修保障'],
    relatedAssets: [
      { id: 'E-2339', name: '机务故障分类 - APU 异常启动代码映射', type: 'Experience', status: '已失效' },
      { id: 'S-102', name: 'MEL 放行限制校验', type: 'Skill', status: '生效中' },
    ],
    audits: [
      { at: daysAgo(1), actor: '钱思睿', action: '更新负责人', detail: '负责人由王启明调整为钱思睿' },
      { at: daysAgo(11), actor: '系统', action: '创建标签', detail: '从领域字段初始化' },
    ],
  },
  {
    id: 'TAG-DOM-004',
    name: '地服',
    type: 'business_domain',
    status: 'active',
    scopes: ['Experience', 'Skill'],
    description: '用于地面服务、行李、登机、候机楼容流等相关资产。',
    owner: '陈静宜',
    updatedAt: daysAgo(2),
    assetCount: 28,
    traceCount: 62,
    mergeSuggestions: [],
    relatedAssets: [
      { id: 'E-2338', name: '行李延误处置流程', type: 'Experience', status: '生效中' },
      { id: 'S-076', name: '行李延误赔付判定', type: 'Skill', status: '已验证' },
    ],
    audits: [
      { at: daysAgo(2), actor: '陈静宜', action: '编辑说明', detail: '补充候机楼容流场景' },
      { at: daysAgo(13), actor: '系统', action: '创建标签', detail: '从资产标签字段初始化' },
    ],
  },
  {
    id: 'TAG-DOM-005',
    name: '货运',
    type: 'business_domain',
    status: 'review',
    scopes: ['Experience', 'Skill'],
    description: '用于货运舱位、危险品、锂电池、特种品审核等相关资产。',
    owner: '赵鹤鸣',
    updatedAt: daysAgo(3),
    assetCount: 17,
    traceCount: 41,
    mergeSuggestions: ['货运业务', '特货'],
    relatedAssets: [
      { id: 'E-2337', name: '货运特种品审核 - 锂电池空运分类判定', type: 'Experience', status: '候选' },
      { id: 'S-118', name: '危险品空运分类判定', type: 'Skill', status: '待审核' },
    ],
    audits: [
      { at: daysAgo(3), actor: '赵鹤鸣', action: '标记待治理', detail: '存在“特货”等近义标签，建议合并' },
      { at: daysAgo(16), actor: '系统', action: '创建标签', detail: '从资产标签字段初始化' },
    ],
  },
  {
    id: 'TAG-EVT-001',
    name: '延误',
    type: 'task_event',
    status: 'active',
    scopes: ['Trace', 'Experience', 'Skill'],
    description: '标识航班延误归因、延误处置、旅客安置和运行恢复相关任务事件。',
    owner: '张弛远',
    updatedAt: hoursAgo(4),
    assetCount: 34,
    traceCount: 122,
    mergeSuggestions: ['不正常航班'],
    relatedAssets: [
      { id: 'E-2341', name: '航班延误根因分析流程', type: 'Experience', status: '生效中' },
      { id: 'S-088', name: '航班延误根因归因', type: 'Skill', status: '已验证' },
      { id: 'T-230486', name: '不正常航班分级响应', type: 'Trace', status: '已完成' },
    ],
    audits: [
      { at: hoursAgo(4), actor: '张弛远', action: '更新定义', detail: '补充运行恢复任务事件边界' },
      { at: daysAgo(5), actor: '李婉清', action: '合并候选标签', detail: '合并“不正常航班”到“延误”' },
    ],
  },
  {
    id: 'TAG-EVT-002',
    name: '改签',
    type: 'task_event',
    status: 'active',
    scopes: ['Experience', 'Skill'],
    description: '标识客票改签、联程变更、退改签规则校验等任务事件。',
    owner: '周磊',
    updatedAt: hoursAgo(9),
    assetCount: 21,
    traceCount: 58,
    mergeSuggestions: [],
    relatedAssets: [
      { id: 'E-2340', name: '客票改签规则提取 - 航段联程特殊处置', type: 'Experience', status: '候选' },
      { id: 'S-111', name: '改签规则校验', type: 'Skill', status: '生效中' },
    ],
    audits: [
      { at: hoursAgo(9), actor: '周磊', action: '启用标签', detail: '通过客服域标签复核' },
      { at: daysAgo(8), actor: '系统', action: '创建标签', detail: '从 Experience 标签字段初始化' },
    ],
  },
  {
    id: 'TAG-EVT-003',
    name: '行李异常',
    type: 'task_event',
    status: 'active',
    scopes: ['Trace', 'Experience', 'Skill'],
    description: '标识行李延误、行李破损、赔付判定和中转追溯相关任务事件。',
    owner: '陈静宜',
    updatedAt: daysAgo(2),
    assetCount: 19,
    traceCount: 47,
    mergeSuggestions: ['行李', '赔付'],
    relatedAssets: [
      { id: 'E-2338', name: '行李延误处置流程 - 中转段赔付判定', type: 'Experience', status: '生效中' },
      { id: 'T-230486', name: '旅客行李异常追溯', type: 'Trace', status: '已完成' },
    ],
    audits: [
      { at: daysAgo(2), actor: '陈静宜', action: '合并候选标签', detail: '合并“赔付”到行李异常事件族' },
      { at: daysAgo(10), actor: '系统', action: '创建标签', detail: '从任务名称和资产标签初始化' },
    ],
  },
  {
    id: 'TAG-EVT-004',
    name: '危险品',
    type: 'task_event',
    status: 'review',
    scopes: ['Experience', 'Skill'],
    description: '标识货运危险品、锂电池、特种品审核与合规判定任务。',
    owner: '赵鹤鸣',
    updatedAt: daysAgo(3),
    assetCount: 13,
    traceCount: 29,
    mergeSuggestions: ['锂电池', '特种品'],
    relatedAssets: [
      { id: 'E-2337', name: '货运特种品审核 - 锂电池空运分类判定', type: 'Experience', status: '候选' },
      { id: 'S-118', name: '危险品空运分类判定', type: 'Skill', status: '待审核' },
    ],
    audits: [
      { at: daysAgo(3), actor: '赵鹤鸣', action: '标记待治理', detail: '与“锂电池”“特种品”存在语义重叠' },
      { at: daysAgo(12), actor: '系统', action: '创建标签', detail: '从货运资产标签初始化' },
    ],
  },
  {
    id: 'TAG-EVT-005',
    name: '过站',
    type: 'task_event',
    status: 'active',
    scopes: ['Trace', 'Experience'],
    description: '标识过站时间压缩、枢纽衔接、航线时刻协调等运行任务。',
    owner: '钱思睿',
    updatedAt: daysAgo(4),
    assetCount: 15,
    traceCount: 35,
    mergeSuggestions: ['枢纽', '时刻'],
    relatedAssets: [
      { id: 'E-2329', name: '航线时刻协调 - 枢纽过站压缩', type: 'Experience', status: '生效中' },
      { id: 'T-230537', name: '过站时间压缩方案评估', type: 'Trace', status: '已完成' },
    ],
    audits: [
      { at: daysAgo(4), actor: '钱思睿', action: '编辑说明', detail: '补充航线时刻协调适用边界' },
      { at: daysAgo(14), actor: '系统', action: '创建标签', detail: '从任务名称初始化' },
    ],
  },
  {
    id: 'TAG-GOV-001',
    name: '待审核',
    type: 'governance_status',
    status: 'active',
    scopes: ['Experience', 'Skill', 'DynamicChain'],
    description: '标识已提交但尚未完成审核的资产或业务链。',
    owner: '李婉清',
    updatedAt: hoursAgo(1),
    assetCount: 18,
    traceCount: 0,
    mergeSuggestions: [],
    relatedAssets: [
      { id: 'E-2340', name: '客票改签规则提取', type: 'Experience', status: '待审核' },
      { id: 'S-118', name: '危险品空运分类判定', type: 'Skill', status: '待审核' },
    ],
    audits: [
      { at: hoursAgo(1), actor: '李婉清', action: '更新适用对象', detail: '新增动态业务链适用对象' },
      { at: daysAgo(6), actor: '系统', action: '创建标签', detail: '从审核状态初始化' },
    ],
  },
  {
    id: 'TAG-GOV-002',
    name: '已验证',
    type: 'governance_status',
    status: 'active',
    scopes: ['Experience', 'Skill'],
    description: '标识已通过业务专家或管理员验证，可作为可信资产被引用。',
    owner: '李婉清',
    updatedAt: daysAgo(1),
    assetCount: 63,
    traceCount: 0,
    mergeSuggestions: ['验证通过'],
    relatedAssets: [
      { id: 'E-2341', name: '航班延误根因分析流程', type: 'Experience', status: '已验证' },
      { id: 'S-088', name: '航班延误根因归因', type: 'Skill', status: '已验证' },
    ],
    audits: [
      { at: daysAgo(1), actor: '李婉清', action: '合并候选标签', detail: '合并“验证通过”到“已验证”' },
      { at: daysAgo(8), actor: '系统', action: '创建标签', detail: '从验证状态初始化' },
    ],
  },
  {
    id: 'TAG-GOV-003',
    name: '需修订',
    type: 'governance_status',
    status: 'review',
    scopes: ['Experience', 'Skill', 'DynamicChain'],
    description: '标识内容、适用范围或调用结果需要人工修订的资产。',
    owner: '钱思睿',
    updatedAt: hoursAgo(12),
    assetCount: 11,
    traceCount: 4,
    mergeSuggestions: ['待修订', '需调整'],
    relatedAssets: [
      { id: 'E-2339', name: '机务故障分类 - APU 异常启动代码映射', type: 'Experience', status: '需修订' },
      { id: 'S-102', name: 'MEL 放行限制校验', type: 'Skill', status: '需修订' },
    ],
    audits: [
      { at: hoursAgo(12), actor: '钱思睿', action: '标记待治理', detail: '存在“待修订”“需调整”近义标签' },
      { at: daysAgo(9), actor: '系统', action: '创建标签', detail: '从审核评论初始化' },
    ],
  },
  {
    id: 'TAG-GOV-004',
    name: '已归档',
    type: 'governance_status',
    status: 'active',
    scopes: ['Experience', 'Skill', 'DynamicChain'],
    description: '标识已停止使用并保留历史记录的资产。',
    owner: '李婉清',
    updatedAt: daysAgo(5),
    assetCount: 22,
    traceCount: 0,
    mergeSuggestions: ['已失效'],
    relatedAssets: [
      { id: 'E-2339', name: '机务故障分类 - APU 异常启动代码映射', type: 'Experience', status: '已失效' },
    ],
    audits: [
      { at: daysAgo(5), actor: '李婉清', action: '编辑说明', detail: '明确归档资产仍可追溯但不可引用' },
      { at: daysAgo(18), actor: '系统', action: '创建标签', detail: '从生命周期状态初始化' },
    ],
  },
  {
    id: 'TAG-GOV-005',
    name: '高风险',
    type: 'governance_status',
    status: 'review',
    scopes: ['Experience', 'Skill', 'DynamicChain'],
    description: '标识涉及合规、安全、权限或高影响业务链路的高风险资产。',
    owner: '赵鹤鸣',
    updatedAt: hoursAgo(18),
    assetCount: 9,
    traceCount: 12,
    mergeSuggestions: ['风险资产'],
    relatedAssets: [
      { id: 'E-2337', name: '货运特种品审核 - 锂电池空运分类判定', type: 'Experience', status: '高风险' },
      { id: 'S-118', name: '危险品空运分类判定', type: 'Skill', status: '高风险' },
    ],
    audits: [
      { at: hoursAgo(18), actor: '赵鹤鸣', action: '更新定义', detail: '补充危险品和权限类适用边界' },
      { at: daysAgo(15), actor: '系统', action: '创建标签', detail: '从审核风险标记初始化' },
    ],
  },
  {
    id: 'TAG-ERR-001',
    name: '提取失败',
    type: 'exception_issue',
    status: 'active',
    scopes: ['Trace'],
    description: '标识 Trace 到资产提取链路失败，需要重试或人工介入。',
    owner: '李婉清',
    updatedAt: hoursAgo(3),
    assetCount: 0,
    traceCount: 17,
    mergeSuggestions: ['抽取失败'],
    relatedAssets: [
      { id: 'T-230486', name: '旅客行李异常追溯', type: 'Trace', status: '失败' },
      { id: 'T-230588', name: '特殊旅客保障指引', type: 'Trace', status: '失败' },
    ],
    audits: [
      { at: hoursAgo(3), actor: '李婉清', action: '合并候选标签', detail: '合并“抽取失败”到“提取失败”' },
      { at: daysAgo(6), actor: '系统', action: '创建标签', detail: '从 Trace 提取状态初始化' },
    ],
  },
  {
    id: 'TAG-ERR-002',
    name: '调用异常',
    type: 'exception_issue',
    status: 'active',
    scopes: ['Trace', 'Skill'],
    description: '标识模型调用、工具调用或 Skill 调用过程中出现异常。',
    owner: '王启明',
    updatedAt: hoursAgo(8),
    assetCount: 7,
    traceCount: 23,
    mergeSuggestions: ['工具异常', '模型调用失败'],
    relatedAssets: [
      { id: 'S-102', name: 'MEL 放行限制校验', type: 'Skill', status: '调用异常' },
      { id: 'T-230554', name: '夜间维修窗口排程', type: 'Trace', status: '失败' },
    ],
    audits: [
      { at: hoursAgo(8), actor: '王启明', action: '编辑说明', detail: '区分模型调用和工具调用异常' },
      { at: daysAgo(11), actor: '系统', action: '创建标签', detail: '从 Trace 事件流初始化' },
    ],
  },
  {
    id: 'TAG-ERR-003',
    name: '审核卡住',
    type: 'exception_issue',
    status: 'review',
    scopes: ['Experience', 'Skill', 'DynamicChain'],
    description: '标识审核流长时间未推进、责任人缺失或状态流转异常。',
    owner: '李婉清',
    updatedAt: hoursAgo(5),
    assetCount: 6,
    traceCount: 0,
    mergeSuggestions: ['审核流积压', '待分配审核人'],
    relatedAssets: [
      { id: 'E-2340', name: '客票改签规则提取', type: 'Experience', status: '审核卡住' },
      { id: 'S-118', name: '危险品空运分类判定', type: 'Skill', status: '审核卡住' },
    ],
    audits: [
      { at: hoursAgo(5), actor: '李婉清', action: '标记待治理', detail: '存在审核流近义标签，建议合并' },
      { at: daysAgo(4), actor: '系统', action: '创建标签', detail: '从待审中心超时工单初始化' },
    ],
  },
  {
    id: 'TAG-ERR-004',
    name: '权限异常',
    type: 'exception_issue',
    status: 'active',
    scopes: ['Trace', 'Skill', 'DynamicChain'],
    description: '标识调用或治理过程中出现的权限校验失败、越权阻断或角色配置问题。',
    owner: '赵鹤鸣',
    updatedAt: hoursAgo(10),
    assetCount: 4,
    traceCount: 14,
    mergeSuggestions: ['权限校验失败'],
    relatedAssets: [
      { id: 'T-230605', name: 'VIP 行程联动保障', type: 'Trace', status: '权限异常' },
      { id: 'S-091', name: '不正常航班旅客安置编排', type: 'Skill', status: '权限异常' },
    ],
    audits: [
      { at: hoursAgo(10), actor: '赵鹤鸣', action: '更新定义', detail: '补充角色配置和页面权限适用边界' },
      { at: daysAgo(9), actor: '系统', action: '创建标签', detail: '从运维告警快照初始化' },
    ],
  },
];
