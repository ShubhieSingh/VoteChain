import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

function AppLayout() {
  return (
    <div className="dashboard-shell">
      <Sidebar />
      <main className="content-shell">
        <Navbar />
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
