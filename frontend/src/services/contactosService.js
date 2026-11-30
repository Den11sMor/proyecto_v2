import { apiRequest } from './api'

// La consulta se guarda en la base de datos; no se anuncia el envío de un correo.
export const enviarContacto = (datos) => apiRequest('/contacto', { method: 'POST', auth: false, body: datos })
export const obtenerContactos = () => apiRequest('/contacto')
