# Level-Up Gamer

Tienda online migrada de HTML/CSS/JavaScript plano a **React + Vite**, integrada con un backend **Spring Boot** mediante API REST. Incluye autenticación JWT con roles, carrito y checkout persistidos en base de datos, documentación en Swagger y pruebas automatizadas.

## 1. Stack tecnológico

### Frontend
- React 19, Vite 8, React Router 7.
- Bootstrap 5.3 con tema oscuro propio.
- `fetch` nativo centralizado en `src/services/api.js` (sin axios).
- Vitest 5 + jsdom + Testing Library para pruebas.
- Cobertura con `@vitest/coverage-v8` en formato HTML.
- Node >= 22.12.0 (verificado con Node 24.22.3 / npm 11.19.1).

### Backend
- Spring Boot 3.3.5, Java 17, Maven 3.9.9.
- Spring Data JPA / Hibernate con H2 en memoria (perfil `h2`) y MySQL por defecto.
- Spring Security con BCrypt y JWT HS384 (24 horas).
- springdoc-openapi / Swagger UI con 29 operaciones documentadas.

## 2. Puesta en marcha

### 2.1 Backend

Desde la carpeta `levelup-gamer-backend`:

```powershell
mvn.cmd -q -DskipTests package
java -jar target\levelup-gamer-backend-1.0.0.jar --spring.profiles.active=h2
```

URLs del backend:

| Recurso | URL |
| --- | --- |
| API | `http://localhost:8080` |
| Swagger UI | `http://localhost:8080/swagger-ui/index.html` |
| OpenAPI JSON | `http://localhost:8080/v3/api-docs` |
| Consola H2 | `http://localhost:8080/h2-console` (`jdbc:h2:mem:levelup`, usuario `sa`, contraseña vacía) |

Notas:
- `application.properties` apunta a MySQL. El perfil `h2` se activa con `--spring.profiles.active=h2` y no requiere instalar MySQL.
- H2 es en memoria: al reiniciar el backend se recuperan solo los datos semilla.
- Para ejecutar las pruebas: `mvn.cmd test`.

### 2.2 Frontend

Desde la carpeta `levelup-gamer`:

```powershell
npm install
npm run dev
```

| Comando | Uso |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `http://localhost:5173` |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve `dist/` en `http://localhost:4173` |
| `npm test` | Ejecuta la suite una vez |
| `npm run test:watch` | Pruebas en modo interactivo |
| `npm run coverage` | Genera el informe HTML en `coverage/` |
| `npm run coverage:open` | Genera el informe y lo abre en `http://localhost:4173` |
| `npm run coverage:serve` | Vuelve a servir un informe ya generado |

Si el backend corre en otra dirección, definir `VITE_API_URL` antes de levantar Vite. Por defecto `src/services/api.js` usa `http://localhost:8080`.

## 3. Estructura del proyecto

```text
levelup-gamer/
├── _legacy/                 sitio original HTML/CSS/JS como respaldo
├── public/                  favicon e imágenes SVG
├── scripts/serve-coverage.mjs  servidor local del informe de cobertura
├── src/
│   ├── main.jsx             punto de entrada con Providers y Router
│   ├── App.jsx              definición de rutas
│   ├── index.css            tema oscuro propio
│   ├── components/          16 componentes reutilizables
│   ├── pages/               vistas públicas y auth
│   │   └── admin/           panel administrativo protegido
│   ├── context/             SesionContext, CarritoContext y ToastContext
│   ├── hooks/               useAgregarProducto
│   ├── data/                persistencia, colecciones locales y sincronización con API
│   ├── services/api.js      wrapper fetch, JWT y normalización de roles
│   └── utils/               formato, validaciones y utilidades de carrito
├── test/                    16 archivos de especificación (69 pruebas)
├── vite.config.mjs          configuración de Vite y Vitest
├── README.md
└── TESTING.md
```

## 4. Integración frontend-backend

