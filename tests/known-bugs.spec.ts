import { test, expect } from './fixtures';
import { USERS } from '../pages/users';

/**
 * Defectos reportados (ver README). Cada prueba describe el comportamiento CORRECTO
 * y está marcada con test.fail(): hoy falla por el defecto. Si el defecto se corrige,
 * Playwright marca la prueba como inesperadamente exitosa y avisa que hay que cerrar el reporte.
 */
test.describe('Defectos conocidos · problem_user', () => {
  test.beforeEach(async ({ loginPage, inventory }) => {
    await loginPage.goto();
    await loginPage.login(USERS.problem);
    await inventory.expectLoaded();
  });

  test('BUG-01 cada producto debe mostrar su propia imagen', async ({ inventory }) => {
    test.fail(true, 'BUG-01: los 6 productos muestran la misma imagen');
    const srcs = await inventory.images.evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).src));
    expect(new Set(srcs).size).toBe(srcs.length);
  });

  test('BUG-02 ordenar por precio debe reordenar la lista', async ({ inventory }) => {
    test.fail(true, 'BUG-02: el orden no cambia');
    await inventory.sortBy('lohi');
    const prices = await inventory.priceValues();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('BUG-03 todos los productos se deben poder agregar al carrito', async ({ inventory }) => {
    test.fail(true, 'BUG-03: algunos botones "Add to cart" no hacen nada');
    const total = await inventory.items.count();
    for (let i = 0; i < total; i++) {
      await inventory.items.nth(i).getByRole('button', { name: 'Add to cart' }).click();
    }
    await expect(inventory.cartBadge).toHaveText(String(total), { timeout: 2000 });
  });

  test('BUG-04 el campo apellido debe conservar lo escrito', async ({ inventory, checkout }) => {
    test.fail(true, 'BUG-04: escribir el apellido sobrescribe el nombre');
    await inventory.addToCart('Sauce Labs Backpack');
    await inventory.openCart();
    await checkout.checkoutButton.click();
    await checkout.firstName.fill('Ana');
    await checkout.lastName.fill('Pérez');
    await expect(checkout.firstName).toHaveValue('Ana', { timeout: 2000 });
    await expect(checkout.lastName).toHaveValue('Pérez', { timeout: 2000 });
  });
});
