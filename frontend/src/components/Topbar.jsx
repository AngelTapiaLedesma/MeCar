import { Bell, CalendarDays, Settings } from "lucide-react";
import { NavLink } from "react-router-dom";

export default function Topbar({ title }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
      <div className="flex items-center gap-2.5">
        <span className="flex md:hidden h-8 w-8 items-center justify-center rounded-lg bg-orange-500 font-bold text-white text-xs shadow-sm">
          mC
        </span>
        <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Atajos móviles a Agenda y Configuración */}
        <div className="flex items-center gap-1 md:hidden">
          <NavLink
            to="/agenda"
            title="Agenda"
            className={({ isActive }) =>
              [
                "rounded-full p-2 text-slate-500 hover:bg-slate-100",
                isActive ? "bg-orange-50 text-orange-600" : "",
              ].join(" ")
            }
          >
            <CalendarDays className="h-5 w-5" />
          </NavLink>
          <NavLink
            to="/settings"
            title="Configuración"
            className={({ isActive }) =>
              [
                "rounded-full p-2 text-slate-500 hover:bg-slate-100",
                isActive ? "bg-orange-50 text-orange-600" : "",
              ].join(" ")
            }
          >
            <Settings className="h-5 w-5" />
          </NavLink>
        </div>

        <span className="hidden sm:inline text-sm text-slate-500">Tue, Aug 19 2026</span>
        <button
          type="button"
          aria-label="Notificaciones"
          className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-orange-500" />
        </button>
      </div>
    </header>
  );
}
