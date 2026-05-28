import { Navigate } from 'react-router-dom';

// 默认进入页：AI 资产管理 / Experience
// （admin 默认进入待审中心的逻辑可在接入真实身份系统后，
//   改为根据当前身份路由到 /review）
const Index = () => {
  return <Navigate to="/assets/experience" replace />;
};

export default Index;