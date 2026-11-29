# Documento de pruebas y cobertura · Level-Up Gamer

Este documento describe la estrategia de pruebas del proyecto Level-Up Gamer: **69 pruebas unitarias del frontend** y **15 pruebas de integración del backend**, además de la cobertura HTML de Vitest.

## 1. Objetivo

Verificar que la lógica de negocio (formato, validaciones y carrito), la capa de datos, los componentes React, el servicio HTTP con JWT y los endpoints REST funcionan como se espera de forma aislada, repetible y automática.

Cobertura mínima solicitada: 10 pruebas unitarias.

| Proyecto | Pruebas | Archivos | Resultado |
| --- | ---: | ---: | --- |
| Frontend (Vitest) | 69 | 16 | 69/69 OK |
| Backend (MockMvc) | 15 | 4 clases + base | 15/15 OK |

## 2. Herramientas

### Frontend
- **Vitest 5**: runner y framework de aserciones (`describe`, `it`, `expect`, espías con `vi.fn`).
- **jsdom**: DOM simulado, sin necesidad de Chrome ni Edge.
- **@vitejs/plugin-react**: compila JSX en los specs `.spec.jsx`.
- **@vitest/coverage-v8**: mide cobertura de líneas, ramas y funciones.
- **@testing-library/react**: renderiza componentes y simula interacción (`render`, `screen`, `fireEvent`).

### Backend
- **JUnit 5** y **Spring Boot Test**.
- **MockMvc** para peticiones HTTP sin levantar un servidor externo.
- **@SpringBootTest**, **@AutoConfigureMockMvc** y **@ActiveProfiles("h2")**.
- H2 en memoria y limpieza explícita del carrito entre pruebas; sin `@Transactional` global para respetar las transacciones reales de cada servicio.

## 3. Cómo ejecutar las pruebas

### Frontend

```powershell
npm test              # una sola corrida
npm run test:watch    # modo interactivo
npm run coverage      # informe HTML en coverage/
npm run coverage:open # genera el informe y lo abre en http://localhost:4173
```

Salida esperada:

```text
Test Files  16 passed (16)
     Tests  69 passed (69)
```

`vite.config.mjs` carga `test/setup.js` y luego todos los archivos `test/**/*.spec.{js,jsx}`. Antes de cada prueba se limpia `localStorage` para garantizar independencia entre casos.

### Backend

Desde `levelup-gamer-backend`:

```powershell
mvn.cmd test
mvn.cmd -q -DskipTests package
java -jar target\levelup-gamer-backend-1.0.0.jar --spring.profiles.active=h2
```

Salida esperada: `Tests run: 15, Failures: 0, Errors: 0, Skipped: 0`.

## 4. Tipos de pruebas incluidas

- **Lógica pura**: formato, validaciones y cálculo de carrito.
- **Capa de datos / CRUD**: creación, lectura, actualización y eliminación con persistencia en `localStorage`.
- **Servicio HTTP**: guardado del JWT, envío de credenciales, cabecera `Bearer`, mensajes de error y normalización de roles.
- **Renderizado de componentes**: presencia de datos correctos.
- **Renderizado condicional**: elementos que aparecen o desaparecen según props/estado.
- **Interacción de usuario**: clics y escritura que disparan callbacks.
- **Estado controlado**: el input refleja el valor escrito.
- **Guardia de rutas**: el panel administrativo no es accesible sin rol de administrador.
- **Integración backend**: autenticación, autorización por roles, CRUD y flujo carrito → venta → boleta.

## 5. Resumen de cobertura frontend

| Archivo | Pruebas | Qué verifica |
| --- | ---: | --- |
| `test/formato.spec.js` | 7 | `formatearCLP`, `precioConDescuento`, `estaEnOferta`, `normalizarTexto` |
| `test/api.spec.js` | 5 | JWT en localStorage, POST login, cabecera Bearer, errores del backend, roles |
| `test/validaciones.spec.js` | 13 | Requeridos, largos, correo institucional, RUN módulo 11, mayoría de edad, números |
| `test/carrito.spec.js` | 7 | Agregar, actualizar, quitar, contar unidades y total con descuentos |
| `test/blogs.spec.js` | 4 | Obtener por slug, slugs únicos y campos completos |
| `test/ItemCarrito.spec.jsx` | 3 | Subtotal con descuento, `onQuitar` y `onCambiarCantidad` |
| `test/Toast.spec.jsx` | 3 | No renderizar si `visible=false`, mostrar mensaje y cerrar |
| `test/RutaAdmin.spec.jsx` | 3 | Redirección sin sesión, acceso restringido y acceso como Administrador |
| `test/ProductCard.spec.jsx` | 5 | Datos, stock bajo, oferta y `onAgregar` |
| `test/CampoFormulario.spec.jsx` | 3 | Error condicional y valor del input |
| `test/Badge.spec.jsx` | 2 | Variante expuesta y valor por defecto |
| `test/ResumenCarrito.spec.jsx` | 2 | Total/unidades y `onPagar` |
| `test/Boton.spec.jsx` | 3 | Etiqueta, `onClick` y clase de variante |
| `test/Boleta.spec.jsx` | 2 | Número, detalle, total y opción de imprimir |
| `test/ProductGrid.spec.jsx` | 2 | Tarjetas por producto y estado vacío |
| `test/productosStore.spec.js` | 5 | Crear, leer, actualizar, eliminar y categorías únicas |
| **Total** | **69** | |

