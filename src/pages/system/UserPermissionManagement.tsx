import { useMemo, useState } from 'react';
import {
  Activity,
  ChevronDown,
  Download,
  FilePenLine,
  History,
  KeyRound,
  LayoutGrid,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';

type RoleKey = 'admin' | 'operator' | 'expert' | 'user';
type PermissionKey = 'view' | 'create' | 'edit' | 'approve' | 'export' | 'manage';
type TabKey = 'users' | 'roles' | 'permissions' | 'audit';

interface UserRow {
  id: string;
  name: string;
  department: string;
  role: RoleKey;
  status: 'active' | 'pending' | 'disabled';
  lastSeen: string;
}

interface RoleRow {
  key: RoleKey;
  name: string;
  desc: string;
  members: number;
  tone: 'primary' | 'success' | 'warning' | 'neutral';
}

interface PermissionModule {
  id: string;
  group: string;
  name: string;
  path: string;
  desc: string;
  actions: PermissionKey[];
}

type RolePermissions = Record<RoleKey, Record<string, Record<PermissionKey, boolean>>>;

const ACTION_LABEL: Record<PermissionKey, string> = {
  view: '页面可用',
  create: '新建',
  edit: '编辑',
  approve: '审核',
  export: '导出',
  manage: '管理',
};

const ROLES: RoleRow[] = [
  {
    key: 'admin',
    name: '运维管理员',
    desc: '拥有平台治理、用户权限、页面可用范围与审计追溯权限',
    members: 4,
    tone: 'primary',
  },
  {
    key: 'operator',
    name: '平台运营',
    desc: '跟盯生产力、榜单、领域应用地图和运营复盘导出',
    members: 9,
    tone: 'warning',
  },
  {
    key: 'expert',
    name: '业务专家',
    desc: '治理 Experience / Skill / Trace，发起修订、审核草稿和状态切换',
    members: 18,
    tone: 'success',
  },
  {
    key: 'user',
    name: '普通用户',
    desc: '使用已有资产进行产出，查看可信状态、价值和来源并反馈问题',
    members: 58,
    tone: 'neutral',
  },
];

const USERS: UserRow[] = [
  { id: 'U-1024', name: '李婉清', department: '平台治理组', role: 'admin', status: 'active', lastSeen: '刚刚' },
  { id: 'U-1098', name: '周磊', department: '平台运营组', role: 'operator', status: 'active', lastSeen: '12 分钟前' },
  { id: 'U-1186', name: '张弛远', department: '业务专家组', role: 'expert', status: 'active', lastSeen: '38 分钟前' },
  { id: 'U-1261', name: '钱思睿', department: '资产治理组', role: 'expert', status: 'pending', lastSeen: '2 小时前' },
  { id: 'U-1305', name: '陈若琳', department: '业务创新部', role: 'user', status: 'active', lastSeen: '昨天' },
  { id: 'U-1392', name: '王旻', department: '航线业务部', role: 'user', status: 'disabled', lastSeen: '12 天前' },
];

const MODULES: PermissionModule[] = [
  {
    id: 'productivity-tracking',
    group: '生产力',
    name: '生产力跟盯',
    path: '/productivity-tracking',
    desc: '查看产出能力、效率与效能提升',
    actions: ['view', 'export'],
  },
  {
    id: 'ops-alert',
    group: '运维治理',
    name: '运维告警',
    path: '/ops-alert',
    desc: '查看 Grafana 快照、处理告警和异常链路',
    actions: ['view', 'edit', 'export', 'manage'],
  },
  {
    id: 'trace',
    group: 'AI 资产管理',
    name: '任务追溯',
    path: '/trace',
    desc: '定位 Trace、调整名称和所有者、查看审计',
    actions: ['view', 'edit', 'export', 'manage'],
  },
  {
    id: 'experience',
    group: 'AI 资产管理',
    name: '经验管理',
    path: '/assets/experience',
    desc: '维护 Experience 资产、标签和版本',
    actions: ['view', 'create', 'edit', 'export'],
  },
  {
    id: 'skill',
    group: 'AI 资产管理',
    name: '技能管理',
    path: '/assets/skill',
    desc: '维护 Skill、版本对比和上传发布',
    actions: ['view', 'create', 'edit', 'export'],
  },
  {
    id: 'event-tags',
    group: 'AI 资产管理',
    name: '事件标签管理',
    path: '/assets/event-tags',
    desc: '管理资产治理事件标签、分类口径和适用范围',
    actions: ['view', 'create', 'edit', 'export', 'manage'],
  },
  {
    id: 'dynamic-chain',
    group: 'AI 资产管理',
    name: '动态业务链管理',
    path: '/assets/dynamic-chain',
    desc: '管理动态业务链编排、审批、生效范围和版本变更',
    actions: ['view', 'create', 'edit', 'approve', 'export', 'manage'],
  },
  {
    id: 'review',
    group: '审核治理',
    name: '待审中心',
    path: '/review',
    desc: '处理 Experience / Skill / 动态业务链审核工单',
    actions: ['view', 'approve', 'export', 'manage'],
  },
  {
    id: 'value',
    group: '价值评估',
    name: '业务结果与资产价值',
    path: '/value/assets',
    desc: '导入业务结果，查看资产价值归因',
    actions: ['view', 'create', 'edit', 'export'],
  },
  {
    id: 'system',
    group: '系统',
    name: '用户权限管理',
    path: '/system',
    desc: '管理用户、角色、页面权限和审计日志',
    actions: ['view', 'create', 'edit', 'export', 'manage'],
  },
];

function createInitialPermissions(): RolePermissions {
  const result = {} as RolePermissions;
  ROLES.forEach((role) => {
    result[role.key] = {};
    MODULES.forEach((module) => {
      result[role.key][module.id] = {} as Record<PermissionKey, boolean>;
      module.actions.forEach((action) => {
        const allowed =
          role.key === 'admin' ||
          (role.key === 'operator' &&
            ['productivity-tracking', 'ops-alert', 'value'].includes(module.id) &&
            ['view', 'edit', 'export'].includes(action)) ||
          (role.key === 'expert' &&
            ['trace', 'experience', 'skill', 'event-tags', 'dynamic-chain', 'review'].includes(module.id) &&
            ['view', 'create', 'edit', 'approve', 'export'].includes(action)) ||
          (role.key === 'user' &&
            ['trace', 'experience', 'skill', 'value'].includes(module.id) &&
            ['view', 'create'].includes(action));
        result[role.key][module.id][action] = allowed;
      });
    });
  });
  return result;
}

const roleLabel = (key: RoleKey) => ROLES.find((role) => role.key === key)?.name ?? key;

function roleToneClass(tone: RoleRow['tone']) {
  const map = {
    primary: 'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))]',
    success: 'border-[hsl(var(--app-success-soft-border))] bg-[hsl(var(--app-success-soft-bg))] text-[hsl(var(--app-success-soft-text))]',
    warning: 'border-[hsl(var(--app-warning-soft-border))] bg-[hsl(var(--app-warning-soft-bg))] text-[hsl(var(--app-warning))]',
    neutral: 'border-[hsl(var(--app-neutral-soft-border))] bg-[hsl(var(--app-neutral-soft-bg))] text-muted-app',
  };
  return map[tone];
}

function statusBadge(status: UserRow['status']) {
  const map = {
    active: {
      label: '启用',
      cls: 'border-[hsl(var(--app-success-soft-border))] bg-[hsl(var(--app-success-soft-bg))] text-[hsl(var(--app-success-soft-text))]',
    },
    pending: {
      label: '待确认',
      cls: 'border-[hsl(var(--app-warning-soft-border))] bg-[hsl(var(--app-warning-soft-bg))] text-[hsl(var(--app-warning))]',
    },
    disabled: {
      label: '停用',
      cls: 'border-[hsl(var(--app-danger-soft-border))] bg-[hsl(var(--app-danger-soft-bg))] text-[hsl(var(--app-danger-soft-text))]',
    },
  };
  return map[status];
}

function TabButton({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'relative h-10 px-4 text-[13px] transition-colors',
        active ? 'font-medium text-app' : 'text-muted-app hover:text-app',
      )}
    >
      {label}
      {typeof count === 'number' && (
        <span className="ml-1.5 font-mono-oc text-[11px] text-subtle-app">
          ({count})
        </span>
      )}
      {active && (
        <span
          className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full"
          style={{ background: 'hsl(var(--app-nav-indicator))' }}
        />
      )}
    </button>
  );
}

