# Round 2 — 平台骨架铺底

## 目标
按 v1.1 骨架完成 Skill 子域、工作台与待审中心的结构搭建。只做结构 + 空壳，复用 Experience 列表页的视觉规范与双主题。

## 设计决策
- Skill 与 Experience 的状态体系统一：业务态（候选 / 生效中 / 已失效）+ 验证态（未验证 / 验证中 / 已验证 / 失败）
- Skill 结构字段采用"中结构"：名称 / 描述 / 入参 / 出参 / 步骤 / 示例 / 触发条件 / 前置依赖 / 失败兜底
- 本轮不做高保真视觉：工作台、待审中心只做空壳骨架
- 审核对比页主流程"通过 / 驳回"；"退回修改"标记 [待确认]

## Development Tasks

### T1. Skill 子域骨架
- [x] 新增 mock：src/mocks/skills.ts（SkillRow + SkillDetail + buildSkillDetail）
- [x] 状态通用徽标：复用 LifecycleBadge / ValidationBadge（已支持）
- [x] Skill 列表页：src/pages/skill/SkillList.tsx（含 KPI / Tab / 筛选 / 表格 / 批量）
- [x] Skill 详情抽屉：src/pages/skill/SkillDetailDrawer.tsx（概览 / 定义 / 来源与关联 / 版本 / 审计）
- [x] 版本历史页（独立）：src/pages/skill/SkillVersions.tsx
- [x] 版本对比页（独立）：src/pages/skill/SkillVersionCompare.tsx
- [x] 上传 Skill 页（独立）：src/pages/skill/SkillUpload.tsx
- [x] 路由接入：/assets/skill、/assets/skill/:id/versions、/assets/skill/:id/versions/compare、/assets/skill/upload

### T2. 工作台空壳页
- [x] 改造 src/pages/Dashboard.tsx：欢迎条 / 我的待办 / 关键指标 / 最近活动 / 快捷入口

### T3. 待审中心空壳页
- [x] src/mocks/reviews.ts（ReviewTicket + buildReviewTicketDetail）
- [x] src/pages/review/ReviewList.tsx（Tab / 筛选 / 表格 / 批量）
- [x] src/pages/review/ReviewDetail.tsx（工单摘要 / 字段 diff / 影响范围 / 底部通过/驳回 + [待确认] 退回修改）
- [x] 路由接入：/review、/review/:ticketId

### Lint
- [x] pnpm run lint

### T4. AgentTrace 列表页（Round 3）
- [x] 新增 mock：src/mocks/traces.ts（TraceRow + 状态/类型 + 构造器）
- [x] 列表页：src/pages/trace/TraceList.tsx（面包屑/标题/导出 · KPI 4 卡 · 筛选 · 表格 · 分页）
- [x] 路由接入 /trace（替换 Placeholder）
- [x] 列表交互：行点击进入详情（占位）、产出数跳 Experience 列表、admin 重试提取入口
- [x] pnpm run lint

### T5. AgentTrace 详情页（Round 4）
- [x] 扩展 mock：src/mocks/traces.ts 增加 TraceDetail（事件流/LLM/工具/产出 Experience/审计）及 buildTraceDetail
- [x] 详情页：src/pages/trace/TraceDetail.tsx（顶部摘要 / 基础信息 / 事件时间线 / LLM 与工具调用 / 提取结果 / 管理动作）
- [x] 路由接入：/trace/:traceId（替换 Placeholder 详情）
- [x] 交互：时间线节点点击联动右侧详情面板、产出 Experience 可跳 Experience 详情、admin 才能看到「重试提取」「导出 Trace」
- [x] pnpm run lint

### T6. Skill 详情抽屉·治理能力补强（Round 5）
- [x] 抽屉头右上：新增主按钮「提交修订」+ 次按钮「更多操作」（审计记录 / 标记失效 / 发起恢复修订）
- [x] 概览 Tab：新增「版本快览」卡（当前版本 · 与上一版差异徽标 · 「对比上一版」「完整版本历史」）
- [x] 版本 Tab：在当前版本卡后新增「上一版本摘要」+「对比上一版」
- [x] 新增修订草稿面板（RevisionDraftPanel）：基于哪个版本 / 字段 diff 预览（原值 vs 新值）/ 修订理由必填 / 提交 & 取消
- [x] 底部保持不变：审计记录 / 标记失效 / 发起恢复修订 / 提交修订
- [x] pnpm run lint

### T7. 看板模块框架 + 资产总览骨架（Round 6）
- [x] mock / 共享骨架 / 资产总览 / 二级导航（见 Round 7 已被重写）

