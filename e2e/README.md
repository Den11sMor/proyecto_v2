# Integración real con Playwright

El spec integracion-real.spec.js reemplaza al antiguo integrante2.spec.js.
Incluye 16 recorridos independientes y no usa rutas interceptadas, importaciones de
servicios dentro del navegador ni semillas de usuarios/productos en localStorage.

## Requisitos

- Frontend en http://127.0.0.1:5178, gestionado por la configuración raíz de Playwright.
- API en http://localhost:8088/api/v1, con el perfil demo activo.
- Cuenta admin@losmaestros.cl y contraseña DemoAdmin123!.
- E2E_API_URL permite cambiar la API: acepta el origen o la URL terminada en /api/v1.
  Debe coincidir con VITE_API_URL del frontend.
- La configuración raíz de Playwright, su navegador y sus reportes se mantienen fuera de estos cambios.

Desde frontend:

    pnpm exec playwright test e2e/integracion-real.spec.js

## Recorridos

1. Login ADMIN, JWT en sessionStorage y restauración mediante /auth/me al recargar.
2. Alta, edición PATCH y eliminación 204 de producto desde UI, verificadas contra la API.
3. Registro CLIENTE con RUN válido, perfil completo, correo duplicado y login posterior.
4. Credenciales incorrectas: 401, alerta y ausencia de sesión.
5. Catálogo real, búsqueda por nombre/categoría sin tildes y ausencia de resultados.
6. Carrito: acumulación, cantidades, totales, recarga y eliminación.
7. Cambio de stock en el servidor entre acciones y conservación del carrito ante rechazo.
8. Pedido RETIRO: stock, historial, recarga y PENDIENTE → PREPARACION → ENTREGADO.
9. Pedido DESPACHO: dirección y PENDIENTE → PREPARACION → DESPACHADO → ENTREGADO.
10. Pedido rechazado con 409: no se vacía el carrito ni se registra la compra.
11. Cancelación: se repone stock una sola vez y permanece el historial.
12. Roles CLIENTE/VENDEDOR: rutas y endpoints; VENDEDOR puede gestionar pedidos.
13. Salir: borra JWT, conserva el carrito y protege el panel tras recargar.
14. CRUD de usuarios: omisión de password vacío al editar, baja lógica Inactivo y login 401.
15. Contacto público: persistencia real y consulta en /admin/contacto tras recargar.
16. Blogs, Nosotros, enlaces, carga de imágenes y catálogo en una pantalla de 390 px.

## Datos y limpieza

Cada caso usa correos, nombres de producto y RUN con DV válidos y únicos. El helper
api-real.js crea datos por HTTP y cada recorrido realiza sus acciones principales en
la UI. Las esperas observan respuestas HTTP o estado visible, sin pausas fijas.

Al finalizar cada caso se cancelan los pedidos propios que sigan PENDIENTE/PREPARACION,
se eliminan sus productos y se desactivan sus usuarios. Solo se limpian IDs registrados
por ese caso. Los pedidos terminados y usuarios inactivos permanecen como historial,
según la baja lógica del backend. Las consultas de contacto quedan guardadas porque
el contrato solo ofrece POST/GET. No se modifica la cuenta demo ni el inventario semilla.

Los 15 recorridos principales y el recorrido adicional de contenido/móvil fueron ejecutados correctamente. Tras ajustar estilos se repitieron panel/sesión y contenido/móvil, también correctos. Ver [resultados](../docs/RESULTADOS_PRUEBAS.txt) para las condiciones y fecha de ejecución.
