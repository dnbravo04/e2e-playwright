import { test, expect } from './fixtures';

test.describe('Catálogo y carrito', () => {
  test('TC-09 la tienda muestra 6 productos con nombre y precio', async ({ loggedIn }) => {
    await expect(loggedIn.items).toHaveCount(6);
    for (const price of await loggedIn.priceValues()) {
      expect(price).toBeGreaterThan(0);
    }
  });

  test('TC-10 ordenar por precio de menor a mayor', async ({ loggedIn }) => {
    await loggedIn.sortBy('lohi');
    const prices = await loggedIn.priceValues();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('TC-11 ordenar por precio de mayor a menor', async ({ loggedIn }) => {
    await loggedIn.sortBy('hilo');
    const prices = await loggedIn.priceValues();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('TC-12 ordenar por nombre de Z a A', async ({ loggedIn }) => {
    await loggedIn.sortBy('za');
    const names = await loggedIn.names.allTextContents();
    expect(names).toEqual([...names].sort().reverse());
  });

  test('TC-13 agregar y quitar productos actualiza el contador', async ({ loggedIn }) => {
    await loggedIn.addToCart('Sauce Labs Backpack');
    await loggedIn.addToCart('Sauce Labs Bike Light');
    await expect(loggedIn.cartBadge).toHaveText('2');
    await loggedIn.removeFromCart('Sauce Labs Backpack');
    await expect(loggedIn.cartBadge).toHaveText('1');
    await loggedIn.removeFromCart('Sauce Labs Bike Light');
    await expect(loggedIn.cartBadge).toBeHidden();
  });

  test('TC-14 el carrito se conserva al recargar la página', async ({ loggedIn, page, checkout }) => {
    await loggedIn.addToCart('Sauce Labs Onesie');
    await page.reload();
    await expect(loggedIn.cartBadge).toHaveText('1');
    await loggedIn.openCart();
    await expect(checkout.cartItems).toHaveCount(1);
    await expect(checkout.cartItems).toContainText('Sauce Labs Onesie');
  });
});
