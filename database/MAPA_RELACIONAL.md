# Mapa Relacional — MeCarDB

Base de datos: SQL Server · Esquema consolidado (`database/schema.sql`)

## Diagrama entidad-relación

```
                          ┌─────────────────────────┐
                          │        Clientes          │
                          │─────────────────────────│
                          │ PK IdCliente             │
                          │    NombreCompleto        │
                          │    Telefono              │
                          │    Email                 │
                          │    Direccion             │
                          │    Notas                 │
                          │    Estatus               │
                          │    FechaRegistro         │
                          └───────────┬─────────────┘
                                      │ 1
                                      │
                                      │ N
                          ┌───────────▼─────────────┐
                          │       Vehiculos          │
                          │─────────────────────────│
                          │ PK IdVehiculo            │
                          │ FK IdCliente ────────────┼──► Clientes (CASCADE)
                          │ UQ Placas                │
                          │    VIN                   │
                          │    Marca / Modelo / Anio │
                          │    Motor / Color         │
                          │    KilometrajeActual     │
                          └───┬───────────────┬──────┘
                     1        │               │       1
                     │        │               │
                     │ N      │ N             │ N
          ┌──────────▼──┐  ┌──▼───────────┐  │
          │HistorialServ.│  │Recordatorios │  │
          │─────────────│  │──────────────│  │
          │PK IdServicio │  │PK IdRecordatm│  │
          │FK IdVehiculo─┼──┼ (SET NULL)   │  │
          │  Titulo      │  │FK IdVehiculo─┼──┼──► Vehiculos (CASCADE)
          │  Descripcion │  │FK IdCategoria┼──┼──┐
          │  Costo*      │  │  TipoRecordatm  │  │
          │  CostoTotal  │  │  FechaInicio    │  │
          │  Margen      │  │  EsRecurrente   │  │
          │  Tecnico     │  │  IntervaloDias  │  │
          │  Estatus     │  │  Notificar      │  │
          │  Kilometraje │  │  EsAutomatico   │  │
          │  FechaServ.  │  │  ClaveAutomatica│  │
          │  *Snapshot   │  │  Completado     │  │
          └──────┬───────┘  └────────────────┘  │
                 │ 1                           N │
                 │                                 │
                 │ N                               │
          ┌──────▼─────────┐              ┌────────▼──────────┐
          │  ServicioItems  │              │    Categorias      │
          │────────────────│              │───────────────────│
          │ PK IdServicioItem             │ PK IdCategoria     │
          │ FK IdServicio ──┼─► Historial  │ UQ Nombre          │
          │ FK IdCatalogoItem─┼─► Catalogo │    ColorClase      │
          │    Nombre       │              │    FechaCreacion   │
          │    Precio/Costo │              └───────────────────┘
          │    Origen       │
          └──────┬──────────┘
                 │ N (SET NULL)
                 │
                 │ 1
          ┌──────▼──────────┐        ┌────────────────────┐
          │  CatalogoItems   │        │  CatalogoSecciones  │
          │─────────────────│        │─────────────────────│
          │ PK IdItem        │        │ PK IdSeccion         │
          │ FK IdSeccion ────┼───N───1│ UQ Nombre            │
          │    Nombre        │        │    Orden             │
          │    PrecioBase    │        └─────────────────────┘
          │    CostoBase     │
          └─────────────────┘
```

## Tablas y relaciones

| Tabla | PK | Relaciones |
|---|---|---|
| **Clientes** | IdCliente | 1─N Vehiculos |
| **Vehiculos** | IdVehiculo | N─1 Clientes (CASCADE) · 1─N HistorialServicios · 1─N Recordatorios (CASCADE) |
| **HistorialServicios** | IdServicio | N─1 Vehiculos (SET NULL) · 1─N ServicioItems (CASCADE) |
| **ServicioItems** | IdServicioItem | N─1 HistorialServicios (CASCADE) · N─1 CatalogoItems (SET NULL) |
| **CatalogoSecciones** | IdSeccion | 1─N CatalogoItems (CASCADE) |
| **CatalogoItems** | IdItem | N─1 CatalogoSecciones (CASCADE) · 1─N ServicioItems (SET NULL) |
| **Categorias** | IdCategoria | 1─N Recordatorios |
| **Recordatorios** | IdRecordatorio | N─1 Vehiculos (CASCADE) · N─1 Categorias |

## Reglas de integridad destacadas
- `Vehiculos.Placas` UNIQUE · `Categorias.Nombre` UNIQUE · `CatalogoSecciones.Nombre` UNIQUE
- `UX_Recordatorios_ClaveAutomatica`: índice único filtrado (`WHERE ClaveAutomatica IS NOT NULL`) para idempotencia de verificaciones automáticas
- `IX_Recordatorios_IdCategoria`: índice de apoyo a los joins de Agenda
- `CK_HistorialServicios_KilometrajeNoNegativo`: CHECK `KilometrajeEnServicio IS NULL OR >= 0`
- `HistorialServicios.CostoTotal` es una columna calculada PERSISTED (`CostoPiezas + CostoManoObra`)
- Snapshots (`VehiculoSnapshot`, `ClienteSnapshot`, `VINSnapshot`) preservan el ticket si se borra el vehículo