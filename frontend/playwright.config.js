import { defineConfig } from '@playwright/test'
import process from 'node:process'

// Permite probar otra copia del proyecto sin ocupar los puertos de la exposición.
const baseURL = process.env.E2E_BASE_URL || 'http://127.0.0.1:5178'
const puerto = new URL(baseURL).port || '5178'

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  timeout: 45000,
  reporter: [['list'], ['html', { outputFolder: 'evidencia/reporte-navegador', open: 'never' }], ['json', { outputFile: 'evidencia/resultados-navegador.json' }]],
  outputDir: 'evidencia/resultados',
  use: {
    baseURL,
    viewport: { width: 1280, height: 900 },
    screenshot: 'on',
    trace: 'retain-on-failure',
    channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome',
  },
  webServer: { command: `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port ${puerto} --strictPort`, url: baseURL, reuseExistingServer: !process.env.CI },
})
