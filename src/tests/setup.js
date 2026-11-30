import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { cerrarSesion } from '../services/authService'
import { comprobarFetchMocks, mockApi } from './fetchResponses'

beforeEach(() => {
  cerrarSesion()
  localStorage.clear()
  sessionStorage.clear()
  // Ningún test unitario puede acceder a una API real por accidente.
  mockApi()
})

afterEach(() => {
  cleanup()
  cerrarSesion()
  localStorage.clear()
  sessionStorage.clear()
  try {
    comprobarFetchMocks()
  } finally {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  }
})