- `src/services/api.js` centraliza `method`, `headers`, `body` JSON, lectura de errores y respuestas `204`.
- Las peticiones protegidas agregan `Authorization: Bearer <token>` leyendo `levelup_token`.
- El backend valida el JWT con el filtro `JwtAuthenticationFilter` y aplica `hasRole`.
- CORS permite `http://localhost:5173`, `http://127.0.0.1:5173` y `http://localhost:4173`.

Flujo principal:

1. `Login.jsx` envía `POST /api/auth/login` y recibe `{ token, tipo, nombre, correo }`.
2. El token se guarda en `levelup_token` y el perfil en `levelup_sesion`.
3. `src/data/productos.js` sincroniza el catálogo desde `GET /api/productos` y lo guarda en `levelup_productos-v2`. Si el backend está apagado, usa los datos semilla locales.
4. El panel admin consume `POST/PUT/DELETE` de productos, categorías y usuarios con token.
5. `Checkout.jsx` envía el carrito al backend (`POST /api/carrito/items`), confirma la venta (`POST /api/ventas`) y muestra la boleta con `numero`, `total` y `unidades`.
6. `src/services/api.js` también expone `misComprasApi()` para `GET /api/ventas/mias`.

## 5. Autenticación, sesión y roles

### 5.1 Usuarios semilla

| Correo | Contraseña | Rol backend | Rol frontend |
| --- | --- | --- | --- |
| `bastian.riquelme@duoc.cl` | `Admin123!` | `ADMINISTRADOR` | `Administrador` |
| `camila.fuentes@gmail.com` | `Vendedor123!` | `VENDEDOR` | `Vendedor` |
| `matias.gonzalez@profesor.duoc.cl` | `Cliente123!` | `CLIENTE` | `Cliente` |

### 5.2 Normalización de roles

`api.js` convierte los valores del backend:

| Backend | Frontend |
| --- | --- |
| `ADMINISTRADOR` | `Administrador` |
| `VENDEDOR` | `Vendedor` |
| `CLIENTE` | `Cliente` |

### 5.3 localStorage

| Clave | Contenido |
| --- | --- |
| `levelup_token` | JWT enviado como Bearer |
| `levelup_sesion` | Perfil y rol normalizado |
| `levelup_carrito` | Carrito del navegador |
| `levelup_productos-v2` | Copia local del catálogo |
| `levelup_usuarios` | Copia local de usuarios |

No se guardan contraseñas en `localStorage`.

### 5.4 Restricciones

- `RutaAdmin.jsx` protege `/admin` y sus hijos.
- Sin sesión redirige a `/login`; con sesión de otro rol muestra **Acceso restringido**.
- El backend refuerza el acceso con `hasRole`, por lo que un cliente no puede usar los endpoints administrativos aunque manipule el frontend.

## 6. Rutas principales

`/` · `/productos` · `/productos/:codigo` · `/blogs` · `/blogs/:slug` · `/nosotros` · `/contacto` · `/carrito` · `/checkout` · `/compra-exitosa` · `/compra-fallida` · `/login` · `/registro` · `/perfil` · `/admin` · `/admin/productos` · `/admin/usuarios`

## 7. Pruebas

| Proyecto | Comando | Resultado |
| --- | --- | --- |
| Frontend | `npm test` | **69/69** pruebas en **16** archivos |
| Frontend | `npm run build` | Compilación OK |
| Backend | `mvn.cmd test` | **15/15** pruebas de integración MockMvc |

El detalle de las pruebas está en `TESTING.md`. Las pruebas backend viven en:

```text
levelup-gamer-backend/src/test/java/com/levelup/gamer/integracion/
├── BaseIntegracion.java
├── AutenticacionIntegracionTest.java
├── SeguridadIntegracionTest.java
├── CatalogoIntegracionTest.java
└── CarritoVentaIntegracionTest.java
```

## 8. Cobertura

`npm run coverage` genera `coverage/index.html` con resumen por archivo, líneas, ramas, funciones y código fuente resaltado. `npm run coverage:open` además lo sirve en `http://localhost:4173`.

## 9. Entrega

Los archivos comprimidos de la entrega 3 están en la carpeta raíz:

- `levelup-gamer-entrega3.zip` (frontend).
- `levelup-gamer-backend-entrega3.zip` (backend con jar y pruebas).
