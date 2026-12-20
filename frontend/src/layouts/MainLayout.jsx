import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import BottomNav from "../components/BottomNav";

export default function MainLayout() {
  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans">
      <Sidebar />
      <div className="flex-1 overflow-y-auto pb-20 md:pb-0">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}
