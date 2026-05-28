// AgentTrace mock data — 列表 + 详情
// 字段聚焦"可追溯、可定位"，不做系统监控大盘

export type ExtractionStatus =
  | 'pending' // 待提取
  | 'running' // 提取中
  | 'success' // 已完成（成功）
  | 'failed'; // 失败

export type TraceTaskType =
  | 'plan' // 任务规划
  | 'execute' // 任务执行
  | 'review' // 审核/评估
  | 'chat' // 对话
  | 'analysis'; // 分析

export type TraceRunStatus = 'success' | 'failed' | 'running';

export interface TraceRow {
  id: string; // T-xxxxxx（Trace ID）
  taskName: string; // 任务名称
  initiator: { name: string; role: 'algo_dev' | 'admin' | 'business' };
  agent: string; // Agent 名称
  taskType: TraceTaskType;
  startedAt: string; // ISO
  durationMs: number; // 执行时长
  extraction: ExtractionStatus; // 提取状态
  extractedExperiences: number; // 产出 Experience 数
  extractedSkills?: number; // 产出 Skill 数
  failureReason?: string; // 失败原因（失败时有）
}

export const TASK_TYPE_LABEL: Record<TraceTaskType, string> = {
  plan: '任务规划',
  execute: '任务执行',
  review: '审核评估',
  chat: '对话',
  analysis: '分析',
};

export const EXTRACTION_LABEL: Record<ExtractionStatus, string> = {
  pending: '待提取',
  running: '提取中',
  success: '已完成',
  failed: '失败',
};

const AGENTS = [
  'FlightOpsAgent',
  'GroundServiceAgent',
  'CrewScheduleAgent',
  'IncidentAgent',
  'KnowledgeAgent',
];

const PEOPLE = [
  { name: '张弛远', role: 'algo_dev' as const },
  { name: '李婉清', role: 'admin' as const },
  { name: '钱思睿', role: 'algo_dev' as const },
  { name: '赵鹤鸣', role: 'business' as const },
  { name: '孙牧云', role: 'algo_dev' as const },
  { name: '周砚秋', role: 'admin' as const },
];

const TASK_TITLES = [
  '航线时刻冲突自动协调',
  '地服资源排布优化',
  '机组延误换班策略生成',
  '不正常航班分级响应',
  '旅客行李异常追溯',
  '跑道占用冲突决策',
  '天气窗口航班重排',
  '过站时间压缩方案评估',
  '联程值机规则校验',
  '夜间维修窗口排程',
  '特殊旅客保障指引',
  '放行排序优化',
  'VIP 行程联动保障',
  '机坪车辆调度评估',
  '应急预案匹配',
];

const TASK_TYPES: TraceTaskType[] = ['plan', 'execute', 'review', 'chat', 'analysis'];

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

function hoursAgo(h: number): string {
  return new Date(Date.now() - h * 3600_000).toISOString();
}

export const TRACES: TraceRow[] = Array.from({ length: 48 }).map((_, i) => {
  const taskType = pick(TASK_TYPES, i + 1);
  const statusCycle: ExtractionStatus[] = [
    'success',
    'success',
    'success',
    'running',
    'failed',
    'pending',
    'success',
  ];
  const extraction = statusCycle[i % statusCycle.length];
  const extractedExperiences =
    extraction === 'success' ? ((i * 3) % 5) + (i % 2 === 0 ? 1 : 0) : 0;
  const extractedSkills =
    extraction === 'success' && i % 4 === 0 ? 1 : 0;

  return {
    id: `T-${(230418 + i * 17).toString().padStart(6, '0')}`,
    taskName: pick(TASK_TITLES, i),
    initiator: pick(PEOPLE, i),
    agent: pick(AGENTS, i + 2),
    taskType,
    startedAt: hoursAgo((i + 1) * 1.7),
    durationMs:
      extraction === 'running'
        ? 0
        : 4_200 + ((i * 913) % 180_000) + (extraction === 'failed' ? 2_000 : 0),
    extraction,
    extractedExperiences,
    extractedSkills,
    failureReason:
      extraction === 'failed'
        ? ['模型返回为空', '上下文超长被截断', '下游服务超时'][i % 3]
        : undefined,
  };
});