### T8. 看板模块 — 一期 8 个看板骨架（Round 7）
本轮遵循"只做骨架、不做大屏、不做炫技视觉"，严格按 4 组 / 8 看板落地。

设计决策：
- 8 个看板一律独立子页，顶部统一 `DashboardPageLayout`（页面头 / 数据新鲜度 / 全局筛选条）
- 全局筛选统一为：时间窗 · 对象类型 · 领域（多选）· 场景（多选）；子页可再加局部切换（如 Skill/Experience Tab、发起人 Top N）
- 状态色沿用平台既有：active=success / candidate=warning / retired=subtle / verified=success / reviewing=primary / unverified=warning / rejected=danger
- 领域分布遵循"多标签可重复计入"规则，并在 UI 明确提示
- 价值贡献一期仅展示结果，计算方法留到后续独立模块
- 删除原「使用分析」占位页

已落地文件：
- [x] 重写 mock：src/mocks/dashboard.ts（ScaleOverview / StatusDistribution / DomainDistribution / UsageRanking × 2 / UsageHeatmap × 2 / TraceStats / ExtractionQueue / ValueContribution）
- [x] 新增共享空态原语：src/pages/dashboard/components/EmptyState.tsx（DashboardEmptyState / DashboardFrameworkNote）
- [x] #1 资产规模总览：src/pages/dashboard/AssetsOverview.tsx（3 KPI + 30 天 3 线折线 + 3 下钻入口）
- [x] #2 状态分布：src/pages/dashboard/AssetsStatus.tsx（Skill×2 + Experience×2 共 4 饼图，下钻预筛列表）
- [x] #3 领域分布：src/pages/dashboard/AssetsDomain.tsx（饼图 + 明细表 + 多标签提示）
- [x] #4 复用排行：src/pages/dashboard/UsageRanking.tsx（Skill/Experience 双 Tab + 表格 + 环比）
- [x] #5 调用热力图：src/pages/dashboard/UsageHeatmap.tsx（Top 8 × 7 桶二维热力 + 对象切换）
- [x] #6 Trace 统计：src/pages/dashboard/TraceStats.tsx（4 KPI + 数量趋势 + 场景饼图 + 发起人 Top 5）
- [x] #7 经验提取队列：src/pages/dashboard/ExtractionQueue.tsx（4 KPI + 队列饼图 + 失败列表 + admin 重试入口）
- [x] #8 价值贡献排行：src/pages/dashboard/ValueContribution.tsx（表格 + scope/方法切换 + 方法口径说明）
- [x] 删除 src/pages/dashboard/UsageAnalytics.tsx
- [x] 路由接入：/analytics/overview · /status · /domain · /usage-ranking · /usage-heatmap · /trace-stats · /extraction-queue · /value-contribution
- [x] SideNav：「看板」二级菜单改为 8 项（按 A/B/C/D 分组顺序）
- [x] pnpm run lint

### T9. 价值评估模块（Round 8）
新增独立顶级模块「价值评估」，位于「系统管理」之上。两大功能：业务结果导入 · 资产价值展示。

设计决策：
- 独立二级菜单：业务结果（导入 + 列表） / 资产价值（列表 + 详情）
- 业务结果导入采用「两步式抽屉」：Step 1 上传 + 元信息；Step 2 字段映射（前 10 行预览 + 系统字段映射）
- 业务结果列表支持分页 / 筛选 scope & outcome_type
- 资产价值展示分两级：列表（排行 + KPI）→ 详情页（4 method tab + 趋势 + 对比）
- 价值卡片作为资产详情抽屉的增量能力，一期以独立 `AssetValueCard` 组件暴露（避免侵入 Experience/Skill 详情抽屉大面积改版，下一轮再嵌入）

已落地文件：
- [x] mock：src/mocks/value.ts（BusinessOutcome / AssetValueRow / AssetValueDetail / method trend / 排名）
- [x] 页面：src/pages/value/OutcomeList.tsx（列表 + 打开导入抽屉）
- [x] 组件：src/pages/value/components/OutcomeImportDrawer.tsx（两步式：上传 → 字段映射）
- [x] 页面：src/pages/value/AssetValueList.tsx（价值排行列表 + KPI）
- [x] 页面：src/pages/value/AssetValueDetail.tsx（多 method tab + 趋势 + 时间点对比）
- [x] 组件：src/pages/value/components/AssetValueCard.tsx（资产详情抽屉用的价值摘要卡片）
- [x] 路由接入：/value/outcomes · /value/assets · /value/assets/:id
- [x] SideNav：新增顶级「价值评估」菜单（在「系统管理」之上）
- [x] pnpm run lint