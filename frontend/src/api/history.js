import { readApiError } from "./http";

// Same-origin: Vite proxya estas rutas al backend (ver vite.config.js).
const API_URL = import.meta.env.VITE_API_URL ?? "";

function formatApiDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso).slice(0, 10);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function mapTicketFromApi(raw) {
  const vehicle = raw.Marca
    ? `${raw.Marca} ${raw.Modelo} ${raw.Anio}`
    : raw.VehiculoSnapshot || "Vehículo eliminado";
  const plate = raw.Placas || "";
  const vin = raw.VIN || raw.VINSnapshot || "";
  const client = raw.ClienteNombre || raw.ClienteSnapshot || "—";

  return {
    id: String(raw.IdServicio),
    vehicleId: raw.IdVehiculo != null ? String(raw.IdVehiculo) : null,
    date: formatApiDate(raw.FechaServicio),
    vehicle,
    plate,
    vin,
    client,
    serviceMileage: raw.KilometrajeEnServicio ?? null,
    vehicleMileage: raw.KilometrajeActual ?? null,
    status: raw.Estatus,
    partsCost: Number(raw.CostoPiezas) || 0,
    laborCost: Number(raw.CostoManoObra) || 0,
    laborCostShop: raw.CostoManoObraTaller != null ? Number(raw.CostoManoObraTaller) : null,
    margin: Number(raw.MargenGanancia) || 0,
    total:
      (Number(raw.CostoPiezas) || 0) +
      (Number(raw.CostoManoObra) || 0) +
      (Number(raw.MargenGanancia) || 0),
    notes: raw.Descripcion || "",
    items: (raw.Items || []).map((i) => ({
      id: String(i.IdServicioItem),
      name: i.Nombre,
      price: Number(i.Precio),
      cost: i.Costo != null ? Number(i.Costo) : null,
      origin: i.Origen,
      catalogItemId: i.IdCatalogoItem || null,
    })),
  };
}

export async function fetchHistory() {
  const res = await fetch(`${API_URL}/historial`);
  if (!res.ok) throw new Error("No se pudo cargar el historial.");
  const data = await res.json();
  return data.map(mapTicketFromApi);
}

export async function createTicket(payload) {
  const res = await fetch(`${API_URL}/historial`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await readApiError(res, "No se pudo crear el ticket."));
  }
  return res.json();
}

export async function updateTicket(id, payload) {
  const res = await fetch(`${API_URL}/historial/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await readApiError(res, "No se pudo actualizar el ticket."));
  }
  return res.json();
}

export async function deleteTicket(id) {
  const res = await fetch(`${API_URL}/historial/${id}`, { method: "DELETE" });
  if (!res.ok) {
    throw new Error(await readApiError(res, "No se pudo eliminar el ticket."));
  }
  return res.json();
}
