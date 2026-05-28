// Mock 待审核工单数据
// 工单抽象覆盖 Experience / Skill，生命周期动作：提交 / 修订 / 标记失效 / 恢复生效

export type ReviewAssetType = 'experience' | 'skill';
export type ReviewActionType =
  | 'create' // 新建提交
  | 'revise' // 修订提交
  | 'retire' // 标记失效
  | 'restore'; // 恢复生效

export type ReviewTicketStatus =
  | 'pending' // 待审核
  | 'approved' // 已通过
  | 'rejected' // 已驳回
  | 'returned'; // 退回修改 [待确认]

export interface ReviewTicket {
  id: string; // RT-xxxx
  assetType: ReviewAssetType;
  assetId: string;
  assetTitle: string;
  domain: string;
  action: ReviewActionType;
  status: ReviewTicketStatus;
  submittedAt: string;
  submittedBy: { name: string; role: 'business' | 'algo_dev' | 'admin' };
  assignedTo?: string;
  priority: 'high' | 'normal' | 'low';
  summary: string; // 摘要变更说明
  affectedScope: string; // 影响范围
  slaHours: number; // SLA 剩余小时（mock）
}

export interface ReviewDiffField {
  field: string;
  before: string;
  after: string;
  changed: boolean;
}

export interface ReviewTicketDetail extends ReviewTicket {
  diff: ReviewDiffField[];
  relatedLinks: { label: string; href: string }[];
  history: {
    at: string;
    actor: string;
    action: string;
    detail?: string;
  }[];
}

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

const submitters = [
  { name: '钱思睿', role: 'algo_dev' as const },
  { name: '陈静宜', role: 'business' as const },
  { name: '张弛远', role: 'algo_dev' as const },
  { name: '王启明', role: 'algo_dev' as const },
];

export const REVIEW_TICKETS: ReviewTicket[] = [
  {
    id: 'RT-10238',
    assetType: 'skill',
    assetId: 'S-102',
    assetTitle: '燃油最小应急量测算',
    domain: '运控',
    action: 'create',
    status: 'pending',
    submittedAt: hoursAgo(2),
    submittedBy: submitters[0],
    assignedTo: '李婉清',
    priority: 'high',
    summary: '新建 Skill：在备降场景权重下计算燃油最小应急量',
    affectedScope: '运控 AOC 席位调用 · 预计覆盖 12 架次/日',
    slaHours: 6,
  },
  {
    id: 'RT-10237',
    assetType: 'experience',
    assetId: 'E-2341',
    assetTitle: '首都机场雷雨天气保障经验',
    domain: '运控',
    action: 'revise',
    status: 'pending',
    submittedAt: hoursAgo(3),
    submittedBy: submitters[2],
    priority: 'normal',
    summary: '补充 2026 春季雷雨场景判定条件；修订触发阈值',
    affectedScope: 'AOC 协同视图 · 归因流水线',
    slaHours: 21,
  },
  {
    id: 'RT-10236',
    assetType: 'skill',
    assetId: 'S-103',
    assetTitle: '客票联程改签判定',
    domain: '客服',
    action: 'create',
    status: 'pending',
    submittedAt: hoursAgo(3),
    submittedBy: submitters[1],
    priority: 'normal',
    summary: '新建 Skill：联程航段改签规则与例外处置',
    affectedScope: '客服 CRM 工作台 · 预计覆盖 90% 联程工单',
    slaHours: 21,
  },
  {
    id: 'RT-10235',
    assetType: 'skill',
    assetId: 'S-104',
    assetTitle: '锂电池空运分类',
    domain: '货运',
    action: 'create',
    status: 'pending',
    submittedAt: hoursAgo(5),
    submittedBy: submitters[3],
    priority: 'high',
    summary: '新建 Skill：锂电池类型与运输限制判定',
    affectedScope: '货运收运环节 · IATA DGR 合规',
    slaHours: 3,
  },
  {
    id: 'RT-10234',
    assetType: 'experience',
    assetId: 'E-2340',
    assetTitle: '联程中转误机责任判定',
    domain: '客服',
    action: 'create',
    status: 'pending',
    submittedAt: hoursAgo(6),
    submittedBy: submitters[1],
    priority: 'normal',
    summary: '新建 Experience：联程中转段误机责任分段',
    affectedScope: '客服二线审核链路',
    slaHours: 18,
  },
  {
    id: 'RT-10233',
    assetType: 'skill',
    assetId: 'S-090',
    assetTitle: 'APU 异常代码映射',
    domain: '机务',
    action: 'retire',
    status: 'pending',
    submittedAt: hoursAgo(10),
    submittedBy: submitters[2],
    priority: 'low',
    summary: '标记失效：由 S-011 替代，旧代码表下线',
    affectedScope: '机务签派 · 仅影响历史查询',
    slaHours: 38,
  },
  {
    id: 'RT-10232',
    assetType: 'experience',
    assetId: 'E-2338',
    assetTitle: '行李赔付分段判定补充',
    domain: '地服',
    action: 'revise',
    status: 'approved',
    submittedAt: hoursAgo(26),
    submittedBy: submitters[1],
    priority: 'normal',
    summary: '补充中转段赔付示例；修订证据要求',
    affectedScope: '地服赔付处置链路',
    slaHours: 0,
  },
  {
    id: 'RT-10231',
    assetType: 'skill',
    assetId: 'S-085',
    assetTitle: '候机楼容流旧版调度',
    domain: '地服',
    action: 'retire',
    status: 'approved',
    submittedAt: hoursAgo(30),
    submittedBy: submitters[2],
    priority: 'low',
    summary: '标记失效：由新版候机楼协同调度替代',
    affectedScope: '地服 · 历史查询保留',
    slaHours: 0,
  },
  {
    id: 'RT-10230',
    assetType: 'experience',
    assetId: 'E-2320',
    assetTitle: '特服旅客保障口径（旧）',
    domain: '客服',
    action: 'revise',
    status: 'rejected',
    submittedAt: hoursAgo(46),
    submittedBy: submitters[0],
    priority: 'normal',
    summary: '合规口径与新版冲突，未采纳修订',
    affectedScope: '客服 · 特服处置链路',
    slaHours: 0,
  },
];

