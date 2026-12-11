# Pruebas end-to-end · Sauce Demo (Playwright + TypeScript)

[![E2E tests](https://github.com/dnbravo04/e2e-playwright/actions/workflows/e2e.yml/badge.svg)](https://github.com/dnbravo04/e2e-playwright/actions/workflows/e2e.yml)

Pruebas end-to-end sobre [Sauce Demo](https://www.saucedemo.com), una tienda de práctica para QA. Están escritas con **Playwright** y **TypeScript** siguiendo el patrón **Page Object Model**. Corren en **Chrome, Firefox y móvil (Pixel 7)** en GitHub Actions y dejan reporte HTML con trazas de cada fallo.

**Resultado:** 22 casos × 3 navegadores = 66 ejecuciones y **4 defectos reportados**.

## Qué cubre

| Archivo | Casos | Técnica |
|---|---|---|
| `login.spec.ts` | TC-01 – TC-08 | Partición de equivalencia (usuario vacío, contraseña errada, usuario inexistente, bloqueado), acceso sin sesión, logout + botón atrás. |
| `inventory.spec.ts` | TC-09 – TC-14 | Ordenamiento por precio y nombre (verificado contra el orden esperado), carrito: agregar, quitar y persistencia al recargar. |
| `checkout.spec.ts` | TC-15 – TC-18 | Compra completa con verificación del **cálculo de subtotal, impuesto (8 %) y total**; campos obligatorios guiados por datos. |
| `known-bugs.spec.ts` | BUG-01 – BUG-04 | Defectos de `problem_user`, marcados con `test.fail()`. |

## Defectos encontrados (`problem_user`)

| ID | Severidad | Pasos | Esperado | Obtenido |
|---|---|---|---|---|
| BUG-01 | Media | Entrar a la tienda | Cada producto con su imagen | Los 6 productos muestran la misma imagen |
| BUG-02 | Media | Ordenar por "Price (low to high)" | Lista de menor a mayor precio | El orden no cambia |
| BUG-03 | **Alta** | Clic en "Add to cart" en los 6 productos | Carrito con 6 productos | Solo agrega 3; Bolt T-Shirt, Fleece Jacket y Test.allTheThings() T-Shirt no responden |
| BUG-04 | **Crítica** | Checkout → escribir nombre "Ana" y apellido "Pérez" | Cada campo conserva su valor | El apellido sobrescribe el nombre y el campo apellido queda vacío: **no se puede completar la compra** |

> **Cómo están escritas las pruebas de defectos:** describen el comportamiento *correcto* y llevan `test.fail()`. Hoy fallan por el defecto, y Playwright lo cuenta como esperado. Si alguien corrige el defecto, la prueba pasa "inesperadamente" y el CI avisa que hay que cerrar el reporte.

## Decisiones de diseño

- **Page Object Model** (`pages/`): los selectores viven en un solo lugar. Si cambia la UI, se corrige una línea, no 20 pruebas.
- **Selectores `data-test`** (`testIdAttribute`) y `getByRole`: no dependen de clases CSS ni de textos que cambian.
- **Fixtures** (`tests/fixtures.ts`): `loggedIn` deja la sesión lista, así cada prueba arranca de un estado conocido y puede correr en paralelo.
- **Sin `waitForTimeout`**: solo esperas automáticas de Playwright, para evitar pruebas intermitentes.
- **CI**: verificación de tipos, 1 reintento en CI, trazas y capturas solo cuando algo falla, y ejecución semanal programada.

## Cómo correrlo

```bash
npm install
npx playwright install chromium firefox
npm test                  # todos los navegadores
npm run test:chromium     # solo Chrome
npm run report            # abrir el reporte HTML
```

## Estructura

```
pages/            LoginPage, InventoryPage, CheckoutPage, usuarios de práctica
tests/            fixtures + 4 archivos de pruebas
playwright.config.ts
.github/workflows/e2e.yml
```

---
Autor: **Diego Bravo Arias**, QA Analyst · [Portafolio](https://dnbravo.web.app) · [Pruebas de API con Postman](https://github.com/dnbravo04/api-testing-postman)
