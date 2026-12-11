import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { USERS } from '../pages/users';

type Pages = {
  loginPage: LoginPage;
  inventory: InventoryPage;
  checkout: CheckoutPage;
  loggedIn: InventoryPage;
};

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventory: async ({ page }, use) => use(new InventoryPage(page)),
  checkout: async ({ page }, use) => use(new CheckoutPage(page)),
  // Atajo: entra con standard_user y deja la tienda cargada
  loggedIn: async ({ page, loginPage, inventory }, use) => {
    await loginPage.goto();
    await loginPage.login(USERS.standard);
    await inventory.expectLoaded();
    await use(inventory);
  },
});

export { expect } from '@playwright/test';