export function buildReviewTicketDetail(id: string): ReviewTicketDetail | null {
  const t = REVIEW_TICKETS.find((x) => x.id === id);
  if (!t) return null;

  const diffByAction: Record<ReviewActionType, ReviewDiffField[]> = {
    create: [
      { field: '名称', before: '—', after: t.assetTitle, changed: true },
      { field: '领域', before: '—', after: t.domain, changed: true },
      { field: '状态', before: '—', after: '候选 / 未验证', changed: true },
      { field: '摘要', before: '—', after: t.summary, changed: true },
    ],
    revise: [
      { field: '版本', before: 'v1.2', after: 'v1.3', changed: true },
      {
        field: '触发条件',
        before: '预计延误阈值 ≥ 45 分钟',
        after: '预计延误阈值 ≥ 60 分钟',
        changed: true,
      },
      { field: '领域', before: t.domain, after: t.domain, changed: false },
      {
        field: '更新说明',
        before: '—',
        after: t.summary,
        changed: true,
      },
    ],
    retire: [
      {
        field: '生效状态',
        before: '生效中',
        after: '已失效',
        changed: true,
      },
      {
        field: '失效原因',
        before: '—',
        after: t.summary,
        changed: true,
      },
      { field: '领域', before: t.domain, after: t.domain, changed: false },
    ],
    restore: [
      {
        field: '生效状态',
        before: '已失效',
        after: '生效中',
        changed: true,
      },
      {
        field: '恢复原因',
        before: '—',
        after: t.summary,
        changed: true,
      },
    ],
  };

  return {
    ...t,
    diff: diffByAction[t.action],
    relatedLinks: [
      {
        label: t.assetType === 'skill' ? '打开 Skill 详情' : '打开 Experience 详情',
        href:
          t.assetType === 'skill'
            ? `/assets/skill`
            : `/assets/experience`,
      },
      { label: '查看来源 Trace', href: '#' },
    ],
    history: [
      {
        at: t.submittedAt,
        actor: t.submittedBy.name,
        action: '提交工单',
        detail: t.summary,
      },
      {
        at: hoursAgo(1),
        actor: t.assignedTo || '李婉清',
        action: '分配审核人',
      },
    ],
  };
}

export const ACTION_LABEL: Record<ReviewActionType, string> = {
  create: '新建',
  revise: '修订',
  retire: '标记失效',
  restore: '恢复生效',
};

export const STATUS_LABEL: Record<ReviewTicketStatus, string> = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已驳回',
  returned: '退回修改',
};

export const PRIORITY_LABEL: Record<ReviewTicket['priority'], string> = {
  high: '高',
  normal: '中',
  low: '低',
};