import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRightLeft,
  Download,
  Filter,
  Network,
  RotateCcw,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type DimensionKey = 'business_domain' | 'scenario' | 'algorithm_category' | 'output';
type MetricKey = 'instance_count';
type InstanceStatus = '已完成' | '运行中' | '失败' | '已归档';

interface DimensionOption {
  key: DimensionKey;
  label: string;
  shortLabel: string;
}

interface InstanceRecord {
  instance_id: string;
  instance_name: string;
  business_domain_id: string;
  business_domain_name: string;
  scenario_id: string;
  scenario_name: string;
  algorithm_category_id: string;
  algorithm_category_name: string;
  output_id: string;
  output_name: string;
  developer_id: string;
  developer_name: string;
  trace_id: string;
  experience_ids: string[];
  skill_ids: string[];
  created_at: string;
  updated_at: string;
  status: InstanceStatus;
  business_value: number;
  usage_count: number;
  success_count: number;
  covered_atom_count: number;
  avg_runtime: number;
  human_saved_time: number;
}

interface GraphNode {
  id: string;
  name: string;
  type: DimensionKey;
  value: number;
  instanceIds: string[];
  color: string;
}

interface GraphLink {
  id: string;
  source: string;
  target: string;
  sourceName: string;
  targetName: string;
  value: number;
  instanceIds: string[];
  color: string;
}

type Selection =
  | { kind: 'all' }
  | { kind: 'node'; nodeId: string; nodeName: string }
  | { kind: 'link'; linkId: string; sourceName: string; targetName: string };

const DIMENSIONS: DimensionOption[] = [
  { key: 'business_domain', label: '业务领域', shortLabel: '领域' },
  { key: 'scenario', label: '使用场景', shortLabel: '场景' },
  { key: 'algorithm_category', label: '算法门类', shortLabel: '算法' },
  { key: 'output', label: '实例成果', shortLabel: '成果' },
];

const METRIC_LABEL: Record<MetricKey, string> = {
  instance_count: '实例数量',
};

const NODE_COLORS = [
  'hsl(214 90% 58%)',
  'hsl(112 48% 54%)',
  'hsl(265 58% 62%)',
  'hsl(34 94% 61%)',
  'hsl(178 55% 47%)',
  'hsl(344 70% 66%)',
  'hsl(25 58% 58%)',
  'hsl(220 8% 62%)',
];

