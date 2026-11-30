# Frontend React conectado a Spring Boot

Rama de esta entrega: **LuisDev**. Frontend de Ferretería Los Maestros conectado al [backend Spring Boot](https://github.com/Vvcentek/proyecto_v3/tree/LuisDev). Este frontend requiere que la API esté iniciada: los errores de red se muestran en la interfaz.

La [guía de inicio completo](docs/INICIAR_PROYECTO.md) explica cómo descargar ambos repositorios y ejecutarlos en dos terminales. La [guía para la exposición](docs/GUIA_PRESENTACION_FERRETERIA.txt) explica los archivos y funciones. Los [resultados de pruebas](docs/RESULTADOS_PRUEBAS.txt) y las [evidencias](docs/evidencia) corresponden a la versión validada antes de esta publicación.

## Ejecutar

Con Node.js 24 o superior instalado y una terminal situada en la raíz de este repositorio:

```powershell
npx.cmd pnpm@11.25.0 install --frozen-lockfile
npx.cmd pnpm@11.25.0 dev
```

En Linux/macOS utilizar `npx` en lugar de `npx.cmd`. La primera instalación descarga las dependencias.

Abrir `http://127.0.0.1:5178`. La API predeterminada es `http://localhost:8088/api/v1`. Para cambiarla, copiar `.env.example` a `.env`, editar `VITE_API_URL` y reiniciar Vite. Debe incluir `/api/v1` y su origen frontend debe estar permitido por el CORS del backend.

## Verificaciones

```powershell
npx.cmd pnpm@11.25.0 test
npx.cmd pnpm@11.25.0 lint
npx.cmd pnpm@11.25.0 build
```

Con backend local en perfil demo y Google Chrome instalado:

```powershell
npx.cmd pnpm@11.25.0 test:e2e
```

Las pruebas de navegador crean registros de demostración. Usar una base local dedicada a revisión. Los tests unitarios usan respuestas HTTP controladas; los E2E utilizan la API real. La configuración inicia Vite si aún no está iniciado. Se puede seleccionar otro navegador instalado con `PLAYWRIGHT_CHANNEL` o instalar Chromium con Playwright.

## Organización para estudiar el código

- `src/services/api.js`: peticiones HTTP, JSON, JWT y errores.
- `src/services/authService.js` y `src/hooks/useAuth.js`: sesión compartida, recarga y cierre.
- `src/services/productosService.js`, `usuariosService.js`, `pedidosService.js`, `contactosService.js`: contrato de cada módulo con Spring Boot.
- `src/services/carritoService.js`: carrito local con comprobación de stock en la API.
- `src/hooks/useConsulta.js`: carga, errores, reintentos y respuestas pendientes de las páginas.
- `src/layouts/AdminLayout/` y `src/App.jsx`: restricciones de pantallas y rutas.
- `src/tests/`: comprobaciones unitarias e integración de componentes.
- `e2e/`: recorridos reales de navegador.

Solo el carrito se guarda en localStorage. El JWT se guarda en sessionStorage para conservar sesión durante recargas de la pestaña. Los usuarios, productos, pedidos y mensajes se guardan en el backend. No se guardan contraseñas en el navegador.

Los precios del catálogo ya incluyen IVA. El pedido se confirma con los importes y stock calculados por el servidor. No se procesa un pago real. El formulario de contacto guarda una consulta, sin anunciar el envío de correo.
