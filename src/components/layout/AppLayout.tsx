import { Outlet } from 'react-router-dom';
import { TopBar } from './TopBar';
import { SideNav } from './SideNav';

export function AppLayout() {
  return (
    <div className="h-screen flex flex-col bg-app text-app">
      <TopBar />
      <div className="flex flex-1 min-h-0">
        <SideNav />
        <main className="flex-1 min-w-0 overflow-auto bg-app">
          <Outlet />
        </main>
      </div>
    </div>
  );
}