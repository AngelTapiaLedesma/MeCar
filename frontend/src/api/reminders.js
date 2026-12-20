// Same-origin: Vite proxya estas rutas al backend (ver vite.config.js).
const API_URL = import.meta.env.VITE_API_URL ?? "";

function mapReminderFromApi(raw) {
  return {
    id: String(raw.IdRecordatorio),
    vehicleId: String(raw.IdVehiculo),
    name: raw.TipoRecordatorio,
    startDate: raw.FechaInicio ? String(raw.FechaInicio).slice(0, 10) : "",
    recurring: !!raw.EsRecurrente,
    intervalDays: raw.IntervaloDias ?? null,
    notify: raw.Notificar !== false && raw.Notificar !== 0,
    categoryId: raw.IdCategoria,
    categoryName: raw.CategoriaNombre,
    categoryColor: raw.CategoriaColor,
    automatic: !!raw.EsAutomatico,
    plateColor: raw.ColorPlaca || "",
    noCirculaDay: raw.DiaNoCircula || "",
    verification: raw.DatosVerificacion || null,
  };
}

export async function fetchReminders(vehicleId) {
  const res = await fetch(`${API_URL}/vehiculos/${vehicleId}/recordatorios`);
  if (!res.ok) throw new Error("No se pudieron cargar los eventos del vehículo.");
  const data = await res.json();
  return data.map(mapReminderFromApi);
}

export async function fetchAllReminders() {
  const res = await fetch(`${API_URL}/recordatorios`);
  if (!res.ok) throw new Error("No se pudieron cargar las citas.");
  const data = await res.json();
  return data.map((raw) => ({
    id: String(raw.IdRecordatorio),
    vehicleId: String(raw.IdVehiculo),
    name: raw.TipoRecordatorio,
    startDate: raw.FechaInicio ? String(raw.FechaInicio).slice(0, 10) : "",
    recurring: !!raw.EsRecurrente,
    intervalDays: raw.IntervaloDias ?? null,
    notify: raw.Notificar !== false && raw.Notificar !== 0,
    vehiculo: `${raw.Marca} ${raw.Modelo} ${raw.Anio || ""}`.trim(),
    placas: raw.Placas,
    cliente: raw.ClienteNombre,
    categoryId: raw.IdCategoria,
    categoryName: raw.CategoriaNombre,
    categoryColor: raw.CategoriaColor,
    automatic: !!raw.EsAutomatico,
    plateColor: raw.ColorPlaca || "",
    noCirculaDay: raw.DiaNoCircula || "",
    verification: raw.DatosVerificacion || null,
  }));
}

// Crea las citas de verificación que falten para los vehículos existentes.
export async function syncVerificationReminders() {
  const res = await fetch(`${API_URL}/recordatorios/sync-verificaciones`, {
    method: "POST",
  });
  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || "No se pudieron sincronizar las verificaciones.");
  }
  return res.json();
}

export async function createReminder(form) {
  const res = await fetch(`${API_URL}/recordatorios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      IdVehiculo: form.vehicleId,
      TipoRecordatorio: form.name,
      FechaInicio: form.startDate,
      EsRecurrente: form.recurring,
      IntervaloDias: form.recurring ? form.intervalDays : null,
      Notificar: form.notify,
      IdCategoria: form.categoryId,
    }),
  });
  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || "No se pudo crear el evento.");
  }
  return res.json();
}

export async function updateReminder(id, form) {
  const res = await fetch(`${API_URL}/recordatorios/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      TipoRecordatorio: form.name,
      FechaInicio: form.startDate,
      EsRecurrente: form.recurring,
      IntervaloDias: form.recurring ? form.intervalDays : null,
      Notificar: form.notify,
      IdCategoria: form.categoryId,
    }),
  });
  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || "No se pudo actualizar el evento.");
  }
  return res.json();
}

export async function deleteReminder(id) {
  const res = await fetch(`${API_URL}/recordatorios/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || "No se pudo eliminar el evento.");
  }
  return res.json();
}