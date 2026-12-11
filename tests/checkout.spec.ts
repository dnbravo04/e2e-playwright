import { test, expect } from './fixtures';
import { CheckoutPage } from '../pages/CheckoutPage';

test.describe('Checkout', () => {
  test('TC-15 compra completa con cálculo correcto de impuesto y total', async ({ loggedIn, checkout, page }) => {
    await loggedIn.addToCart('Sauce Labs Backpack');      // $29.99
    await loggedIn.addToCart('Sauce Labs Fleece Jacket'); // $49.99
    await loggedIn.openCart();
    await expect(checkout.cartItems).toHaveCount(2);
    await checkout.checkoutButton.click();
    await checkout.fillInformation('Ana', 'Pérez', '110111');

    const subtotal = CheckoutPage.money(await checkout.subtotal.innerText());
    const tax = CheckoutPage.money(await checkout.tax.innerText());
    const total = CheckoutPage.money(await checkout.total.innerText());
    expect(subtotal).toBeCloseTo(29.99 + 49.99, 2);
    expect(tax).toBeCloseTo(Math.round(subtotal * 0.08 * 100) / 100, 2); // impuesto del 8 %
    expect(total).toBeCloseTo(subtotal + tax, 2);

    await checkout.finishButton.click();
    await expect(checkout.completeHeader).toHaveText('Thank you for your order!');
    await expect(loggedIn.cartBadge).toBeHidden();
    await expect(page).toHaveURL(/checkout-complete/);
  });

  const obligatorios = [
    { caso: 'TC-16 sin nombre', first: '', last: 'Pérez', zip: '110111', msg: 'First Name is required' },
    { caso: 'TC-17 sin apellido', first: 'Ana', last: '', zip: '110111', msg: 'Last Name is required' },
    { caso: 'TC-18 sin código postal', first: 'Ana', last: 'Pérez', zip: '', msg: 'Postal Code is required' },
  ];
  for (const { caso, first, last, zip, msg } of obligatorios) {
    test(caso, async ({ loggedIn, checkout }) => {
      await loggedIn.addToCart('Sauce Labs Onesie');
      await loggedIn.openCart();
      await checkout.checkoutButton.click();
      await checkout.fillInformation(first, last, zip);
      await checkout.expectError(msg);
    });
  }
});