export const TRACE_STATS = {
  today: 216,
  successToday: 178,
  failedToday: 12,
  producedExperiences: 93,
};

// ============ Trace 详情结构 ============

export type TraceEventType =
  | 'user_input' // 用户输入
  | 'agent_response' // Agent 响应
  | 'llm_call' // LLM 调用
  | 'tool_call' // 工具调用
  | 'intermediate' // 中间结果
  | 'error' // 错误事件
  | 'extraction' // 提取动作
  | 'task_end'; // 任务结束

export interface TraceEventAssetTag {
  id: string;
  name: string;
  type: 'experience' | 'skill';
}

export interface TraceEvent {
  id: string; // E-xxx
  type: TraceEventType;
  title: string; // 显示名（如 "调用 LLM: gpt-4o"）
  summary: string; // 一句话说明
  startedAt: string; // ISO
  durationMs?: number; // 耗时
  actor?: string; // 触发者（Agent 名 / 工具名 / 用户）
  assetTags?: TraceEventAssetTag[]; // 该节点关联的资产标签
  // 各类型专属字段
  llm?: {
    model: string;
    promptTokens: number;
    completionTokens: number;
    promptPreview: string;
    completionPreview: string;
  };
  tool?: {
    name: string;
    status: 'success' | 'failed';
    input: string;
    output: string;
  };
  error?: {
    code: string;
    message: string;
  };
  extraction?: {
    status: ExtractionStatus;
    producedCount: number;
  };
  userInput?: string; // 用户原始输入
  agentText?: string; // Agent 回复文本
}

export interface TraceAssetRef {
  id: string;
  name: string;
  type: 'experience' | 'skill';
  callCount?: number; // 调用次数（调用资产用）
  firstCalledAt?: string; // 首次调用节点 ID（调用资产用）
  firstCalledNodeLabel?: string; // 首次调用节点名称
  producedAt?: string; // 产出时间（产出资产用）
  sourceNodeLabel?: string; // 来源节点名称
}

export type AgentParticipationStatus = 'completed' | 'participated' | 'abnormal';

export interface TraceAgentNode {
  id: string;
  name: string;
  role: string;
  agentId?: string; // 原始技术 Agent 名称（弱化展示）
  responsibility: string; // 一句话职责说明
  messageCount: number;
  toolCalls: number;
  assetCalls: number;
  assetProduced: number;
  status: AgentParticipationStatus;
  relatedEventIds: string[]; // 该角色参与的时间线事件 ID
}

export interface TraceAgentEdge {
  from: string;
  to: string;
  count: number;
  label?: string;
  relatedEventIds: string[]; // 该协作关系涉及的时间线事件 ID
}

export interface TraceExperienceProduced {
  id: string;
  title: string;
  domain: string;
  summary: string;
  createdAt: string;
  status: 'verified' | 'unverified' | 'rejected';
}

export interface TraceAuditEntry {
  at: string;
  actor: string;
  actorRole: 'algo_dev' | 'admin' | 'business' | 'system';
  action: string;
  detail?: string;
}

export interface TraceDetail {
  // 基础
  id: string;
  taskName: string;
  taskType: TraceTaskType;
  initiator: { name: string; role: 'algo_dev' | 'admin' | 'business' };
  agent: string;
  startedAt: string;
  endedAt?: string;
  durationMs: number;
  runStatus: TraceRunStatus;
  extraction: ExtractionStatus;
  failureReason?: string;

  // 概览数字
  stepsTotal: number;
  llmCalls: number;
  toolCalls: number;
  tokenConsumption: number; // 总 Token 消耗
  extractedExperiences: number;
  extractedSkills: number;

  // 任务入参摘要（用户原始 query）
  userQuery: string;

  // 结论（任务最终产出摘要）
  conclusion?: string;

  // 事件流
  events: TraceEvent[];

  // 调用资产 & 产出资产
  calledAssets: TraceAssetRef[];
  producedAssets: TraceAssetRef[];

  // 产出 Experience（保留兼容）
  producedExperiences: TraceExperienceProduced[];