const INSTANCE_ROWS: InstanceRecord[] = [
  {
    instance_id: 'ins_001',
    instance_name: '飞控数据异常监测模型',
    business_domain_id: 'domain_flight',
    business_domain_name: '飞控系统',
    scenario_id: 'scenario_model',
    scenario_name: '模型生产',
    algorithm_category_id: 'algo_anomaly',
    algorithm_category_name: '异常检测',
    output_id: 'output_anomaly_model',
    output_name: '异常检测模型',
    developer_id: 'dev_001',
    developer_name: '张三',
    trace_id: 'T-230418',
    experience_ids: ['EXP-102', 'EXP-208'],
    skill_ids: ['SK-031'],
    created_at: '2026-05-28',
    updated_at: '2026-05-30',
    status: '已完成',
    business_value: 125000,
    usage_count: 86,
    success_count: 78,
    covered_atom_count: 14,
    avg_runtime: 38,
    human_saved_time: 42,
  },
  {
    instance_id: 'ins_002',
    instance_name: '飞控传感器故障检测',
    business_domain_id: 'domain_flight',
    business_domain_name: '飞控系统',
    scenario_id: 'scenario_model',
    scenario_name: '模型生产',
    algorithm_category_id: 'algo_anomaly',
    algorithm_category_name: '异常检测',
    output_id: 'output_fault_model',
    output_name: '传感器故障检测模型',
    developer_id: 'dev_002',
    developer_name: '李四',
    trace_id: 'T-230426',
    experience_ids: ['EXP-104'],
    skill_ids: ['SK-031', 'SK-044'],
    created_at: '2026-05-24',
    updated_at: '2026-05-26',
    status: '已完成',
    business_value: 98000,
    usage_count: 72,
    success_count: 65,
    covered_atom_count: 10,
    avg_runtime: 34,
    human_saved_time: 35,
  },
  {
    instance_id: 'ins_003',
    instance_name: '飞控数据漂移监控',
    business_domain_id: 'domain_flight',
    business_domain_name: '飞控系统',
    scenario_id: 'scenario_model',
    scenario_name: '模型生产',
    algorithm_category_id: 'algo_anomaly',
    algorithm_category_name: '异常检测',
    output_id: 'output_drift_monitor',
    output_name: '数据漂移监控模型',
    developer_id: 'dev_003',
    developer_name: '王五',
    trace_id: 'T-230512',
    experience_ids: ['EXP-109'],
    skill_ids: ['SK-052'],
    created_at: '2026-05-20',
    updated_at: '2026-05-22',
    status: '运行中',
    business_value: 78000,
    usage_count: 54,
    success_count: 47,
    covered_atom_count: 9,
    avg_runtime: 41,
    human_saved_time: 28,
  },
  {
    instance_id: 'ins_004',
    instance_name: '飞控信号异常分析',
    business_domain_id: 'domain_flight',
    business_domain_name: '飞控系统',
    scenario_id: 'scenario_report',
    scenario_name: '结构汇报',
    algorithm_category_id: 'algo_anomaly',
    algorithm_category_name: '异常检测',
    output_id: 'output_signal_report',
    output_name: '信号异常分析报告',
    developer_id: 'dev_004',
    developer_name: '赵六',
    trace_id: 'T-230538',
    experience_ids: ['EXP-122'],
    skill_ids: ['SK-060'],
    created_at: '2026-05-18',
    updated_at: '2026-05-20',
    status: '已完成',
    business_value: 45000,
    usage_count: 28,
    success_count: 25,
    covered_atom_count: 6,
    avg_runtime: 22,
    human_saved_time: 18,
  },
  {
    instance_id: 'ins_005',
    instance_name: '发动机涡轮寿命预测',
    business_domain_id: 'domain_engine',
    business_domain_name: '发动机系统',
    scenario_id: 'scenario_model',
    scenario_name: '模型生产',
    algorithm_category_id: 'algo_prediction',
    algorithm_category_name: '预测算法',
    output_id: 'output_life_model',
    output_name: '寿命预测模型',
    developer_id: 'dev_005',
    developer_name: '钱七',
    trace_id: 'T-230611',
    experience_ids: ['EXP-132'],
    skill_ids: ['SK-012', 'SK-066'],
    created_at: '2026-05-17',
    updated_at: '2026-05-19',
    status: '已完成',
    business_value: 138000,
    usage_count: 91,
    success_count: 84,
    covered_atom_count: 13,
    avg_runtime: 46,
    human_saved_time: 48,
  },
  {
    instance_id: 'ins_006',
    instance_name: '发动机振动趋势预测',
    business_domain_id: 'domain_engine',
    business_domain_name: '发动机系统',
    scenario_id: 'scenario_model',
    scenario_name: '模型生产',
    algorithm_category_id: 'algo_prediction',
    algorithm_category_name: '预测算法',
    output_id: 'output_vibration_model',
    output_name: '振动趋势预测模型',
    developer_id: 'dev_006',
    developer_name: '孙八',
    trace_id: 'T-230629',
    experience_ids: ['EXP-138'],
    skill_ids: ['SK-066'],
    created_at: '2026-05-14',
    updated_at: '2026-05-16',
    status: '运行中',
    business_value: 86000,
    usage_count: 63,
    success_count: 55,
    covered_atom_count: 8,
    avg_runtime: 44,
    human_saved_time: 31,
  },
  {
    instance_id: 'ins_007',
    instance_name: '发动机告警规则识别',
    business_domain_id: 'domain_engine',
    business_domain_name: '发动机系统',
    scenario_id: 'scenario_code',
    scenario_name: '代码转译',
    algorithm_category_id: 'algo_rule',
    algorithm_category_name: '规则/知识图谱',
    output_id: 'output_rule_set',
    output_name: '异常告警规则集',
    developer_id: 'dev_007',
    developer_name: '周九',
    trace_id: 'T-230701',
    experience_ids: ['EXP-145'],
    skill_ids: ['SK-070'],
    created_at: '2026-05-10',
    updated_at: '2026-05-13',
    status: '已完成',
    business_value: 52000,
    usage_count: 41,
    success_count: 39,
    covered_atom_count: 7,
    avg_runtime: 19,
    human_saved_time: 24,
  },
  {
    instance_id: 'ins_008',
    instance_name: '航电报文分类模型',
    business_domain_id: 'domain_avionics',
    business_domain_name: '航电系统',
    scenario_id: 'scenario_model',
    scenario_name: '模型生产',
    algorithm_category_id: 'algo_classification',
    algorithm_category_name: '分类算法',
    output_id: 'output_message_classifier',
    output_name: '报文分类模型',
    developer_id: 'dev_008',
    developer_name: '吴十',
    trace_id: 'T-230743',
    experience_ids: ['EXP-151'],
    skill_ids: ['SK-033'],
    created_at: '2026-05-08',
    updated_at: '2026-05-10',
    status: '已完成',
    business_value: 76000,
    usage_count: 59,
    success_count: 53,
    covered_atom_count: 9,
    avg_runtime: 31,
    human_saved_time: 27,
  },
  {
    instance_id: 'ins_009',
    instance_name: '航电故障聚类分析',
    business_domain_id: 'domain_avionics',
    business_domain_name: '航电系统',
    scenario_id: 'scenario_research',
    scenario_name: '需求调研',
    algorithm_category_id: 'algo_cluster',
    algorithm_category_name: '聚类分析',
    output_id: 'output_fault_cluster',
    output_name: '故障聚类分析集',
    developer_id: 'dev_009',
    developer_name: '郑一',
    trace_id: 'T-230811',
    experience_ids: ['EXP-158'],
    skill_ids: ['SK-047'],
    created_at: '2026-05-06',
    updated_at: '2026-05-08',
    status: '已完成',
    business_value: 64000,
    usage_count: 36,
    success_count: 34,
    covered_atom_count: 5,
    avg_runtime: 29,
    human_saved_time: 20,
  },
  {
    instance_id: 'ins_010',
    instance_name: '维修保障工单分类',
    business_domain_id: 'domain_maintenance',
    business_domain_name: '维修保障',
    scenario_id: 'scenario_nl',
    scenario_name: 'NL 取数',
    algorithm_category_id: 'algo_classification',
    algorithm_category_name: '分类算法',
    output_id: 'output_work_order',
    output_name: '维修工单分类器',
    developer_id: 'dev_010',
    developer_name: '王二',
    trace_id: 'T-230842',
    experience_ids: ['EXP-162'],
    skill_ids: ['SK-081'],
    created_at: '2026-05-02',
    updated_at: '2026-05-04',
    status: '已完成',
    business_value: 69000,
    usage_count: 82,
    success_count: 73,
    covered_atom_count: 11,
    avg_runtime: 18,
    human_saved_time: 39,
  },
  {
    instance_id: 'ins_011',
    instance_name: '维修保障备件预测',
    business_domain_id: 'domain_maintenance',
    business_domain_name: '维修保障',
    scenario_id: 'scenario_model',
    scenario_name: '模型生产',
    algorithm_category_id: 'algo_prediction',
    algorithm_category_name: '预测算法',
    output_id: 'output_spare_part',
    output_name: '备件需求预测模型',
    developer_id: 'dev_011',
    developer_name: '李三',
    trace_id: 'T-230900',
    experience_ids: ['EXP-166'],
    skill_ids: ['SK-066'],
    created_at: '2026-04-29',
    updated_at: '2026-05-01',
    status: '运行中',
    business_value: 74000,
    usage_count: 48,
    success_count: 42,
    covered_atom_count: 8,
    avg_runtime: 37,
    human_saved_time: 26,
  },
  {
    instance_id: 'ins_012',
    instance_name: '机身结构裂纹识别',
    business_domain_id: 'domain_structure',
    business_domain_name: '机身结构系统',
    scenario_id: 'scenario_model',
    scenario_name: '模型生产',
    algorithm_category_id: 'algo_classification',
    algorithm_category_name: '分类算法',
    output_id: 'output_crack_model',
    output_name: '裂纹识别模型',
    developer_id: 'dev_012',
    developer_name: '陈四',
    trace_id: 'T-230933',
    experience_ids: ['EXP-171'],
    skill_ids: ['SK-091'],
    created_at: '2026-04-25',
    updated_at: '2026-04-28',
    status: '已完成',
    business_value: 92000,
    usage_count: 57,
    success_count: 51,
    covered_atom_count: 10,
    avg_runtime: 43,
    human_saved_time: 34,
  },
  {
    instance_id: 'ins_013',
    instance_name: '机身结构风险分层',
    business_domain_id: 'domain_structure',
    business_domain_name: '机身结构系统',
    scenario_id: 'scenario_report',
    scenario_name: '结构汇报',
    algorithm_category_id: 'algo_cluster',
    algorithm_category_name: '聚类分析',
    output_id: 'output_risk_report',
    output_name: '风险分层报告模板',
    developer_id: 'dev_013',
    developer_name: '刘五',
    trace_id: 'T-230956',
    experience_ids: ['EXP-175'],
    skill_ids: ['SK-047'],
    created_at: '2026-04-21',
    updated_at: '2026-04-23',
    status: '已完成',
    business_value: 38000,
    usage_count: 25,
    success_count: 23,
    covered_atom_count: 4,
    avg_runtime: 26,
    human_saved_time: 15,
  },
  {
    instance_id: 'ins_014',
    instance_name: '机载设备异常召回',
    business_domain_id: 'domain_equipment',
    business_domain_name: '机载设备系统',
    scenario_id: 'scenario_nl',
    scenario_name: 'NL 取数',
    algorithm_category_id: 'algo_recall',
    algorithm_category_name: '回归算法',
    output_id: 'output_recall_task',
    output_name: '异常召回任务',
    developer_id: 'dev_014',
    developer_name: '何六',
    trace_id: 'T-231002',
    experience_ids: ['EXP-181'],
    skill_ids: ['SK-101'],
    created_at: '2026-04-19',
    updated_at: '2026-04-20',
    status: '失败',
    business_value: 26000,
    usage_count: 19,
    success_count: 10,
    covered_atom_count: 3,
    avg_runtime: 52,
    human_saved_time: 9,
  },
  {
    instance_id: 'ins_015',
    instance_name: '机载设备状态回归分析',
    business_domain_id: 'domain_equipment',
    business_domain_name: '机载设备系统',
    scenario_id: 'scenario_model',
    scenario_name: '模型生产',
    algorithm_category_id: 'algo_recall',
    algorithm_category_name: '回归算法',
    output_id: 'output_regression_model',
    output_name: '状态回归模型',
    developer_id: 'dev_015',
    developer_name: '许七',
    trace_id: 'T-231022',
    experience_ids: ['EXP-185'],
    skill_ids: ['SK-101'],
    created_at: '2026-04-15',
    updated_at: '2026-04-18',
    status: '已归档',
    business_value: 33000,
    usage_count: 17,
    success_count: 15,
    covered_atom_count: 4,
    avg_runtime: 40,
    human_saved_time: 11,
  },
  {
    instance_id: 'ins_016',
    instance_name: '维修知识图谱问答',
    business_domain_id: 'domain_maintenance',
    business_domain_name: '维修保障',
    scenario_id: 'scenario_knowledge',
    scenario_name: '智能经验库',
    algorithm_category_id: 'algo_rule',
    algorithm_category_name: '规则/知识图谱',
    output_id: 'output_qa_template',
    output_name: '维修问答模板',
    developer_id: 'dev_016',
    developer_name: '黄八',
    trace_id: 'T-231060',
    experience_ids: ['EXP-190'],
    skill_ids: ['SK-070', 'SK-122'],
    created_at: '2026-04-12',
    updated_at: '2026-04-14',
    status: '已完成',
    business_value: 58000,
    usage_count: 76,
    success_count: 70,
    covered_atom_count: 12,
    avg_runtime: 24,
    human_saved_time: 37,
  },
  {
    instance_id: 'ins_017',
    instance_name: '其他领域告警规则沉淀',
    business_domain_id: 'domain_other',
    business_domain_name: '其他领域',
    scenario_id: 'scenario_code',
    scenario_name: '代码转译',
    algorithm_category_id: 'algo_rule',
    algorithm_category_name: '规则/知识图谱',
    output_id: 'output_alarm_rule',
    output_name: '告警规则训练集',
    developer_id: 'dev_017',
    developer_name: '吴九',
    trace_id: 'T-231088',
    experience_ids: ['EXP-199'],
    skill_ids: ['SK-070'],
    created_at: '2026-04-07',
    updated_at: '2026-04-09',
    status: '已完成',
    business_value: 32000,
    usage_count: 21,
    success_count: 20,
    covered_atom_count: 4,
    avg_runtime: 17,
    human_saved_time: 13,
  },
  {
    instance_id: 'ins_018',
    instance_name: '其他领域取数任务模板',
    business_domain_id: 'domain_other',
    business_domain_name: '其他领域',
    scenario_id: 'scenario_nl',
    scenario_name: 'NL 取数',
    algorithm_category_id: 'algo_classification',
    algorithm_category_name: '分类算法',
    output_id: 'output_nl_template',
    output_name: '取数任务模板',
    developer_id: 'dev_018',
    developer_name: '郑十',
    trace_id: 'T-231110',
    experience_ids: ['EXP-205'],
    skill_ids: ['SK-081'],
    created_at: '2026-04-02',
    updated_at: '2026-04-05',
    status: '已完成',
    business_value: 28000,
    usage_count: 33,
    success_count: 31,
    covered_atom_count: 5,
    avg_runtime: 16,
    human_saved_time: 16,
  },
];