function MetricCell({
  icon,
  label,
  value,
  sublabel,
  warn,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sublabel?: string;
  warn?: boolean;
}) {
  return (
    <div className="border-r border-app px-4 py-3 last:border-r-0">
      <div className="flex items-center gap-1.5 text-[11px] text-subtle-app">
        <span
          className={cn(
            'flex h-5 w-5 items-center justify-center rounded border',
            warn
              ? 'border-[hsl(var(--app-warning-soft-border))] bg-[hsl(var(--app-warning-soft-bg))] text-[hsl(var(--app-warning))]'
              : 'border-[hsl(var(--app-neutral-soft-border))] bg-[hsl(var(--app-neutral-soft-bg))] text-muted-app',
          )}
        >
          {icon}
        </span>
        {label}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-[22px] font-semibold leading-none text-app">{value}</span>
        {sublabel && <span className="text-[11px] text-subtle-app">{sublabel}</span>}
      </div>
    </div>
  );
}

export default function UserPermissionManagement() {
  const [tab, setTab] = useState<TabKey>('users');
  const [users, setUsers] = useState<UserRow[]>(USERS);
  const [activeRole, setActiveRole] = useState<RoleKey>('operator');
  const [permissions, setPermissions] = useState<RolePermissions>(() => createInitialPermissions());
  const [search, setSearch] = useState('');
  const [auditLogs, setAuditLogs] = useState<string[]>([
    '17:20 李婉清 开启 运维管理员 / 运维告警 / 页面可用',
    '16:42 周磊 调整 Trace 所有人变更权限',
    '15:31 李婉清 将王旻账号停用',
    '14:08 平台系统 自动同步 4 个系统角色成员数',
  ]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((user) =>
      [user.id, user.name, user.department, roleLabel(user.role)]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [search, users]);

  const roleCounts = useMemo(() => {
    return users.reduce(
      (acc, user) => {
        acc[user.role] += 1;
        return acc;
      },
      { admin: 0, operator: 0, expert: 0, user: 0 } as Record<RoleKey, number>,
    );
  }, [users]);

  const activeRolePermissions = permissions[activeRole];
  const allowedActionCount = useMemo(() => {
    return MODULES.reduce((sum, module) => {
      return (
        sum +
        module.actions.filter((action) => activeRolePermissions[module.id][action]).length
      );
    }, 0);
  }, [activeRolePermissions]);

  const totalActionCount = MODULES.reduce((sum, module) => sum + module.actions.length, 0);
  const usablePageCount = MODULES.filter((module) => activeRolePermissions[module.id].view).length;

  const pushAudit = (message: string) => {
    setAuditLogs((prev) => [`刚刚 ${message}`, ...prev].slice(0, 8));
  };

  const updateUserRole = (userId: string, nextRole: RoleKey) => {
    const target = users.find((user) => user.id === userId);
    if (!target || target.role === nextRole) return;
    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId ? { ...user, role: nextRole } : user,
      ),
    );
    pushAudit(
      `将 ${target.name} 从 ${roleLabel(target.role)} 调整为 ${roleLabel(nextRole)}`,
    );
  };

  const togglePermission = (module: PermissionModule, action: PermissionKey, role: RoleKey) => {
    const nextValue = !permissions[role][module.id][action];
    setPermissions((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [module.id]: {
          ...prev[role][module.id],
          [action]: nextValue,
        },
      },
    }));
    pushAudit(
      `${roleLabel(role)} ${nextValue ? '开启' : '关闭'} ${module.name} / ${ACTION_LABEL[action]}`,
    );
  };

  return (
    <div className="flex h-full flex-col bg-app">
      <header className="border-b border-app bg-panel px-6 pb-0 pt-5">
        <div className="mb-2 flex items-center gap-1 text-[12px] text-subtle-app">
          <span>系统</span>
          <span>/</span>
          <span className="text-muted-app">用户权限管理</span>
        </div>
        <div className="flex items-end justify-between gap-4 pb-4">
          <div>
            <h1 className="text-[20px] font-semibold leading-tight text-app">
              用户权限管理
            </h1>
            <p className="mt-1 text-[12px] text-muted-app">
              用户绑定角色，角色绑定页面和按钮权限；关键调整均进入审计记录。
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex h-8 items-center gap-1.5 rounded border border-app bg-panel px-3 text-[12px] text-muted-app transition-colors hover:border-app-strong hover:text-app">
              <Download className="h-3.5 w-3.5" />
              导出配置
            </button>
            <button className="flex h-8 items-center gap-1.5 rounded border border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] px-3 text-[12px] font-medium text-[hsl(var(--app-primary-soft-text))] transition-colors hover:bg-panel-hover">
              <Plus className="h-3.5 w-3.5" />
              新增用户
            </button>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-4 overflow-hidden rounded border border-app bg-panel-alt">
          <MetricCell icon={<Users className="h-3.5 w-3.5" />} label="用户总数" value={users.length.toString()} sublabel="单角色绑定" />
          <MetricCell icon={<ShieldCheck className="h-3.5 w-3.5" />} label="系统角色" value={ROLES.length.toString()} sublabel="固定四类" />
          <MetricCell icon={<KeyRound className="h-3.5 w-3.5" />} label="当前角色授权" value={`${allowedActionCount}/${totalActionCount}`} sublabel={roleLabel(activeRole)} />
          <MetricCell icon={<LayoutGrid className="h-3.5 w-3.5" />} label="页面可用" value={`${usablePageCount}/${MODULES.length}`} sublabel={roleLabel(activeRole)} warn />
        </div>

        <div className="flex items-center gap-0">
          <TabButton active={tab === 'users'} label="用户角色分配" count={users.length} onClick={() => setTab('users')} />
          <TabButton active={tab === 'roles'} label="角色" count={ROLES.length} onClick={() => setTab('roles')} />
          <TabButton active={tab === 'permissions'} label="角色权限配置" count={MODULES.length} onClick={() => setTab('permissions')} />
          <TabButton active={tab === 'audit'} label="审计日志" count={auditLogs.length} onClick={() => setTab('audit')} />
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-auto p-6">
        {tab === 'users' && (
          <section className="rounded border border-app bg-panel">
            <div className="flex items-center justify-between border-b border-app px-4 py-3">
              <div className="relative w-[320px]">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle-app" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="搜索用户 / 部门 / 角色"
                  className="h-8 w-full rounded border border-app bg-panel-alt pl-8 pr-8 text-[12px] text-app outline-none transition-colors placeholder:text-subtle-app focus:border-app-strong"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-subtle-app hover:text-app"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <button className="flex h-8 items-center gap-1.5 rounded border border-app bg-panel px-2.5 text-[12px] text-muted-app hover:text-app">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                筛选
                <ChevronDown className="h-3 w-3" />
              </button>
            </div>
            <UserTable users={filteredUsers} onRoleChange={updateUserRole} />
          </section>
        )}

        {tab === 'roles' && (
          <section className="grid grid-cols-5 gap-3">
            {ROLES.map((role) => (
              <button
                key={role.key}
                onClick={() => {
                  setActiveRole(role.key);
                  setTab('permissions');
                }}
                className={cn(
                  'rounded border bg-panel p-4 text-left transition-colors hover:bg-panel-hover',
                  activeRole === role.key ? 'border-app-strong' : 'border-app',
                )}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span
                    className={cn(
                      'inline-flex h-6 items-center rounded border px-2 text-[11px] font-medium',
                      roleToneClass(role.tone),
                    )}
                  >
                    {role.name}
                  </span>
                  <UserCog className="h-4 w-4 text-subtle-app" />
                </div>
                <p className="min-h-[54px] text-[12px] leading-relaxed text-muted-app">
                  {role.desc}
                </p>
                <div className="mt-4 flex items-center justify-between text-[11px] text-subtle-app">
                  <span>{roleCounts[role.key]} 名成员</span>
                  <span>查看权限</span>
                </div>
              </button>
            ))}
          </section>
        )}

        {tab === 'permissions' && (
          <RolePermissionConfig
            activeRole={activeRole}
            onActiveRoleChange={setActiveRole}
            permissions={permissions}
            onTogglePermission={togglePermission}
          />
        )}

        {tab === 'audit' && <AuditPanel logs={auditLogs} />}
      </main>
    </div>
  );
}