  // 多 Agent 协作图
  agentNodes: TraceAgentNode[];
  agentEdges: TraceAgentEdge[];

  // 审计
  audits: TraceAuditEntry[];
}

function minutesAgo(base: number, offsetMin: number): string {
  return new Date(Date.now() - base * 3600_000 + offsetMin * 60_000).toISOString();
}

function buildEvents(
  baseHours: number,
  extraction: ExtractionStatus,
  isFailed: boolean,
): TraceEvent[] {
  const events: TraceEvent[] = [
    {
      id: 'E-001',
      type: 'user_input',
      title: '用户输入',
      summary: '发起任务：航线时刻冲突自动协调',
      startedAt: minutesAgo(baseHours, 0),
      actor: '张弛远',
      userInput:
        '请协调明日 CAN-PEK 航线 08:00-09:30 时刻段的两个冲突航班，考虑旅客衔接与机组可用性。',
    },
    {
      id: 'E-002',
      type: 'llm_call',
      title: '调用 LLM · 任务分解',
      summary: '将冲突协调任务分解为 4 个子目标',
      startedAt: minutesAgo(baseHours, 0.2),
      durationMs: 1840,
      actor: 'gpt-4o',
      llm: {
        model: 'gpt-4o',
        promptTokens: 1832,
        completionTokens: 412,
        promptPreview:
          '你是航司运行协调助手。请将以下冲突协调任务分解为可执行子目标…',
        completionPreview:
          '1) 识别冲突类型 2) 评估旅客影响 3) 检查机组可用性 4) 生成调整方案',
      },
    },
    {
      id: 'E-003',
      type: 'tool_call',
      title: '调用工具 · flight_schedule.query',
      summary: '查询 CAN-PEK 08:00-09:30 航班占用情况',
      startedAt: minutesAgo(baseHours, 0.6),
      durationMs: 720,
      actor: 'flight_schedule.query',
      tool: {
        name: 'flight_schedule.query',
        status: 'success',
        input: '{ "route": "CAN-PEK", "window": "08:00-09:30", "date": "2026-04-28" }',
        output:
          '匹配到 2 个航班：CZ3101(08:05)、CZ3105(08:20)；占位机位冲突：A05 号位。',
      },
    },
    {
      id: 'E-004',
      type: 'tool_call',
      title: '调用工具 · crew_roster.check',
      summary: '校验两个航班的机组可用性',
      startedAt: minutesAgo(baseHours, 0.9),
      durationMs: 560,
      actor: 'crew_roster.check',
      tool: {
        name: 'crew_roster.check',
        status: 'success',
        input: '{ "flights": ["CZ3101", "CZ3105"] }',
        output:
          'CZ3101 机组满编；CZ3105 副驾休息时间不足 10h，存在合规风险。',
      },
    },
    {
      id: 'E-005',
      type: 'intermediate',
      title: '中间结论',
      summary: '识别主要冲突：机位 A05 占用 + CZ3105 机组合规风险',
      startedAt: minutesAgo(baseHours, 1.2),
      actor: 'FlightOpsAgent',
    },
    {
      id: 'E-006',
      type: 'llm_call',
      title: '调用 LLM · 方案生成',
      summary: '生成 2 套调整方案并给出推荐',
      startedAt: minutesAgo(baseHours, 1.4),
      durationMs: 2680,
      actor: 'gpt-4o',
      llm: {
        model: 'gpt-4o',
        promptTokens: 3120,
        completionTokens: 768,
        promptPreview:
          '基于以上冲突信息与约束，生成两个可行调整方案，并推荐一个…',
        completionPreview:
          '方案A：CZ3105 延至 08:45，换机位 B03；方案B：调换机组…推荐方案A。',
      },
    },
    {
      id: 'E-007',
      type: 'agent_response',
      title: 'Agent 响应',
      summary: '返回推荐方案 A（延时 + 换位），附影响评估',
      startedAt: minutesAgo(baseHours, 1.7),
      actor: 'FlightOpsAgent',
      agentText:
        '推荐方案 A：CZ3105 延至 08:45 起飞，切换至机位 B03。预计影响 42 名联程旅客（已规划 VIP 快转），CZ3101 保持原时刻。',
    },
  ];

  if (isFailed) {
    events.push({
      id: 'E-008',
      type: 'error',
      title: '错误 · 下游服务超时',
      summary: 'crew_dispatch.notify 调用超时，任务未完成收尾',
      startedAt: minutesAgo(baseHours, 2.0),
      actor: 'crew_dispatch.notify',
      error: {
        code: 'UPSTREAM_TIMEOUT',
        message: '调用派班通知服务 8.2s 无响应，重试 2 次仍失败',
      },
    });
    events.push({
      id: 'E-009',
      type: 'task_end',
      title: '任务结束',
      summary: '任务以错误结束',
      startedAt: minutesAgo(baseHours, 2.1),
      actor: 'system',
    });
    events.push({
      id: 'E-010',
      type: 'extraction',
      title: 'Experience 提取',
      summary: '提取失败：模型返回为空（不足以形成结构化经验）',
      startedAt: minutesAgo(baseHours, 2.2),
      actor: 'ExtractionPipeline',
      extraction: { status: 'failed', producedCount: 0 },
    });
  } else {
    events.push({
      id: 'E-008',
      type: 'task_end',
      title: '任务结束',
      summary: '任务成功完成，产出推荐方案',
      startedAt: minutesAgo(baseHours, 2.0),
      actor: 'system',
    });
    events.push({
      id: 'E-009',
      type: 'extraction',
      title: 'Experience 提取',
      summary:
        extraction === 'success'
          ? '自动提取完成，产出 2 条 Experience'
          : extraction === 'running'
            ? '正在提取中…'
            : '等待提取任务调度',
      startedAt: minutesAgo(baseHours, 2.1),
      actor: 'ExtractionPipeline',
      extraction: {
        status: extraction,
        producedCount: extraction === 'success' ? 2 : 0,
      },
    });
  }

  return events;
}

