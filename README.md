# 🏍️ BikerXtrem — E‑commerce React + Vite

Sistema de e‑commerce para venta de accesorios de motocicletas, construido con React + Vite y conectado a Xano como backend (API REST con JWT).

## 🚀 Características
- Autenticación JWT con roles: Administrador y Cliente.
- Gestión de productos (CRUD), usuarios y pedidos.
- Carrito de compras y resumen del pedido.
- Panel de administración con estadísticas y control.
- Integración robusta con Xano y tolerancia a variaciones de endpoints.
- Interfaz responsiva con TailwindCSS + Bootstrap 5.

## 🛠️ Tecnologías
- Frontend: React 18 + Vite.
- Backend: Xano (BaaS).
- Estado: React Context API.
- HTTP: Axios con interceptores.
- Estilos: TailwindCSS y Bootstrap 5.

## 📦 Instalación y ejecución
```bash
# Instalar dependencias
npm install

# Arrancar servidor de desarrollo
npm run dev

# Construir producción
npm run build

# Previsualizar build
npm run preview
```

Requisitos: Node.js 18+ (incluye npm 9+) y acceso a internet para la API de Xano.

## 🏗️ Arquitectura y estructura
```
src/
├─ api/                 # Servicios HTTP (Axios)
│  ├─ axiosConfig.js    # Bases, interceptores y clientes
│  ├─ authService.js    # Login, registro, me
│  ├─ productService.js # Productos
│  ├─ orderService.js   # Pedidos y detalles
│  ├─ userService.js    # Usuarios
│  └─ statsService.js   # Estadísticas
├─ components/          # UI y dashboards
│  ├─ dashboards/       # Admin/Cliente
│  └─ Header/Footer     # Navegación y pie
├─ context/             # Auth/Cart/Product/User
├─ pages/               # Rutas principales
└─ utils/               # Utilidades
```

## 🔗 Configuración de API (Xano)
- Autenticación: `https://x8ki-letl-twmt.n7.xano.io/api:5BGEequ5`.
- Tienda/productos/pedidos: `https://x8ki-letl-twmt.n7.xano.io/api:hmBHNObw`.
- En desarrollo, Vite proxya `'/api'` hacia la base de tienda:
  - `vite.config.js` reescribe `'/api' → '/api:hmBHNObw'`.
- Tokens: se guardan en `localStorage` (`authToken`) y se inyectan vía interceptor.

## 🔐 Interceptores y seguridad
- Adjunta `Authorization: Bearer {token}` en llamadas protegidas.
- Manejo de 401 afinado: solo se limpia token/usuario si el backend indica token inválido/expirado o si la ruta es de autenticación; evita desconectar por 401 de permisos.

## 🧭 Flujo del proyecto

### 1) Autenticación y permisos
- Registro e inicio de sesión desde `Login`/`Register` (`AuthContext.jsx` + `authService.js`).
- Después del login, el usuario es redirigido al `Dashboard` según su rol.

### 2) Cliente
- Catálogo: explora productos (`Products.jsx`).
- Carrito: agrega/actualiza ítems (`CartContext.jsx`).
- Mis pedidos: en `MyOrders.jsx` se listan pedidos del usuario con estado normalizado.
  - Estados visibles: `Pendientes`, `Aceptados`, `Rechazados` y `Entregados` (si aplica).
  - Fechas formateadas en `es-CL` (acepta epoch en ms/segundos o ISO).

### 3) Administrador
- Panel: `AdminDashboard.jsx` muestra estadísticas y pestañas de Usuarios, Productos y Pedidos.
- Productos: CRUD completo.
- Usuarios: cambio de rol/estado y eliminación.
- Pedidos: actualización de estado en tiempo real.
  - Selector limitado a `Pendiente`, `Aceptado` y `Rechazado`.
  - Cuando el admin cambia estado, `orderService.updateOrder(...)` normaliza y sincroniza caché.
  - El cliente ve el estado actualizado en su vista de `Mis Pedidos`.

## 📦 Pedidos: normalización y caché
- `orderService.getAllOrders(params)` prueba múltiples endpoints (`/order`, `/orders`, `/pedido`, `/pedidos`) y acepta diferentes formas de respuesta.
- Normaliza siempre el campo `estado` a uno de: `pendiente`, `aprobado` (etiqueta “Aceptado”), `rechazado`, `entregado`.
- TTL de caché: `10s`. Tras `updateOrder`, se invalida el caché y se actualiza el ítem cambiado para reflejo inmediato en admin.

## 🗓️ Fechas
- Se formatean con `toLocaleString('es-CL', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' })`.
- Soporta valores epoch en milisegundos o segundos y cadenas ISO.

## 🗺️ Rutas del frontend
- `/` Home
- `/login` Inicio de sesión
- `/register` Registro
- `/productos` Catálogo
- `/productos/:id` Detalle
- `/carrito` Carrito
- `/dashboard` Panel por rol
- `/perfil` Perfil
- `/admin` Panel de administración (solo administrador)

## 🧪 Credenciales de prueba
- Admin: `admin@bikerxtrem.cl` / `admin123`
- Cliente: `cliente@bikerxtrem.cl` / `cliente123`

## 🧰 Scripts
- `npm run dev` arranca Vite en `http://localhost:5173/`.
- `npm run build` genera `dist/` para producción.
- `npm run preview` sirve la build localmente.

## 🩺 Troubleshooting
- `ERR_CONNECTION_REFUSED` en `localhost`: asegúrate de ejecutar `npm install` y luego `npm run dev`; revisa que el puerto `5173` no esté bloqueado por firewall.
- 401 inesperado en llamadas no‑auth: el interceptor ya evita desconexiones globales; verifica permisos/roles del usuario.
- CORS/Proxy: en desarrollo usa `'/api'`; si cambias base de Xano, actualiza `vite.config.js` y `axiosConfig.js`.
- Datos de pedidos vacíos: confirma que existen registros en Xano y que el endpoint activo es uno de los probados.

## 👥 Integrantes y desarrolladores
- Braian Gómez
- Maria Aguirre

## 📄 Licencia
Proyecto privado para BikerXtrem.

—

Desarrollado con ❤️ para BikerXtrem.