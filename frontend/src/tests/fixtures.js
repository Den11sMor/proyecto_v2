export const producto = {
  id: '11111111-1111-4111-8111-111111111111',
  nombre: 'Martillo de prueba',
  categoria: 'Herramientas manuales',
  precio: 10000,
  stock: 5,
  imagen: '/img/productos/martillo_img.jpg',
  descripcion: 'Producto de prueba para las pruebas automatizadas.',
}

export const usuario = {
  id: '22222222-2222-4222-8222-222222222222',
  nombre: 'Ana',
  apellidos: 'Apellido',
  correo: 'ana@gmail.com',
  rol: 'cliente',
}

export const registro = {
  nombre: usuario.nombre,
  apellidos: usuario.apellidos,
  correo: usuario.correo,
  password: 'ClaveSegura123!',
  run: '12.345.678-5',
  region: 'Región de Valparaíso',
  comuna: 'Viña del Mar',
  direccion: 'Calle de prueba 123',
}

export const token = 'jwt-de-prueba'
export const respuestaLogin = (rol = 'CLIENTE') => ({
  token,
  tipo: 'Bearer',
  expiresIn: 3600,
  usuario: { ...usuario, rol },
})

export const catalogo = [
  { ...producto, nombre: 'Martillo' },
  { ...producto, id: '33333333-3333-4333-8333-333333333333', nombre: 'Taladro eléctrico', categoria: 'Herramientas eléctricas', precio: 49990 },
]
