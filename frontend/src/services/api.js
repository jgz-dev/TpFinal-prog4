import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Rutinas
export const getRutinas = () => api.get('/api/rutinas');
export const getRutina = (id) => api.get(`/api/rutinas/${id}`);
export const buscarRutinas = (nombre) => api.get('/api/rutinas/buscar', { params: { nombre } });
export const crearRutina = (data) => api.post('/api/rutinas', data);
export const actualizarRutina = (id, data) => api.put(`/api/rutinas/${id}`, data);
export const eliminarRutina = (id) => api.delete(`/api/rutinas/${id}`);

export default api;