const getDimensionOption = (key: DimensionKey) =>
  DIMENSIONS.find((dimension) => dimension.key === key) ?? DIMENSIONS[0];

const getDimensionValue = (row: InstanceRecord, key: DimensionKey) => {
  const map = {
    business_domain: {
      id: row.business_domain_id,
      name: row.business_domain_name,
    },
    scenario: {
      id: row.scenario_id,
      name: row.scenario_name,
    },
    algorithm_category: {
      id: row.algorithm_category_id,
      name: row.algorithm_category_name,
    },
    output: {
      id: row.output_id,
      name: row.output_name,
    },
  };
  return map[key];
};

const uniqueValues = (field: keyof InstanceRecord) =>
  Array.from(new Set(INSTANCE_ROWS.map((row) => row[field] as string)));

const formatCurrency = (value: number) => `¥${value.toLocaleString()}`;

const statusClass = (status: InstanceStatus) => {
  const map: Record<InstanceStatus, string> = {
    已完成: 'border-[hsl(var(--app-success-soft-border))] bg-[hsl(var(--app-success-soft-bg))] text-[hsl(var(--app-success))]',
    运行中: 'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))]',
    失败: 'border-[hsl(var(--app-danger-soft-border))] bg-[hsl(var(--app-danger-soft-bg))] text-[hsl(var(--app-danger))]',
    已归档: 'border-[hsl(var(--app-neutral-soft-border))] bg-[hsl(var(--app-neutral-soft-bg))] text-muted-app',
  };
  return map[status];
};

