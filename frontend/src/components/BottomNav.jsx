import { useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  Users,
  Car,
  History,
  Plus,
  X,
  FileText,
  CalendarDays,
  UserPlus,
} from "lucide-react";

export default function BottomNav() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  function handleAction(path) {
    setSheetOpen(false);
    navigate(path);
  }

  const navLinks = [
    { label: "Inicio", to: "/", icon: Home, end: true },
    { label: "Clientes", to: "/clients", icon: Users },
    // El botón central "+" se renderiza entre Clientes y Vehículos
    { label: "Vehículos", to: "/vehicles", icon: Car },
    { label: "Historial", to: "/history", icon: History },
  ];

  return (
    <>
      {/* Action Sheet emergente al presionar el botón "+" */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/60 backdrop-blur-sm md:hidden animate-fadeIn"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl border-t border-slate-200 bg-white p-6 shadow-2xl transition-transform"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-300" />

            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Crear nuevo registro</h3>
                <p className="text-xs text-slate-400">Selecciona la acción que deseas realizar</p>
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 pb-4">
              <button
                type="button"
                onClick={() => handleAction("/history?create=true")}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-orange-100 bg-orange-50/60 p-4 text-center text-slate-800 transition-colors active:bg-orange-100"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white shadow-sm">
                  <FileText className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold">Nuevo Ticket</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction("/vehicles?create=true")}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center text-slate-800 transition-colors active:bg-slate-100"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-white shadow-sm">
                  <Car className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold">Registrar Auto</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction("/clients?create=true")}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center text-slate-800 transition-colors active:bg-slate-100"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-white shadow-sm">
                  <UserPlus className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold">Agregar Cliente</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction("/agenda?create=true")}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center text-slate-800 transition-colors active:bg-slate-100"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-white shadow-sm">
                  <CalendarDays className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold">Agendar Cita</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Barra de navegación inferior fija para mobile */}
      <nav
        aria-label="Navegación móvil"
        className="fixed bottom-0 inset-x-0 z-40 flex h-16 items-center justify-around border-t border-white/10 bg-slate-950/95 px-2 backdrop-blur-md md:hidden shadow-lg shadow-black/40"
      >
        {/* Item 1: Inicio */}
        <NavLink
          to={navLinks[0].to}
          end={navLinks[0].end}
          className={({ isActive }) =>
            [
              "flex flex-1 flex-col items-center justify-center py-1 text-[10px] font-medium transition-colors",
              isActive ? "text-orange-500" : "text-slate-400 hover:text-white",
            ].join(" ")}
        >
          <Home className="h-5 w-5 mb-0.5" strokeWidth={2.2} />
          <span>{navLinks[0].label}</span>
        </NavLink>

        {/* Item 2: Clientes */}
        <NavLink
          to={navLinks[1].to}
          className={({ isActive }) =>
            [
              "flex flex-1 flex-col items-center justify-center py-1 text-[10px] font-medium transition-colors",
              isActive ? "text-orange-500" : "text-slate-400 hover:text-white",
            ].join(" ")}
        >
          <Users className="h-5 w-5 mb-0.5" strokeWidth={2.2} />
          <span>{navLinks[1].label}</span>
        </NavLink>

        {/* Botón Central Estilo Red Social (+) */}
        <div className="flex flex-1 items-center justify-center">
          <button
            type="button"
            onClick={() => setSheetOpen((prev) => !prev)}
            aria-label="Crear nuevo registro"
            className="flex -translate-y-3 h-12 w-12 items-center justify-center rounded-full bg-orange-500 text-white shadow-lg shadow-orange-500/40 ring-4 ring-slate-950 transition-all active:scale-90 active:bg-orange-600"
          >
            <Plus
              className={`h-6 w-6 transition-transform duration-200 ${
                sheetOpen ? "rotate-45" : ""
              }`}
              strokeWidth={2.5}
            />
          </button>
        </div>

        {/* Item 3: Vehículos */}
        <NavLink
          to={navLinks[2].to}
          className={({ isActive }) =>
            [
              "flex flex-1 flex-col items-center justify-center py-1 text-[10px] font-medium transition-colors",
              isActive ? "text-orange-500" : "text-slate-400 hover:text-white",
            ].join(" ")}
        >
          <Car className="h-5 w-5 mb-0.5" strokeWidth={2.2} />
          <span>{navLinks[2].label}</span>
        </NavLink>

        {/* Item 4: Historial */}
        <NavLink
          to={navLinks[3].to}
          className={({ isActive }) =>
            [
              "flex flex-1 flex-col items-center justify-center py-1 text-[10px] font-medium transition-colors",
              isActive ? "text-orange-500" : "text-slate-400 hover:text-white",
            ].join(" ")}
        >
          <History className="h-5 w-5 mb-0.5" strokeWidth={2.2} />
          <span>{navLinks[3].label}</span>
        </NavLink>
      </nav>
    </>
  );
}