export function buildTraceDetail(traceId: string): TraceDetail | null {
  const row = TRACES.find((t) => t.id === traceId);
  if (!row) return null;

  const isFailed = row.extraction === 'failed';
  const runStatus: TraceRunStatus =
    row.durationMs === 0 ? 'running' : isFailed ? 'failed' : 'success';

  const baseHours = Math.max(
    0.1,
    (Date.now() - new Date(row.startedAt).getTime()) / 3600_000,
  );

  const events = buildEvents(baseHours, row.extraction, isFailed);

  const endedAt =
    runStatus === 'running'
      ? undefined
      : new Date(
          new Date(row.startedAt).getTime() + row.durationMs,
        ).toISOString();

  const llmCalls = events.filter((e) => e.type === 'llm_call').length;
  const toolCalls = events.filter((e) => e.type === 'tool_call').length;
  const tokenConsumption = events
    .filter((e) => e.type === 'llm_call' && e.llm)
    .reduce((sum, e) => sum + (e.llm!.promptTokens + e.llm!.completionTokens), 0);

  const producedExperiences: TraceExperienceProduced[] =
    row.extraction === 'success' && row.extractedExperiences > 0
      ? Array.from({ length: Math.min(row.extractedExperiences, 3) }).map(
          (_, i) => ({
            id: `EXP-${traceId.replace('T-', '')}-${(i + 1)
              .toString()
              .padStart(2, '0')}`,
            title:
              i === 0
                ? '机位冲突时优先延时换位而非换机组'
                : i === 1
                  ? '联程旅客 VIP 快转衔接优先级规则'
                  : '合规风险前置校验的决策模板',
            domain: '航班运行',
            summary:
              i === 0
                ? '在机位与机组同时冲突的场景下，优先通过延时 + 换位解决，减少对机组排班的扰动。'
                : i === 1
                  ? '当调整影响联程旅客时，应优先为 VIP 客户启用快转通道并同步地服。'
                  : '涉及机组排班的调整动作前，应先检查休息时间与资质合规。',
            createdAt: minutesAgo(baseHours, 2.3 + i * 0.1),
            status: i === 0 ? 'verified' : 'unverified',
          }),
        )
      : [];

  const audits: TraceAuditEntry[] = [
    {
      at: row.startedAt,
      actor: row.initiator.name,
      actorRole: row.initiator.role,
      action: '发起任务',
      detail: row.taskName,
    },
    {
      at: minutesAgo(baseHours, 2.0),
      actor: 'system',
      actorRole: 'system',
      action: runStatus === 'failed' ? '任务失败结束' : '任务成功结束',
    },
    {
      at: minutesAgo(baseHours, 2.2),
      actor: 'ExtractionPipeline',
      actorRole: 'system',
      action: '触发 Experience 提取',
      detail: EXTRACTION_LABEL[row.extraction],
    },
  ];
  if (isFailed) {
    audits.push({
      at: minutesAgo(baseHours, 2.4),
      actor: '李婉清',
      actorRole: 'admin',
      action: '手动重试提取',
      detail: '失败后人工重试 1 次',
    });
  }

  // 调用资产 mock
  const calledAssets: TraceAssetRef[] = [
    {
      id: 'EXP-REF-001',
      name: '航班冲突优先级判定规则',
      type: 'experience',
      callCount: 2,
      firstCalledAt: 'E-002',
      firstCalledNodeLabel: '调用 LLM · 任务分解',
    },
    {
      id: 'SKL-REF-001',
      name: '机位占用查询技能',
      type: 'skill',
      callCount: 1,
      firstCalledAt: 'E-003',
      firstCalledNodeLabel: '调用工具 · flight_schedule.query',
    },
    {
      id: 'EXP-REF-002',
      name: '机组合规校验经验',
      type: 'experience',
      callCount: 1,
      firstCalledAt: 'E-004',
      firstCalledNodeLabel: '调用工具 · crew_roster.check',
    },
  ];

  // 产出资产 mock
  const producedAssets: TraceAssetRef[] =
    row.extraction === 'success' && row.extractedExperiences > 0
      ? [
          {
            id: `EXP-${traceId.replace('T-', '')}-01`,
            name: '机位冲突时优先延时换位而非换机组',
            type: 'experience',
            producedAt: minutesAgo(baseHours, 2.3),
            sourceNodeLabel: 'Experience 提取',
          },
          ...(row.extractedExperiences > 1
            ? [
                {
                  id: `EXP-${traceId.replace('T-', '')}-02`,
                  name: '联程旅客 VIP 快转衔接优先级规则',
                  type: 'experience' as const,
                  producedAt: minutesAgo(baseHours, 2.4),
                  sourceNodeLabel: 'Experience 提取',
                },
              ]
            : []),
          ...(row.extractedSkills
            ? [
                {
                  id: `SKL-${traceId.replace('T-', '')}-01`,
                  name: '冲突航班方案生成技能',
                  type: 'skill' as const,
                  producedAt: minutesAgo(baseHours, 2.5),
                  sourceNodeLabel: 'Experience 提取',
                },
              ]
            : []),
        ]
      : [];

  // 给事件添加 assetTags
  events.forEach((ev) => {
    if (ev.id === 'E-002') {
      ev.assetTags = [
        { id: 'EXP-REF-001', name: '航班冲突优先级判定规则', type: 'experience' },
      ];
    } else if (ev.id === 'E-003') {
      ev.assetTags = [
        { id: 'SKL-REF-001', name: '机位占用查询技能', type: 'skill' },
      ];
    } else if (ev.id === 'E-004') {
      ev.assetTags = [
        { id: 'EXP-REF-002', name: '机组合规校验经验', type: 'experience' },
      ];
    } else if (ev.id === 'E-006') {
      ev.assetTags = [
        { id: 'EXP-REF-001', name: '航班冲突优先级判定规则', type: 'experience' },
      ];
    }
  });

  // 多 Agent 协作图 mock — 使用角色昵称 + 技术名称
  const agentNodes: TraceAgentNode[] = [
    {
      id: 'agent-1',
      name: '老班长',
      role: '团队负责人 Agent',
      agentId: 'FlightOpsAgent',
      responsibility: '统筹本次冲突协调任务目标，协调建模手、产品姐等角色分工协作，推进整体执行节奏并对最终方案进行汇总把控',
      messageCount: 4,
      toolCalls: 2,
      assetCalls: 3,
      assetProduced: row.extraction === 'success' ? row.extractedExperiences : 0,
      status: isFailed ? 'abnormal' : 'completed',
      relatedEventIds: ['E-002', 'E-005', 'E-006', 'E-007'],
    },
    {
      id: 'agent-2',
      name: '建模手',
      role: '数据分析师 Agent',
      agentId: 'CrewScheduleAgent',
      responsibility: '负责航班与机组数据理解、特征提取与合规性模型判断，在本次任务中完成排班约束校验与数据分析',
      messageCount: 2,
      toolCalls: 1,
      assetCalls: 1,
      assetProduced: 0,
      status: 'completed',
      relatedEventIds: ['E-004'],
    },
    {
      id: 'agent-3',
      name: '产品姐',
      role: '产品负责人 Agent',
      agentId: 'GroundServiceAgent',
      responsibility: '负责业务需求澄清与资源条件梳理，在本次任务中确认地服资源可用性并结构化业务约束信息',
      messageCount: 1,
      toolCalls: 0,
      assetCalls: 0,
      assetProduced: 0,
      status: 'participated',
      relatedEventIds: ['E-003'],
    },
    {
      id: 'agent-4',
      name: '架构咖',
      role: '系统架构师 Agent',
      agentId: 'ArchitectAgent',
      responsibility: '负责方案落地与系统转译，在本次任务中完成运行规则转换、流程衔接评估与方案合理性校验',
      messageCount: 2,
      toolCalls: 1,
      assetCalls: 2,
      assetProduced: 1,
      status: 'completed',
      relatedEventIds: ['E-005', 'E-006'],
    },
    {
      id: 'agent-5',
      name: '代码哥',
      role: '工程师 Agent',
      agentId: 'CodeGenAgent',
      responsibility: '将协调方案落实为可执行输出，在本次任务中完成调整方案生成、参数计算与结果回传',
      messageCount: 3,
      toolCalls: 2,
      assetCalls: 1,
      assetProduced: 1,
      status: 'completed',
      relatedEventIds: ['E-006', 'E-007'],
    },
  ];

  const agentEdges: TraceAgentEdge[] = [
    { from: 'agent-1', to: 'agent-2', count: 2, label: '机组可用性核验', relatedEventIds: ['E-004'] },
    { from: 'agent-2', to: 'agent-1', count: 1, label: '排班合规反馈', relatedEventIds: ['E-004', 'E-005'] },
    { from: 'agent-1', to: 'agent-3', count: 1, label: '地服资源确认', relatedEventIds: ['E-003'] },
    { from: 'agent-1', to: 'agent-4', count: 1, label: '运行规则校验', relatedEventIds: ['E-005', 'E-006'] },
    { from: 'agent-4', to: 'agent-5', count: 2, label: '方案生成指令下发', relatedEventIds: ['E-006'] },
    { from: 'agent-5', to: 'agent-1', count: 1, label: '最终方案回传', relatedEventIds: ['E-007'] },
  ];

  return {
    id: row.id,
    taskName: row.taskName,
    taskType: row.taskType,
    initiator: row.initiator,
    agent: row.agent,
    startedAt: row.startedAt,
    endedAt,
    durationMs: row.durationMs,
    runStatus,
    extraction: row.extraction,
    failureReason: row.failureReason,
    stepsTotal: events.length,
    llmCalls,
    toolCalls,
    tokenConsumption,
    extractedExperiences: row.extractedExperiences,
    extractedSkills: row.extractedSkills ?? 0,
    userQuery:
      '请协调明日 CAN-PEK 航线 08:00-09:30 时刻段的两个冲突航班，考虑旅客衔接与机组可用性。',
    conclusion:
      runStatus === 'success'
        ? '推荐方案 A：CZ3105 延至 08:45 起飞，切换至机位 B03；CZ3101 保持原时刻。'
        : undefined,
    events,
    calledAssets,
    producedAssets,
    producedExperiences,
    agentNodes,
    agentEdges,
    audits,
  };
}