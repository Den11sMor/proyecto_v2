import { expect, vi } from 'vitest'

const servidores = []
export const TOKEN_KEY = 'ferreteria_jwt'
export const apiBase = () => (import.meta.env.VITE_API_URL ?? 'http://localhost:8088/api/v1').replace(/\/$/, '')

export function diferida() {
  let resolver
  const promise = new Promise((resolve) => { resolver = resolve })
  return { promise, resolver }
}

// Solo se reemplaza fetch; servicios y componentes conservan su implementación.
export function mockApi(...rutas) {
  const peticiones = []
  const inesperadas = []
  const disponibles = rutas.map((ruta) => ({ ...ruta, usos: 0 }))
  const fetchMock = vi.fn(async (input, opciones = {}) => {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url, apiBase())
    const metodo = (opciones.method ?? input?.method ?? 'GET').toUpperCase()
    const headers = new Headers(opciones.headers ?? input?.headers)
    const texto = opciones.body ?? null
    const body = texto === null ? undefined : JSON.parse(texto)
    const peticion = { url, metodo, headers, body, texto }
    peticiones.push(peticion)
    const ruta = disponibles.find((item) => (
      (item.method ?? 'GET') === metodo
      && (typeof item.path === 'function' ? item.path(url) : `${url.pathname}${url.search}` === `${new URL(apiBase()).pathname}${item.path}`)
      && (!item.once || item.usos === 0)
    ))
    if (!ruta) {
      const mensaje = `Petición HTTP inesperada: ${metodo} ${url.href}`
      inesperadas.push(mensaje)
      throw new Error(mensaje)
    }
    ruta.usos += 1
    if (ruta.error) throw ruta.error
    const resultado = ruta.handle ? await ruta.handle(peticion) : ruta
    const status = resultado.status ?? 200
    const contenido = status === 204 ? null : resultado.raw ?? JSON.stringify(resultado.body ?? null)
    return new Response(contenido, { status, headers: { 'Content-Type': 'application/json', ...resultado.headers } })
  })
  vi.stubGlobal('fetch', fetchMock)
  const servidor = { fetchMock, peticiones, inesperadas }
  servidores.push(servidor)
  return servidor
}

export function comprobarFetchMocks() {
  const anteriores = servidores.splice(0)
  expect(anteriores.flatMap((servidor) => servidor.inesperadas)).toEqual([])
}

export function comprobarPeticion(peticion, { method = 'GET', path, body, bearer } = {}) {
  expect(peticion).toBeDefined()
  expect(peticion.metodo).toBe(method)
  expect(peticion.url.href).toBe(`${apiBase()}${path}`)
  if (body !== undefined) {
    expect(peticion.body).toEqual(body)
    expect(peticion.headers.get('Content-Type')).toMatch(/application\/json/i)
  }
  if (bearer !== undefined) expect(peticion.headers.get('Authorization')).toBe(bearer === null ? null : `Bearer ${bearer}`)
}