function buildGraph(
  rows: InstanceRecord[],
  sourceDimension: DimensionKey,
  targetDimension: DimensionKey,
) {
  const sourceMap = new Map<string, GraphNode>();
  const targetMap = new Map<string, GraphNode>();
  const linkMap = new Map<string, GraphLink>();

  rows.forEach((row) => {
    const source = getDimensionValue(row, sourceDimension);
    const target = getDimensionValue(row, targetDimension);
    const sourceId = `${sourceDimension}:${source.id}`;
    const targetId = `${targetDimension}:${target.id}`;
    const sourceIndex = sourceMap.size;
    const targetIndex = targetMap.size;

    if (!sourceMap.has(sourceId)) {
      sourceMap.set(sourceId, {
        id: sourceId,
        name: source.name,
        type: sourceDimension,
        value: 0,
        instanceIds: [],
        color: NODE_COLORS[sourceIndex % NODE_COLORS.length],
      });
    }
    if (!targetMap.has(targetId)) {
      targetMap.set(targetId, {
        id: targetId,
        name: target.name,
        type: targetDimension,
        value: 0,
        instanceIds: [],
        color: NODE_COLORS[targetIndex % NODE_COLORS.length],
      });
    }

    const sourceNode = sourceMap.get(sourceId)!;
    const targetNode = targetMap.get(targetId)!;
    sourceNode.value += 1;
    targetNode.value += 1;
    sourceNode.instanceIds.push(row.instance_id);
    targetNode.instanceIds.push(row.instance_id);

    const linkId = `${sourceId}->${targetId}`;
    if (!linkMap.has(linkId)) {
      linkMap.set(linkId, {
        id: linkId,
        source: sourceId,
        target: targetId,
        sourceName: source.name,
        targetName: target.name,
        value: 0,
        instanceIds: [],
        color: sourceNode.color,
      });
    }
    const link = linkMap.get(linkId)!;
    link.value += 1;
    link.instanceIds.push(row.instance_id);
  });

  const sourceNodes = Array.from(sourceMap.values()).sort((a, b) => b.value - a.value);
  const targetNodes = Array.from(targetMap.values()).sort((a, b) => b.value - a.value);
  const links = Array.from(linkMap.values()).sort((a, b) => b.value - a.value);

  return {
    sourceNodes,
    targetNodes,
    links,
    nodes: [...sourceNodes, ...targetNodes],
  };
}