## 6. Descripción detallada de 2 pruebas

### Prueba A — La tarjeta de producto avisa del producto al agregarlo

**Archivo:** `test/ProductCard.spec.jsx`  
**Caso:** "llama a `onAgregar` con el producto al presionar el botón"  
**Tipo:** componente + interacción de usuario.

**¿Qué se quiere comprobar?**  
Que al hacer clic en "Añadir al carrito" el componente invoque `onAgregar` con el objeto producto completo. Esto valida el contrato entre `ProductCard` y las vistas que la usan (Home, catálogo y detalle).

**Arrange.** Se define un producto de ejemplo `BASE` con `codigo: 'MS001'`, nombre, categoría, precio y stock. Se crea un espía con `vi.fn()` y se renderiza dentro de `MemoryRouter` porque el componente usa `<Link>`.

```jsx
const alAgregar = vi.fn()
render(
  <MemoryRouter>
    <ProductCard producto={BASE} onAgregar={alAgregar} />
  </MemoryRouter>,
)
```

**Act.** Se simula el clic buscando el botón por su nombre accesible.

```jsx
fireEvent.click(screen.getByRole('button', { name: 'Añadir al carrito' }))
```

**Assert.**

```jsx
expect(alAgregar).toHaveBeenCalledWith(BASE)
```

**Relevancia.** Es el punto de entrada del flujo de compra. Si el callback recibe el producto incorrecto, el carrito se llenaría con datos erróneos aunque la interfaz se vea bien.

### Prueba B — El total del carrito aplica los descuentos del catálogo

**Archivo:** `test/carrito.spec.js`  
**Caso:** "calcula el total aplicando los descuentos del catálogo"  
**Tipo:** prueba unitaria de lógica pura, sin React.

**¿Qué se quiere comprobar?**  
Que `calcularTotal(items, productos)` cruce el carrito con el catálogo, aplique el descuento de cada producto y multiplique por la cantidad.

**Arrange.**

```js
const productos = [
  { codigo: 'JM001', precio: 10000, descuento: 0 },
  { codigo: 'MS001', precio: 10000, descuento: 10 },
]
const items = [
  { codigo: 'JM001', cantidad: 2 }, // 10000 * 2 = 20000
  { codigo: 'MS001', cantidad: 1 }, // 10000 * 0.9 * 1 = 9000
]
```

**Act.**

```js
const total = calcularTotal(items, productos)
```

**Assert.**

```js
expect(total).toBe(29000)
```

**Relevancia.** El total es la cifra que paga el cliente. Al ser lógica pura y determinista, la prueba es rápida, no depende del DOM y se ejecuta igual en cualquier entorno.

## 7. Pruebas de integración del backend

Ubicación:

```text
levelup-gamer-backend/src/test/java/com/levelup/gamer/integracion/
```

| Archivo | Pruebas | Qué cubre |
| --- | ---: | --- |
| `BaseIntegracion.java` | — | Configuración MockMvc, perfil H2, login helper y token Bearer |
| `AutenticacionIntegracionTest.java` | 3 | Login admin, JWT válido, `/api/auth/me`, clave incorrecta y registro cliente |
| `SeguridadIntegracionTest.java` | 5 | Catálogo público, ADMIN/VENDEDOR/CLIENTE y token inválido |
| `CatalogoIntegracionTest.java` | 4 | CRUD de categoría/producto, duplicados y categoría con productos |
| `CarritoVentaIntegracionTest.java` | 3 | Carrito → checkout → boleta → historial → carrito vacío |
| **Total** | **15** | |

Detalles relevantes:
- Las pruebas usan identificadores `QA-*` únicos y limpian el carrito para no contaminar otras corridas.
- No se usa `@Transactional` externo: cada servicio corre en su propia transacción, igual que en producción. Esto permite verificar la regla "categoría con productos no se elimina".
- `/api/auth/me` exige autenticación; con token inválido devuelve 401.
- `GET /api/productos` y `GET /api/categorias` son públicos; las escrituras requieren `ADMINISTRADOR` o `VENDEDOR`.

## 8. Cobertura HTML

`npm run coverage` genera `coverage/index.html` con:

- Resumen por archivo.
- Porcentaje de líneas, ramas y funciones.
- Código fuente resaltado con líneas cubiertas y no cubiertas.

`npm run coverage:open` genera el informe y lo sirve en `http://localhost:4173`. `npm run coverage:serve` vuelve a servir un informe ya generado. Para otro puerto:

```powershell
node scripts/serve-coverage.mjs --port 8080
```

## 9. Conclusión

La suite combina lógica pura, CRUD con persistencia, componentes React con interacción, servicio HTTP con JWT y pruebas de integración backend sobre H2. Supera ampliamente el mínimo solicitado: **69 pruebas frontend** y **15 pruebas backend**, todas en verde. `npm run build` también finaliza correctamente.
