import axios from 'axios'

// In dev, Vite proxies /api to json-server (see vite.config.ts), so the
// default is a relative path and works with zero config. In production,
// point VITE_API_URL at your deployed json-server instance.
export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})