export default function DomainMap() {
  const navigate = useNavigate();
  const [sourceDimension, setSourceDimension] = useState<DimensionKey>('business_domain');
  const [targetDimension, setTargetDimension] = useState<DimensionKey>('algorithm_category');
  const [metric] = useState<MetricKey>('instance_count');
  const [dateRange, setDateRange] = useState('近 6 个月');
  const [scenarioFilter, setScenarioFilter] = useState('全部');
  const [domainFilter, setDomainFilter] = useState('全部');
  const [algorithmFilter, setAlgorithmFilter] = useState('全部');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [selection, setSelection] = useState<Selection>({ kind: 'all' });

  const sourceOption = getDimensionOption(sourceDimension);
  const targetOption = getDimensionOption(targetDimension);

  const filteredRows = useMemo(() => {
    return INSTANCE_ROWS.filter((row) => {
      if (scenarioFilter !== '全部' && row.scenario_name !== scenarioFilter) return false;
      if (domainFilter !== '全部' && row.business_domain_name !== domainFilter) return false;
      if (algorithmFilter !== '全部' && row.algorithm_category_name !== algorithmFilter) return false;
      if (statusFilter !== '全部' && row.status !== statusFilter) return false;
      return true;
    });
  }, [algorithmFilter, domainFilter, scenarioFilter, statusFilter]);

  const graph = useMemo(
    () => buildGraph(filteredRows, sourceDimension, targetDimension),
    [filteredRows, sourceDimension, targetDimension],
  );

  const selectedIds = useMemo(() => {
    if (selection.kind === 'node') {
      return graph.nodes.find((node) => node.id === selection.nodeId)?.instanceIds ?? [];
    }
    if (selection.kind === 'link') {
      return graph.links.find((link) => link.id === selection.linkId)?.instanceIds ?? [];
    }
    return filteredRows.map((row) => row.instance_id);
  }, [filteredRows, graph.links, graph.nodes, selection]);

  const detailRows = useMemo(() => {
    const selectedSet = new Set(selectedIds);
    return filteredRows.filter((row) => selectedSet.has(row.instance_id));
  }, [filteredRows, selectedIds]);

  const totalValue = filteredRows.reduce((sum, row) => sum + row.business_value, 0);
  const totalUsage = filteredRows.reduce((sum, row) => sum + row.usage_count, 0);
  const maxNodeValue = Math.max(1, ...graph.nodes.map((node) => node.value));
  const topLink = graph.links[0];
  const weakestSource = graph.sourceNodes[graph.sourceNodes.length - 1];
  const coverageText = `${graph.sourceNodes.length} 个${sourceOption.shortLabel} / ${graph.targetNodes.length} 个${targetOption.shortLabel}`;

  const changeSourceDimension = (next: DimensionKey) => {
    setSourceDimension(next);
    if (next === targetDimension) {
      const fallback = DIMENSIONS.find((dimension) => dimension.key !== next)?.key ?? 'algorithm_category';
      setTargetDimension(fallback);
    }
    setSelection({ kind: 'all' });
  };

  const changeTargetDimension = (next: DimensionKey) => {
    setTargetDimension(next);
    if (next === sourceDimension) {
      const fallback = DIMENSIONS.find((dimension) => dimension.key !== next)?.key ?? 'business_domain';
      setSourceDimension(fallback);
    }
    setSelection({ kind: 'all' });
  };

  const swapDimensions = () => {
    setSourceDimension(targetDimension);
    setTargetDimension(sourceDimension);
    setSelection({ kind: 'all' });
  };

  const resetFilters = () => {
    setScenarioFilter('全部');
    setDomainFilter('全部');
    setAlgorithmFilter('全部');
    setStatusFilter('全部');
    setSelection({ kind: 'all' });
  };

  const selectionTitle =
    selection.kind === 'node'
      ? selection.nodeName
      : selection.kind === 'link'
        ? `${selection.sourceName} → ${selection.targetName}`
        : `${sourceOption.label} → ${targetOption.label}`;

  return (
    <div className="flex h-full flex-col bg-app">
      <header className="border-b border-app bg-panel px-6 pb-0 pt-5">
        <div className="mb-2 flex items-center gap-1 text-[12px] text-subtle-app">
          <button onClick={() => navigate('/operation')} className="transition-colors hover:text-app">
            平台运营
          </button>
          <span>/</span>
          <span className="text-muted-app">领域应用地图</span>
        </div>
        <div className="flex items-start justify-between gap-4 pb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/operation')}
              className="flex h-8 w-8 items-center justify-center rounded border border-app bg-panel-alt transition-colors hover:bg-panel-hover"
              aria-label="返回平台运营看板"
            >
              <ArrowLeft className="h-4 w-4 text-muted-app" />
            </button>
            <div>
              <h1 className="text-[20px] font-semibold leading-tight text-app">领域应用地图</h1>
              <p className="mt-0.5 text-[13px] text-muted-app">
                基于实例明细表，查看业务领域、使用场景、算法门类和实例成果之间的覆盖关系
              </p>
            </div>
          </div>
          <button className="flex h-8 items-center gap-1.5 rounded border border-app bg-panel-alt px-3 text-[12px] text-muted-app transition-colors hover:text-app">
            <Download className="h-3.5 w-3.5" />
            导出
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-app py-3">
          <LabeledSelect
            label="左侧维度"
            value={sourceDimension}
            onChange={(value) => changeSourceDimension(value as DimensionKey)}
            options={DIMENSIONS.map((dimension) => ({ label: dimension.label, value: dimension.key }))}
            className="w-[160px]"
          />
          <button
            onClick={swapDimensions}
            className="mt-5 flex h-8 w-9 items-center justify-center rounded border border-app bg-panel-alt text-muted-app transition-colors hover:text-app"
            aria-label="交换左右维度"
          >
            <ArrowRightLeft className="h-3.5 w-3.5" />
          </button>
          <LabeledSelect
            label="右侧维度"
            value={targetDimension}
            onChange={(value) => changeTargetDimension(value as DimensionKey)}
            options={DIMENSIONS.map((dimension) => ({ label: dimension.label, value: dimension.key }))}
            className="w-[160px]"
          />
          <LabeledSelect
            label="指标"
            value={metric}
            onChange={() => undefined}
            options={[{ label: METRIC_LABEL.instance_count, value: 'instance_count' }]}
            className="w-[145px]"
          />
          <LabeledSelect
            label="时间范围"
            value={dateRange}
            onChange={setDateRange}
            options={['近 30 天', '近 3 个月', '近 6 个月', '2026-01-01 ~ 2026-06-30'].map((value) => ({ label: value, value }))}
            className="w-[210px]"
          />
          <button className="mt-5 flex h-8 items-center gap-1.5 rounded border border-app bg-panel-alt px-3 text-[12px] text-muted-app transition-colors hover:text-app">
            <Filter className="h-3.5 w-3.5" />
            筛选
          </button>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-auto p-6">
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
          <section className="min-w-0 rounded border border-app bg-panel">
            <div className="flex items-center justify-between border-b border-app px-4 py-3">
              <div>
                <div className="flex items-center gap-2">
                  <Network className="h-4 w-4 text-[hsl(var(--app-primary))]" />
                  <h2 className="text-[14px] font-semibold text-app">
                    {sourceOption.label} → {targetOption.label}
                  </h2>
                </div>
                <p className="mt-1 text-[11px] text-subtle-app">
                  连线粗细代表实例数量；点击节点或连线查看下方明细。
                </p>
              </div>
              <div className="grid grid-cols-3 overflow-hidden rounded border border-app bg-panel-alt text-center">
                <MetricMini label="实例" value={filteredRows.length.toLocaleString()} />
                <MetricMini label="覆盖" value={coverageText} />
                <MetricMini label="价值" value={formatCurrency(totalValue)} />
              </div>
            </div>

            <SankeyGraph
              sourceNodes={graph.sourceNodes}
              targetNodes={graph.targetNodes}
              links={graph.links}
              maxNodeValue={maxNodeValue}
              selection={selection}
              onNodeClick={(node) => setSelection({ kind: 'node', nodeId: node.id, nodeName: node.name })}
              onLinkClick={(link) =>
                setSelection({
                  kind: 'link',
                  linkId: link.id,
                  sourceName: link.sourceName,
                  targetName: link.targetName,
                })
              }
            />
          </section>

          <aside className="space-y-4">
            <section className="rounded border border-app bg-panel p-4">
              <h3 className="text-[13px] font-semibold text-app">洞察分析</h3>
              <div className="mt-3 space-y-3">
                <InsightItem
                  color="hsl(var(--app-primary))"
                  title={topLink ? `${topLink.sourceName} → ${topLink.targetName}` : '暂无高频关系'}
                  desc={topLink ? `关联 ${topLink.value} 个实例，是当前最集中的覆盖关系。` : '当前筛选下没有可分析的数据。'}
                />
                <InsightItem
                  color="hsl(var(--app-success))"
                  title={`${sourceOption.label}覆盖 ${graph.sourceNodes.length} 类`}
                  desc={`当前关系图覆盖 ${filteredRows.length} 个实例，累计使用 ${totalUsage.toLocaleString()} 次。`}
                />
                <InsightItem
                  color="hsl(var(--app-warning))"
                  title={weakestSource ? `${weakestSource.name}覆盖偏少` : '暂无覆盖短板'}
                  desc={weakestSource ? `仅关联 ${weakestSource.value} 个实例，可作为后续建设补齐方向。` : '扩大筛选范围后可继续分析覆盖空白。'}
                />
              </div>
            </section>

            <section className="rounded border border-app bg-panel p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[13px] font-semibold text-app">快捷筛选</h3>
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-1 text-[11px] text-subtle-app transition-colors hover:text-app"
                >
                  <RotateCcw className="h-3 w-3" />
                  重置
                </button>
              </div>
              <div className="space-y-3">
                <LabeledSelect
                  label="使用场景"
                  value={scenarioFilter}
                  onChange={(value) => {
                    setScenarioFilter(value);
                    setSelection({ kind: 'all' });
                  }}
                  options={['全部', ...uniqueValues('scenario_name')].map((value) => ({ label: value, value }))}
                />
                <LabeledSelect
                  label="业务领域"
                  value={domainFilter}
                  onChange={(value) => {
                    setDomainFilter(value);
                    setSelection({ kind: 'all' });
                  }}
                  options={['全部', ...uniqueValues('business_domain_name')].map((value) => ({ label: value, value }))}
                />
                <LabeledSelect
                  label="算法门类"
                  value={algorithmFilter}
                  onChange={(value) => {
                    setAlgorithmFilter(value);
                    setSelection({ kind: 'all' });
                  }}
                  options={['全部', ...uniqueValues('algorithm_category_name')].map((value) => ({ label: value, value }))}
                />
                <LabeledSelect
                  label="状态"
                  value={statusFilter}
                  onChange={(value) => {
                    setStatusFilter(value);
                    setSelection({ kind: 'all' });
                  }}
                  options={['全部', '已完成', '运行中', '失败', '已归档'].map((value) => ({ label: value, value }))}
                />
              </div>
            </section>
          </aside>
        </div>

        <section className="mt-5 rounded border border-app bg-panel">
          <div className="flex items-center justify-between border-b border-app px-4 py-3">
            <div>
              <h2 className="text-[14px] font-semibold text-app">
                明细列表（{selectionTitle}）
              </h2>
              <p className="mt-1 text-[11px] text-subtle-app">
                共 {detailRows.length} 个实例，展示来源 Trace、关联资产和业务价值。
              </p>
            </div>
            {selection.kind !== 'all' && (
              <button
                onClick={() => setSelection({ kind: 'all' })}
                className="h-7 rounded border border-app bg-panel-alt px-2.5 text-[11px] text-muted-app transition-colors hover:text-app"
              >
                查看全部
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px] border-collapse text-[12px]">
              <thead>
                <tr className="border-b border-app bg-panel-alt text-left text-subtle-app">
                  <th className="px-4 py-2.5 font-medium">实例名称</th>
                  <th className="px-4 py-2.5 font-medium">业务领域</th>
                  <th className="px-4 py-2.5 font-medium">使用场景</th>
                  <th className="px-4 py-2.5 font-medium">算法门类</th>
                  <th className="px-4 py-2.5 font-medium">实例成果</th>
                  <th className="px-4 py-2.5 font-medium">创建人</th>
                  <th className="px-4 py-2.5 font-medium">创建时间</th>
                  <th className="px-4 py-2.5 font-medium">业务价值</th>
                  <th className="px-4 py-2.5 font-medium">状态</th>
                  <th className="px-4 py-2.5 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {detailRows.map((row) => (
                  <tr key={row.instance_id} className="border-b border-app last:border-b-0 hover:bg-panel-hover">
                    <td className="px-4 py-3">
                      <div className="font-medium text-app">{row.instance_name}</div>
                      <div className="mt-0.5 font-mono-oc text-[10px] text-subtle-app">
                        {row.instance_id} · {row.trace_id}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-app">{row.business_domain_name}</td>
                    <td className="px-4 py-3 text-muted-app">{row.scenario_name}</td>
                    <td className="px-4 py-3 text-muted-app">{row.algorithm_category_name}</td>
                    <td className="px-4 py-3 text-muted-app">{row.output_name}</td>
                    <td className="px-4 py-3 text-muted-app">{row.developer_name}</td>
                    <td className="px-4 py-3 font-mono-oc text-[11px] text-muted-app">{row.created_at}</td>
                    <td className="px-4 py-3 font-mono-oc text-[11px] text-app">{formatCurrency(row.business_value)}</td>
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex h-5 items-center rounded border px-1.5 text-[11px] font-medium', statusClass(row.status))}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button className="text-[11px] font-medium text-[hsl(var(--app-primary))] hover:underline">
                        查看详情
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

function LabeledSelect({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string }[];
  className?: string;
}) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1 block text-[11px] text-subtle-app">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 w-full rounded border border-app bg-panel px-2.5 text-[12px] text-app outline-none transition-colors focus:border-app-strong"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function MetricMini({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-r border-app px-3 py-2 last:border-r-0">
      <div className="text-[10px] text-subtle-app">{label}</div>
      <div className="mt-0.5 whitespace-nowrap font-mono-oc text-[12px] font-semibold text-app">{value}</div>
    </div>
  );
}

function InsightItem({ color, title, desc }: { color: string; title: string; desc: string }) {
  return (
    <div className="flex gap-2.5">
      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <div>
        <div className="text-[12px] font-medium text-app">{title}</div>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-app">{desc}</p>
      </div>
    </div>
  );
}

function SankeyGraph({
  sourceNodes,
  targetNodes,
  links,
  maxNodeValue,
  selection,
  onNodeClick,
  onLinkClick,
}: {
  sourceNodes: GraphNode[];
  targetNodes: GraphNode[];
  links: GraphLink[];
  maxNodeValue: number;
  selection: Selection;
  onNodeClick: (node: GraphNode) => void;
  onLinkClick: (link: GraphLink) => void;
}) {
  const sourceLayout = layoutNodes(sourceNodes, 46, 520, maxNodeValue);
  const targetLayout = layoutNodes(targetNodes, 46, 520, maxNodeValue);
  const sourceMap = new Map(sourceLayout.map((item) => [item.node.id, item]));
  const targetMap = new Map(targetLayout.map((item) => [item.node.id, item]));
  const maxLinkValue = Math.max(1, ...links.map((link) => link.value));

  return (
    <div className="relative h-[560px] overflow-hidden bg-panel-alt">
      <div className="absolute left-4 top-3 text-[11px] font-medium text-subtle-app">左侧节点</div>
      <div className="absolute right-4 top-3 text-[11px] font-medium text-subtle-app">右侧节点</div>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1100 560" preserveAspectRatio="none">
        <defs>
          <filter id="relation-shadow" x="-10%" y="-20%" width="120%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="hsl(220 20% 10% / 0.16)" />
          </filter>
        </defs>
        {links.map((link) => {
          const source = sourceMap.get(link.source);
          const target = targetMap.get(link.target);
          if (!source || !target) return null;
          const isSelected = selection.kind === 'link' && selection.linkId === link.id;
          const isRelated =
            selection.kind === 'all' ||
            isSelected ||
            (selection.kind === 'node' && (selection.nodeId === link.source || selection.nodeId === link.target));
          const strokeWidth = 4 + (link.value / maxLinkValue) * 24;
          return (
            <path
              key={link.id}
              d={`M 262 ${source.centerY} C 420 ${source.centerY}, 680 ${target.centerY}, 838 ${target.centerY}`}
              fill="none"
              stroke={link.color.replace(')', ' / 0.32)')}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              opacity={isRelated ? 1 : 0.16}
              className="cursor-pointer transition-opacity"
              filter={isSelected ? 'url(#relation-shadow)' : undefined}
              onClick={() => onLinkClick(link)}
            />
          );
        })}
      </svg>
      <div className="absolute left-5 top-10 flex w-[235px] flex-col gap-2">
        {sourceLayout.map(({ node, height }) => (
          <NodeButton
            key={node.id}
            node={node}
            height={height}
            selected={selection.kind === 'node' && selection.nodeId === node.id}
            muted={
              selection.kind !== 'all' &&
              !(selection.kind === 'node' && selection.nodeId === node.id) &&
              !(selection.kind === 'link' && links.find((link) => link.id === selection.linkId)?.source === node.id)
            }
            onClick={() => onNodeClick(node)}
          />
        ))}
      </div>
      <div className="absolute right-5 top-10 flex w-[235px] flex-col gap-2">
        {targetLayout.map(({ node, height }) => (
          <NodeButton
            key={node.id}
            node={node}
            height={height}
            selected={selection.kind === 'node' && selection.nodeId === node.id}
            muted={
              selection.kind !== 'all' &&
              !(selection.kind === 'node' && selection.nodeId === node.id) &&
              !(selection.kind === 'link' && links.find((link) => link.id === selection.linkId)?.target === node.id)
            }
            onClick={() => onNodeClick(node)}
          />
        ))}
      </div>
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded border border-app bg-panel px-2.5 py-1 text-[11px] text-subtle-app">
        <span className="h-2.5 w-5 rounded-sm bg-[hsl(var(--app-primary)/0.25)]" />
        连线粗细代表同一组关系下的实例数量
      </div>
    </div>
  );
}

function layoutNodes(nodes: GraphNode[], top: number, bottom: number, maxValue: number) {
  const gap = 12;
  const available = bottom - top - Math.max(0, nodes.length - 1) * gap;
  const minHeight = 48;
  const maxHeight = Math.max(minHeight, available / Math.max(1, nodes.length));
  let y = top;
  return nodes.map((node) => {
    const height = Math.max(minHeight, Math.min(maxHeight, 42 + (node.value / maxValue) * 46));
    const centerY = y + height / 2;
    const item = { node, y, height, centerY };
    y += height + gap;
    return item;
  });
}

function NodeButton({
  node,
  height,
  selected,
  muted,
  onClick,
}: {
  node: GraphNode;
  height: number;
  selected: boolean;
  muted: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full rounded border bg-panel text-left transition-all hover:border-app-strong hover:bg-panel-hover',
        selected ? 'border-[hsl(var(--app-primary-soft-border))] ring-2 ring-[hsl(var(--app-primary))]/20' : 'border-app',
        muted && 'opacity-45',
      )}
      style={{ minHeight: `${height}px` }}
    >
      <div className="flex h-full items-center gap-2.5 px-3 py-2">
        <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: node.color }} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] font-semibold text-app">{node.name}</div>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-subtle-app">
            <span className="font-mono-oc text-app">{node.value.toLocaleString()}</span>
            <span>个实例</span>
          </div>
        </div>
      </div>
    </button>
  );
}
