import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Index from './pages/Index';
import AuthCallback from './pages/AuthCallback';
import AuthError from './pages/AuthError';
import { AppLayout } from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import ExperienceList from './pages/experience/ExperienceList';
import SkillList from './pages/skill/SkillList';
import SkillVersions from './pages/skill/SkillVersions';
import SkillVersionCompare from './pages/skill/SkillVersionCompare';

import ReviewList from './pages/review/ReviewList';
import ReviewDetail from './pages/review/ReviewDetail';
import TraceList from './pages/trace/TraceList';
import TraceDetail from './pages/trace/TraceDetail';
import AssetsOverview from './pages/dashboard/AssetsOverview';
import AssetsStatus from './pages/dashboard/AssetsStatus';
import AssetsDomain from './pages/dashboard/AssetsDomain';
import UsageRanking from './pages/dashboard/UsageRanking';
import UsageHeatmap from './pages/dashboard/UsageHeatmap';
import TraceStats from './pages/dashboard/TraceStats';
import ExtractionQueue from './pages/dashboard/ExtractionQueue';
import ValueContribution from './pages/dashboard/ValueContribution';
import OutcomeList from './pages/value/OutcomeList';
import AssetValueList from './pages/value/AssetValueList';
import AssetValueDetail from './pages/value/AssetValueDetail';
import ProductivityOverview from './pages/productivity/ProductivityOverview';
import ProductivityTracking from './pages/productivity/ProductivityTracking';
import NLQueryDetail from './pages/productivity/NLQueryDetail';
import OperationDashboard from './pages/productivity/OperationDashboard';
import InstanceRankList from './pages/productivity/InstanceRankList';
import DomainMap from './pages/productivity/DomainMap';
import OpsAlert from './pages/ops/OpsAlert';
import UserPermissionManagement from './pages/system/UserPermissionManagement';
import EventTagManagement from './pages/event-tags/EventTagManagement';
import Placeholder from './pages/Placeholder';
import { ThemeProvider } from './lib/theme';
// MODULE_IMPORTS_START
// MODULE_IMPORTS_END

const queryClient = new QueryClient();

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/trace/T-230418" replace />} />
    <Route path="/auth/callback" element={<AuthCallback />} />
    <Route path="/auth/error" element={<AuthError />} />

    <Route element={<AppLayout />}>
      <Route path="/dashboard" element={<Dashboard />} />

      {/* 生产力跟盯模块 */}
      <Route path="/productivity" element={<ProductivityOverview />} />
      <Route path="/productivity/nl-query" element={<NLQueryDetail />} />
      <Route path="/productivity/:sceneId" element={<ProductivityOverview />} />
      <Route path="/productivity-tracking" element={<ProductivityTracking />} />
      <Route path="/ops-alert" element={<OpsAlert />} />

      {/* 平台运营看板 */}
      <Route path="/operation" element={<OperationDashboard />} />
      <Route path="/operation/instance-rank" element={<InstanceRankList />} />
      <Route path="/operation/domain-map" element={<DomainMap />} />

      <Route path="/assets/experience" element={<ExperienceList />} />

      {/* Skill 子域 */}
      <Route path="/assets/skill" element={<SkillList />} />
      <Route path="/assets/event-tags" element={<EventTagManagement />} />
      <Route
        path="/assets/dynamic-chain"
        element={
          <Placeholder
            title="动态业务链管理"
            description="管理动态业务链的编排结构、审批状态、版本变更和生效范围。"
            crumb={['AI 资产管理', '动态业务链管理']}
          />
        }
      />

      <Route
        path="/assets/skill/:id/versions"
        element={<SkillVersions />}
      />
      <Route
        path="/assets/skill/:id/versions/compare"
        element={<SkillVersionCompare />}
      />

      <Route path="/trace" element={<TraceList />} />
      <Route path="/trace/:traceId" element={<TraceDetail />} />

      {/* 待审中心 */}
      <Route path="/review" element={<ReviewList />} />
      <Route path="/review/:ticketId" element={<ReviewDetail />} />

      {/* 看板模块 — 一期 8 个看板，按 4 组聚合 */}
      {/* A. 资产规模类 */}
      <Route path="/analytics/overview" element={<AssetsOverview />} />
      <Route path="/analytics/status" element={<AssetsStatus />} />
      <Route path="/analytics/domain" element={<AssetsDomain />} />
      {/* B. 资产使用类 */}
      <Route path="/analytics/usage-ranking" element={<UsageRanking />} />
      <Route path="/analytics/usage-heatmap" element={<UsageHeatmap />} />
      <Route path="/analytics/trace-stats" element={<TraceStats />} />
      {/* C. 运营效率类 */}
      <Route path="/analytics/extraction-queue" element={<ExtractionQueue />} />
      {/* D. 价值贡献类 */}
      <Route path="/analytics/value-contribution" element={<ValueContribution />} />

      {/* 价值评估模块 */}
      <Route path="/value/outcomes" element={<OutcomeList />} />
      <Route path="/value/assets" element={<AssetValueList />} />
      <Route path="/value/assets/:id" element={<AssetValueDetail />} />

      <Route
        path="/system"
        element={<UserPermissionManagement />}
      />
    </Route>
    {/* MODULE_ROUTES_START */}
    {/* MODULE_ROUTES_END */}
  </Routes>
);

const App = () => (
  <ThemeProvider>
    <QueryClientProvider client={queryClient}>
      {/* MODULE_PROVIDERS_START */}
      {/* MODULE_PROVIDERS_END */}
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
      {/* MODULE_PROVIDERS_CLOSE */}
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
export { AppRoutes };