function UserTable({
  users,
  onRoleChange,
}: {
  users: UserRow[];
  onRoleChange: (userId: string, role: RoleKey) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr className="border-b border-app bg-panel-alt text-left text-subtle-app">
            <th className="px-4 py-2.5 font-medium">用户</th>
            <th className="px-4 py-2.5 font-medium">部门</th>
            <th className="px-4 py-2.5 font-medium">角色</th>
            <th className="px-4 py-2.5 font-medium">状态</th>
            <th className="px-4 py-2.5 font-medium">最近访问</th>
            <th className="px-4 py-2.5 text-right font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const status = statusBadge(user.status);
            return (
              <tr key={user.id} className="border-b border-app last:border-b-0 hover:bg-panel-hover">
                <td className="px-4 py-3">
                  <div className="font-medium text-app">{user.name}</div>
                  <div className="mt-0.5 font-mono-oc text-[11px] text-subtle-app">{user.id}</div>
                </td>
                <td className="px-4 py-3 text-muted-app">{user.department}</td>
                <td className="px-4 py-3">
                  <select
                    value={user.role}
                    onChange={(event) => onRoleChange(user.id, event.target.value as RoleKey)}
                    className="h-7 rounded border border-app bg-panel-alt px-2 text-[11px] text-app outline-none transition-colors hover:border-app-strong focus:border-app-strong"
                  >
                    {ROLES.map((role) => (
                      <option key={role.key} value={role.key}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <span className={cn('inline-flex h-5 items-center rounded border px-1.5 text-[11px] font-medium', status.cls)}>
                    {status.label}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-app">{user.lastSeen}</td>
                <td className="px-4 py-3 text-right">
                  <button className="inline-flex h-7 items-center gap-1.5 rounded border border-app px-2 text-[11px] text-muted-app hover:text-app">
                    <FilePenLine className="h-3.5 w-3.5" />
                    配置
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function RolePermissionConfig({
  activeRole,
  onActiveRoleChange,
  permissions,
  onTogglePermission,
}: {
  activeRole: RoleKey;
  onActiveRoleChange: (role: RoleKey) => void;
  permissions: RolePermissions;
  onTogglePermission: (module: PermissionModule, action: PermissionKey, role: RoleKey) => void;
}) {
  const activeRoleTone = ROLES.find((role) => role.key === activeRole)?.tone ?? 'neutral';

  return (
    <section className="space-y-4">
      <div className="rounded border border-app bg-panel px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-[14px] font-semibold text-app">角色权限配置</div>
            <div className="mt-1 text-[11px] text-muted-app">
              选择角色后，直接配置这个角色可用的页面，以及进入页面后可使用的主要按钮。
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {ROLES.map((role) => (
              <button
                key={role.key}
                onClick={() => onActiveRoleChange(role.key)}
                className={cn(
                  'h-8 rounded border px-3 text-[12px] font-medium transition-colors',
                  activeRole === role.key
                    ? roleToneClass(role.tone)
                    : 'border-app bg-panel-alt text-muted-app hover:text-app',
                )}
              >
                {role.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded border border-app bg-panel">
        <div className="flex items-center justify-between border-b border-app px-4 py-3">
          <div>
            <div className="text-[13px] font-semibold text-app">
              {roleLabel(activeRole)} 页面权限配置
            </div>
            <div className="mt-1 text-[11px] text-muted-app">
              页面可用关闭后，该页面下的按钮权限自动不生效。
            </div>
          </div>
          <span className={cn('rounded border px-2 py-1 text-[11px] font-medium', roleToneClass(activeRoleTone))}>
            当前角色：{roleLabel(activeRole)}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4">
          {MODULES.map((module) => {
            const canView = permissions[activeRole][module.id].view;
            const actions = module.actions.filter((action) => action !== 'view');
            const inactiveReason = canView ? '' : '页面不可用，按钮权限暂不生效';

            return (
              <div
                key={module.id}
                className={cn(
                  'rounded border border-app bg-panel-alt p-4',
                  !canView && 'opacity-75',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-app">{module.name}</span>
                      <span
                        className={cn(
                          'inline-flex h-5 items-center rounded border px-1.5 text-[11px] font-medium',
                          canView
                            ? 'border-[hsl(var(--app-success-soft-border))] bg-[hsl(var(--app-success-soft-bg))] text-[hsl(var(--app-success-soft-text))]'
                            : 'border-[hsl(var(--app-neutral-soft-border))] bg-[hsl(var(--app-neutral-soft-bg))] text-muted-app',
                        )}
                      >
                        {canView ? '可用' : '不可用'}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-[11px] text-subtle-app">
                      {module.group} · {module.path}
                    </div>
                    <p className="mt-2 text-[12px] leading-relaxed text-muted-app">
                      {module.desc}
                    </p>
                  </div>
                  <label className="flex shrink-0 flex-col items-end gap-1 text-right">
                    <span className="text-[11px] text-subtle-app">页面可用</span>
                    <Switch
                      checked={canView}
                      onCheckedChange={() => onTogglePermission(module, 'view', activeRole)}
                      aria-label={`${roleLabel(activeRole)}${module.name}页面可用`}
                      className="data-[state=checked]:bg-[hsl(var(--app-primary))]"
                    />
                  </label>
                </div>

                {inactiveReason && (
                  <div className="mt-3 rounded border border-app bg-panel px-2 py-1.5 text-[11px] text-subtle-app">
                    {inactiveReason}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-app pt-3">
                  {actions.length > 0 ? (
                    actions.map((action) => {
                      const checked = permissions[activeRole][module.id][action];
                      return (
                        <button
                          key={action}
                          onClick={() => onTogglePermission(module, action, activeRole)}
                          disabled={!canView}
                          className={cn(
                            'h-7 rounded border px-2 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45',
                            checked
                              ? 'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))]'
                              : 'border-app bg-panel text-subtle-app hover:text-app',
                          )}
                        >
                          {ACTION_LABEL[action]}
                        </button>
                      );
                    })
                  ) : (
                    <span className="text-[11px] text-subtle-app">仅配置页面可用</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function AuditPanel({ logs }: { logs: string[] }) {
  return (
    <section className="rounded border border-app bg-panel">
      <div className="flex items-center gap-2 border-b border-app px-4 py-3">
        <History className="h-4 w-4 text-muted-app" />
        <div>
          <div className="text-[14px] font-semibold text-app">权限审计</div>
          <div className="mt-0.5 text-[11px] text-muted-app">
            记录用户角色、页面可用范围和按钮权限等关键治理操作。
          </div>
        </div>
      </div>
      <div className="divide-y divide-app">
        {logs.map((log, index) => (
          <div key={`${log}-${index}`} className="flex items-center gap-3 px-4 py-3">
            <span
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded border',
                index === 0
                  ? 'border-[hsl(var(--app-primary-soft-border))] bg-[hsl(var(--app-primary-soft-bg))] text-[hsl(var(--app-primary-soft-text))]'
                  : 'border-[hsl(var(--app-neutral-soft-border))] bg-[hsl(var(--app-neutral-soft-bg))] text-muted-app',
              )}
            >
              <Activity className="h-3.5 w-3.5" />
            </span>
            <span className="text-[12px] text-muted-app">{log}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
