import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, MoreVertical, Pencil, Trash2, Search, Car, User, Gauge } from "lucide-react";
import Topbar from "../components/Topbar";
import RegisterVehicleModal from "../components/RegisterVehicleModal";
import EditVehicleModal from "../components/EditVehicleModal";
import VehicleDetailModal from "../components/VehicleDetailModal";
import { fetchVehicles, deleteVehicle } from "../api/vehicles";
import { onVehiclesChanged } from "../utils/events";

function RowMenu({ vehicle, onEdit, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
        setConfirming(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await deleteVehicle(vehicle.id);
      setOpen(false);
      setConfirming(false);
      onDeleted();
    } catch (err) {
      setError(err.message || "No se pudo eliminar.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div ref={ref} className="relative inline-block" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {open && !confirming && (
        <div className="absolute right-0 z-20 mt-1 w-36 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
          <button
            onClick={() => {
              setOpen(false);
              onEdit(vehicle);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-50"
          >
            <Pencil className="h-3.5 w-3.5" /> Editar
          </button>
          <button
            onClick={() => setConfirming(true)}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-500 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" /> Eliminar
          </button>
        </div>
      )}

      {open && confirming && (
        <div className="absolute right-0 z-20 mt-1 w-56 space-y-2 rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
          <p className="text-xs text-slate-600">
            ¿Eliminar {vehicle.make} {vehicle.model}? Sus tickets abiertos
            también se borrarán.
          </p>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setConfirming(false)}
              className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg bg-red-500 px-2 py-1 text-xs font-medium text-white hover:bg-red-600 disabled:opacity-60"
            >
              {deleting ? "Eliminando..." : "Eliminar"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [registerOpen, setRegisterOpen] = useState(false);
  const [editVehicle, setEditVehicle] = useState(null);
  const [detailVehicle, setDetailVehicle] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get("create") === "true") {
      setRegisterOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  function loadVehicles() {
    setLoading(true);
    setError(null);
    fetchVehicles()
      .then(setVehicles)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  // Refresco silencioso: otra pantalla cambió kilometraje o datos del
  // vehículo y no queremos parpadear la tabla completa.
  function refreshVehicles() {
    fetchVehicles()
      .then(setVehicles)
      .catch(() => {});
  }

  useEffect(() => {
    loadVehicles();
    return onVehiclesChanged(refreshVehicles);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredVehicles = vehicles.filter((v) => {
    const searchable = `${v.make} ${v.model} ${v.plate} ${v.vin || ""} ${v.clientName || ""}`.toLowerCase();
    return searchable.includes(query.toLowerCase());
  });

  return (
    <>
      <Topbar title="Vehículos" />

      <main className="space-y-6 p-4 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Vehículos</h2>
            <p className="text-sm text-slate-400">
              {vehicles.length} vehículos registrados
            </p>
          </div>
          <button
            onClick={() => setRegisterOpen(true)}
            className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 sm:py-2 text-sm font-medium text-white hover:bg-orange-600 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Registrar vehículo
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center gap-2 border-b border-slate-100 px-4 sm:px-6 py-3 sm:py-4">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar vehículos por placa, marca, modelo, VIN o propietario..."
              className="w-full text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>

          {/* Vista Tablet / Desktop (Tabla) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-slate-400">
                  <th className="px-6 py-3 font-medium">Placa</th>
                  <th className="px-6 py-3 font-medium">VIN / Serie</th>
                  <th className="px-6 py-3 font-medium">Marca / Modelo</th>
                  <th className="px-6 py-3 font-medium">Año</th>
                  <th className="px-6 py-3 font-medium">Propietario</th>
                  <th className="px-6 py-3 font-medium">Kilometraje</th>
                  <th className="px-6 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-sm text-slate-400">
                      Cargando vehículos...
                    </td>
                  </tr>
                )}
                {!loading && error && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-sm text-red-500">
                      {error} — revisa que tu backend esté corriendo.
                    </td>
                  </tr>
                )}
                {!loading && !error && filteredVehicles.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-sm text-slate-400">
                      {vehicles.length === 0
                        ? 'No hay vehículos todavía. Da clic en "Registrar vehículo".'
                        : `Ningún vehículo coincide con "${query}".`}
                    </td>
                  </tr>
                )}
                {!loading && !error && filteredVehicles.map((v) => (
                  <tr
                    key={v.id}
                    onClick={() => setDetailVehicle(v)}
                    className="cursor-pointer border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-6 py-3">
                      <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-medium text-slate-600">
                        {v.plate}
                      </span>
                    </td>
                    <td className="px-6 py-3 font-mono text-xs text-slate-500">
                      {v.vin || "—"}
                    </td>
                    <td className="px-6 py-3 font-medium text-slate-900">
                      {v.make} {v.model}
                    </td>
                    <td className="px-6 py-3 text-slate-500">{v.year}</td>
                    <td className="px-6 py-3 text-orange-500">{v.clientName}</td>
                    <td className="px-6 py-3 text-slate-500">
                      {v.mileage != null ? `${v.mileage.toLocaleString()} km` : "—"}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <RowMenu
                        vehicle={v}
                        onEdit={setEditVehicle}
                        onDeleted={loadVehicles}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Vista Mobile (Tarjetas) */}
          <div className="divide-y divide-slate-100 md:hidden">
            {loading && (
              <div className="px-4 py-8 text-center text-sm text-slate-400">
                Cargando vehículos...
              </div>
            )}
            {!loading && error && (
              <div className="px-4 py-8 text-center text-sm text-red-500">
                {error} — revisa que tu backend esté corriendo.
              </div>
            )}
            {!loading && !error && filteredVehicles.length === 0 && (
              <div className="px-4 py-8 text-center text-sm text-slate-400">
                {vehicles.length === 0
                  ? 'No hay vehículos todavía. Da clic en "Registrar vehículo".'
                  : `Ningún vehículo coincide con "${query}".`}
              </div>
            )}
            {!loading && !error && filteredVehicles.map((v) => (
              <div
                key={v.id}
                onClick={() => setDetailVehicle(v)}
                className="p-4 active:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                      <Car className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {v.make} {v.model} {v.year ? `(${v.year})` : ""}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
                          {v.plate}
                        </span>
                        {v.color && (
                          <span className="text-[11px] text-slate-400">{v.color}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <RowMenu
                    vehicle={v}
                    onEdit={setEditVehicle}
                    onDeleted={loadVehicles}
                  />
                </div>

                <div className="mt-3 space-y-1.5 text-xs pl-13">
                  {v.clientName && (
                    <div className="flex items-center gap-2 text-slate-600">
                      <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>Propietario: <strong className="text-orange-500 font-medium">{v.clientName}</strong></span>
                    </div>
                  )}
                  {v.vin && (
                    <div className="flex items-center gap-2 text-slate-400 font-mono text-[11px]">
                      <span>VIN: {v.vin}</span>
                    </div>
                  )}
                  {v.mileage != null && (
                    <div className="flex items-center gap-2 text-slate-600 pt-0.5">
                      <Gauge className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>{v.mileage.toLocaleString()} km</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <RegisterVehicleModal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onCreated={loadVehicles}
      />

      <EditVehicleModal
        open={!!editVehicle}
        onClose={() => setEditVehicle(null)}
        vehicle={editVehicle}
        onUpdated={loadVehicles}
      />

      <VehicleDetailModal
        open={!!detailVehicle}
        onClose={() => setDetailVehicle(null)}
        vehicle={detailVehicle}
      />
    </>
  );
}