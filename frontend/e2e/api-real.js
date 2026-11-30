import { test as base, expect } from '@playwright/test'
import { randomInt, randomUUID } from 'node:crypto'
import process from 'node:process'

const origenApi = (process.env.E2E_API_URL || 'http://localhost:8088/api/v1').replace(/\/$/, '')
export const API_URL = origenApi.endsWith('/api/v1') ? origenApi : origenApi + '/api/v1'
export const ADMIN = { correo: 'admin@losmaestros.cl', password: 'DemoAdmin123!' }

export function runValido() {
  const numero = String(randomInt(10000000, 90000000))
  let suma = 0
  let factor = 2
  for (const digito of [...numero].reverse()) {
    suma += Number(digito) * factor
    factor = factor === 7 ? 2 : factor + 1
  }
  const resto = 11 - suma % 11
  return numero + '-' + (resto === 11 ? '0' : resto === 10 ? 'K' : String(resto))
}

export function datosCliente(cambios = {}) {
  return {
    nombre: 'Ana E2E', apellidos: 'Integración', correo: 'e2e.' + randomUUID() + '@gmail.com',
    password: 'ClienteE2E123!', run: runValido(), region: 'Región de Valparaíso',
    comuna: 'Viña del Mar', direccion: 'Calle de integración 123', ...cambios,
  }
}

export function esRespuestaApi(respuesta, metodo, ruta) {
  const url = new URL(respuesta.url())
  const esperada = new URL(API_URL + ruta)
  return respuesta.request().method() === metodo && url.origin === esperada.origin && url.pathname === esperada.pathname
}

export async function login(page, datos = ADMIN) {
  await page.goto('/login')
  await page.getByLabel('Correo electrónico', { exact: true }).fill(datos.correo)
  await page.getByLabel('Contraseña', { exact: true }).fill(datos.password)
  const respuesta = page.waitForResponse((r) => esRespuestaApi(r, 'POST', '/auth/login'))
  await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click()
  const http = await respuesta
  expect(http.status()).toBe(200)
  const sesion = await http.json()
  expect(sesion.token).toEqual(expect.any(String))
  await expect(page.getByRole('button', { name: 'Cerrar sesión', exact: true })).toBeVisible()
  return sesion
}

export async function completarRegistro(page, datos) {
  await page.goto('/registro')
  for (const [label, campo] of [['RUN', 'run'], ['Nombre', 'nombre'], ['Apellidos', 'apellidos'], ['Correo', 'correo'], ['Contraseña', 'password'], ['Dirección', 'direccion']]) {
    await page.getByLabel(label, { exact: true }).fill(datos[campo])
  }
  await page.getByLabel('Región', { exact: true }).selectOption({ label: datos.region })
  await page.getByLabel('Comuna', { exact: true }).selectOption({ label: datos.comuna })
}

export async function agregarProducto(page, producto) {
  await page.goto('/producto/' + producto.id)
  await expect(page.getByRole('heading', { name: producto.nombre, exact: true })).toBeVisible()
  const respuesta = page.waitForResponse((r) => esRespuestaApi(r, 'GET', '/productos/' + producto.id))
  await page.getByRole('button', { name: /agregar al carrito/i }).click()
  expect((await respuesta).status()).toBe(200)
  await expect(page.getByRole('link', { name: 'Carrito, 1 productos', exact: true })).toBeVisible()
}

// Los datos se crean en Spring y se limpian con los mismos endpoints públicos.
export const test = base.extend({
  api: async ({ request }, proporcionar) => {
    const loginAdmin = await request.post(API_URL + '/auth/login', { data: ADMIN })
    expect(loginAdmin.status(), await loginAdmin.text()).toBe(200)
    const admin = (await loginAdmin.json()).token
    const productos = new Set()
    const usuarios = new Set()
    const pedidos = new Set()
    async function call(method, path, { data, token = admin, status = 200 } = {}) {
      const respuesta = await request.fetch(API_URL + path, {
        method, ...(data === undefined ? {} : { data }),
        ...(token ? { headers: { Authorization: 'Bearer ' + token } } : {}),
      })
      expect(respuesta.status(), method + ' ' + path + ': ' + await respuesta.text()).toBe(status)
      return status === 204 ? undefined : respuesta.json()
    }
    const api = {
      admin, call,
      recordarProducto: (id) => productos.add(id),
      recordarUsuario: (id) => usuarios.add(id),
      recordarPedido: (id) => pedidos.add(id),
      async producto(cambios = {}) {
        const producto = await call('POST', '/productos', { status: 201, data: {
          nombre: 'Martillo E2E ' + randomUUID(), categoria: 'Herramientas eléctricas E2E',
          precio: 1190, stock: 8, imagen: '/img/productos/martillo_img.jpg',
          descripcion: 'Producto exclusivo de integración.', ...cambios,
        } })
        productos.add(producto.id)
        return producto
      },
      async cliente(cambios = {}) {
        const datos = datosCliente(cambios)
        const usuario = await call('POST', '/auth/register', { data: datos, token: null, status: 201 })
        usuarios.add(usuario.id)
        const sesion = await call('POST', '/auth/login', { data: { correo: datos.correo, password: datos.password }, token: null })
        return { ...datos, id: usuario.id, token: sesion.token }
      },
      async vendedor() {
        const datos = datosCliente()
        const usuario = await call('POST', '/usuarios', { status: 201, data: { ...datos, rol: 'VENDEDOR' } })
        usuarios.add(usuario.id)
        const sesion = await call('POST', '/auth/login', { data: { correo: datos.correo, password: datos.password }, token: null })
        return { ...datos, id: usuario.id, token: sesion.token }
      },
    }
    try {
      await proporcionar(api)
    } finally {
      for (const id of pedidos) {
        const pedido = await call('GET', '/pedidos/' + id)
        if (['PENDIENTE', 'PREPARACION'].includes(pedido.estado)) {
          await call('PATCH', '/pedidos/' + id + '/estado', { data: { estado: 'CANCELADO' } })
        }
      }
      for (const [ruta, ids] of [['productos', productos], ['usuarios', usuarios]]) {
        for (const id of ids) {
          const respuesta = await request.delete(API_URL + '/' + ruta + '/' + id, { headers: { Authorization: 'Bearer ' + admin } })
          expect([204, 404]).toContain(respuesta.status())
        }
      }
    }
  },
})

export { expect }
