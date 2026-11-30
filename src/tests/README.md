# Pruebas del frontend con API

Los servicios reales se prueban reemplazando únicamente fetch. No se mockean servicios,
hooks, rutas ni componentes. Cada caso declara sus respuestas y cualquier petición no
declarada provoca un fallo. Los productos y usuarios no se siembran en localStorage.

## Los 15 archivos pedidos

| Productos | Usuarios | Carrito |
| --- | --- | --- |
| productos/ProductCard.test.jsx | usuarios/RegistroUsuario.test.jsx | carrito/AgregarAlCarrito.test.jsx |
| productos/BusquedaProductos.test.jsx | usuarios/InicioSesion.test.jsx | carrito/ActualizarCantidad.test.jsx |
| productos/ProductoCreacion.test.jsx | usuarios/CerrarSesion.test.jsx | carrito/EliminarDelCarrito.test.jsx |
| productos/ProductoActualizacion.test.jsx | usuarios/ValidarCorreo.test.jsx | carrito/CalcularTotal.test.jsx |
| productos/ProductoEliminacion.test.jsx | usuarios/PermisosAdmin.test.jsx | carrito/ValidarStock.test.jsx |

Se mantienen también las pruebas heredadas adicionales. ProductCard.test.jsx de la raíz
ahora verifica el botón async y sus errores; se eliminó la comprobación vacía de Vitest.

## Contrato y aislamiento

- GET de catálogo y detalle; búsqueda codificada mediante buscar.
- POST 201, PATCH parcial y DELETE 204 en productos y usuarios.
- Body JSON, Bearer, auth:false y URL configurada mediante VITE_API_URL.
- ApiError conserva status y concatena message + errors. También admite mensaje + errores.
- JWT en sessionStorage, clave ferreteria_jwt; evento ferreteria:sesion-expirada ante 401 autenticado.
- Registro devuelve UsuarioView directo; login devuelve TokenResponse con usuario y token.
- Roles normalizados en minúsculas y acceso de VENDEDOR al panel; productos y usuarios solo ADMIN.
- Sesión compartida con useAuth, espera de /me y protección frente a respuestas tardías.
- El carrito usa exclusivamente STORAGE_KEYS.CART para su persistencia local; agregar y actualizar consultan el producto real.
- cerrarSesion, limpieza del DOM, storage, mocks y entorno aíslan los casos.
- Las variantes de VITE_API_URL usan resetModules e import dinámico porque la base se lee al importar.
- El correo se valida como email; no se conserva la antigua lista de dominios permitidos.

## Ejecución

Desde frontend:

    pnpm exec vitest run src/tests --reporter=dot --no-cache

Última ejecución realizada: 25 archivos, 107 pruebas aprobadas.

Los recorridos reales están en e2e/integracion-real.spec.js. Sus requisitos y limpieza
se describen en e2e/README.md. No mezclarlos con la ejecución de Vitest.
