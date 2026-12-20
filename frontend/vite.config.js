import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Same-origin: el frontend llama a la API con rutas relativas (/clientes,
// /vehiculos, ...) y Vite las proxya al backend. Dentro de Docker el backend
// es el servicio "backend"; en local es localhost:5000.
const backendTarget = process.env.BACKEND_TARGET || 'http://localhost:5000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/clientes': { target: backendTarget, changeOrigin: true },
      '/vehiculos': { target: backendTarget, changeOrigin: true },
      '/historial': { target: backendTarget, changeOrigin: true },
      '/recordatorios': { target: backendTarget, changeOrigin: true },
      '/catalogo': { target: backendTarget, changeOrigin: true },
      '/categorias': { target: backendTarget, changeOrigin: true },
      '/health': { target: backendTarget, changeOrigin: true },
    },
  },
})
